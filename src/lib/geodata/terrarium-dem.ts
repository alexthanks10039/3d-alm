/**
 * Terrarium DEM utilities adapted from alexthanks10039/malaya-Geodesia.
 *
 * Source snapshot: 50d5c47d8dd8cf1474c451cd3bfb91563a726bd5
 * Original component: components/geo-scan-scene.tsx
 *
 * Terrarium RGB encoding: elevation(m) = R * 256 + G + B / 256 - 32768.
 * Keep these samples separate from the GEO-2 visual maquette coordinates.
 */

export type TileCoordinate = {
  x: number;
  y: number;
  z: number;
};

export type GeographicBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
};

export type ElevationRaster = {
  data: Float32Array;
  width: number;
  height: number;
  bounds: GeographicBounds;
  zoom: number;
};

const MAX_MERCATOR_LATITUDE = 85.05112878;
const DEFAULT_TILE_SIZE = 256;
const DEFAULT_TILE_ZOOM = 13;
const TERRARIUM_TILE_URL =
  "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png";

/** Convert WGS84 longitude/latitude to XYZ Web Mercator tile coordinates. */
export function lonLatToTile(
  longitude: number,
  latitude: number,
  zoom = DEFAULT_TILE_ZOOM
): TileCoordinate {
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    throw new Error("Longitude and latitude must be finite numbers.");
  }
  if (!Number.isInteger(zoom) || zoom < 0 || zoom > 22) {
    throw new Error("Zoom must be an integer between 0 and 22.");
  }

  const scale = 2 ** zoom;
  const lat = Math.max(
    -MAX_MERCATOR_LATITUDE,
    Math.min(MAX_MERCATOR_LATITUDE, latitude)
  );
  const latitudeRadians = (lat * Math.PI) / 180;

  return {
    x: Math.max(0, Math.min(scale - 1, Math.floor(((longitude + 180) / 360) * scale))),
    y: Math.max(
      0,
      Math.min(
        scale - 1,
        Math.floor(
          ((1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2) * scale
        )
      )
    ),
    z: zoom,
  };
}

/** Return geographic bounds for one XYZ tile. */
export function tileToBounds(tile: TileCoordinate): GeographicBounds {
  const scale = 2 ** tile.z;
  const longitude = (x: number) => (x / scale) * 360 - 180;
  const latitude = (y: number) => {
    const n = Math.PI - (2 * Math.PI * y) / scale;
    return (Math.atan(Math.sinh(n)) * 180) / Math.PI;
  };

  return {
    west: longitude(tile.x),
    east: longitude(tile.x + 1),
    north: latitude(tile.y),
    south: latitude(tile.y + 1),
  };
}

/** Decode one Terrarium RGB pixel to metres above sea level. */
export function decodeTerrariumRgb(
  red: number,
  green: number,
  blue: number
): number {
  return red * 256 + green + blue / 256 - 32768;
}

/** Decode RGBA image data. Transparent pixels become NaN (NoData). */
export function decodeTerrariumImageData(
  pixels: Uint8ClampedArray
): Float32Array {
  if (pixels.length % 4 !== 0) {
    throw new Error("RGBA pixel data length must be divisible by four.");
  }

  const elevations = new Float32Array(pixels.length / 4);
  for (let index = 0; index < elevations.length; index += 1) {
    const offset = index * 4;
    elevations[index] =
      pixels[offset + 3] === 0
        ? Number.NaN
        : decodeTerrariumRgb(
            pixels[offset],
            pixels[offset + 1],
            pixels[offset + 2]
          );
  }
  return elevations;
}

/** Bilinear raster sample. Coordinates u/v are normalized to [0, 1]. */
export function sampleRaster(
  raster: Pick<ElevationRaster, "data" | "width" | "height">,
  u: number,
  v: number
): number | null {
  if (
    raster.width < 1 ||
    raster.height < 1 ||
    raster.data.length !== raster.width * raster.height
  ) {
    throw new Error("Raster dimensions do not match its data.");
  }

  const x = Math.max(0, Math.min(1, u)) * (raster.width - 1);
  const y = Math.max(0, Math.min(1, v)) * (raster.height - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, raster.width - 1);
  const y1 = Math.min(y0 + 1, raster.height - 1);
  const tx = x - x0;
  const ty = y - y0;

  const samples = [
    { value: raster.data[y0 * raster.width + x0], weight: (1 - tx) * (1 - ty) },
    { value: raster.data[y0 * raster.width + x1], weight: tx * (1 - ty) },
    { value: raster.data[y1 * raster.width + x0], weight: (1 - tx) * ty },
    { value: raster.data[y1 * raster.width + x1], weight: tx * ty },
  ];

  let weightedSum = 0;
  let totalWeight = 0;
  for (const sample of samples) {
    if (Number.isFinite(sample.value) && sample.weight > 0) {
      weightedSum += sample.value * sample.weight;
      totalWeight += sample.weight;
    }
  }

  return totalWeight > 0 ? weightedSum / totalWeight : null;
}

/**
 * Load a square mosaic of Terrarium tiles around a WGS84 centre.
 * This is a browser-only operation because it uses fetch, createImageBitmap
 * and OffscreenCanvas. No synthetic terrain is silently substituted on errors.
 */
export async function loadTerrariumMosaic({
  longitude,
  latitude,
  zoom = DEFAULT_TILE_ZOOM,
  tileCount = 4,
  tileSize = DEFAULT_TILE_SIZE,
  signal,
}: {
  longitude: number;
  latitude: number;
  zoom?: number;
  tileCount?: number;
  tileSize?: number;
  signal?: AbortSignal;
}): Promise<ElevationRaster> {
  if (!Number.isInteger(tileCount) || tileCount < 1 || tileCount > 8) {
    throw new Error("tileCount must be an integer between 1 and 8.");
  }
  if (typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") {
    throw new Error("Terrarium mosaic loading requires browser image APIs.");
  }

  const center = lonLatToTile(longitude, latitude, zoom);
  const startX = center.x - Math.floor(tileCount / 2);
  const startY = center.y - Math.floor(tileCount / 2);
  const canvas = new OffscreenCanvas(tileSize * tileCount, tileSize * tileCount);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Could not create a 2D canvas context.");

  const requests: Array<{ x: number; y: number; column: number; row: number }> = [];
  for (let row = 0; row < tileCount; row += 1) {
    for (let column = 0; column < tileCount; column += 1) {
      requests.push({ x: startX + column, y: startY + row, column, row });
    }
  }

  await Promise.all(
    requests.map(async ({ x, y, column, row }) => {
      const scale = 2 ** zoom;
      const wrappedX = ((x % scale) + scale) % scale;
      if (y < 0 || y >= scale) throw new Error("Requested tile is outside Web Mercator bounds.");

      const url = TERRARIUM_TILE_URL
        .replace("{z}", String(zoom))
        .replace("{x}", String(wrappedX))
        .replace("{y}", String(y));
      const response = await fetch(url, { signal, mode: "cors" });
      if (!response.ok) throw new Error(`Terrarium tile request failed: HTTP ${response.status}`);

      const bitmap = await createImageBitmap(await response.blob());
      try {
        context.drawImage(bitmap, column * tileSize, row * tileSize, tileSize, tileSize);
      } finally {
        bitmap.close();
      }
    })
  );

  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = decodeTerrariumImageData(image.data);
  const bounds = {
    west: tileToBounds({ x: startX, y: startY + tileCount, z: zoom }).west,
    east: tileToBounds({ x: startX + tileCount, y: startY, z: zoom }).east,
    north: tileToBounds({ x: startX, y: startY, z: zoom }).north,
    south: tileToBounds({ x: startX, y: startY + tileCount, z: zoom }).south,
  };

  return { data, width: canvas.width, height: canvas.height, bounds, zoom };
}
