# Import: Terrarium DEM utilities from Малая геодезия

**Target:** 3D ALMATY / P0.1  
**Source repository:** https://github.com/alexthanks10039/malaya-Geodesia  
**Source snapshot:** 50d5c47d8dd8cf1474c451cd3bfb91563a726bd5  
**Original file:** components/geo-scan-scene.tsx  
**Imported file:** src/lib/geodata/terrarium-dem.ts

## Imported capabilities

- WGS84 longitude/latitude to XYZ Web Mercator tile coordinates.
- XYZ tile geographic bounds.
- Terrarium RGB to elevation in metres.
- RGBA raster decoding with transparent pixels treated as NoData.
- Bilinear raster sampling.
- Browser-side square tile mosaic loading with cancellation support.

## Deliberate adaptations

The source component combined data loading, a synthetic fallback, Three.js rendering, controls and page-specific presentation. Only the reusable geospatial/data portion was extracted. The imported module does not silently replace missing DEM with synthetic terrain: callers receive an explicit error and decide how to handle fallback.

No lucide-react, animation, CSS or page-level dependencies were added. The module is isolated from the GEO-2 visual maquette and must not read or write the maquette's compressed local coordinates.

## Data and accuracy notes

- Terrarium encodes elevation as R * 256 + G + B / 256 - 32768 metres.
- The imported loader requests the public AWS Terrain Tiles endpoint in the browser. Availability, CORS policy, rate limits and upstream terms can change; production use should move tile ingestion/caching to a controlled pipeline and record the exact source dataset and license.
- This raster is suitable as an elevation input after validation. It is not a road network and contains no road topology.
- The 4×4 Almaty-centred extent from the original demo is not hardcoded. Callers supply centre, zoom and tile count.

## Validation still required

1. Add unit tests for tile conversion, Terrarium decoding, NoData and interpolation.
2. Verify tile bounds at the Web Mercator edges and across the antimeridian.
3. Validate vertical datum, resolution and source coverage before using elevations in engineering calculations.
4. Decide whether DEM should be ingested into PostGIS raster or retained as versioned COG/GeoTIFF assets.

## Provenance

This file is an adapted extraction of the data-loading and raster-sampling logic from the source component at the snapshot above. The source repository's license must be confirmed before external redistribution. This import does not resolve that licensing question.
