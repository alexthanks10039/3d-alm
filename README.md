# 3D ALMATY

Интерактивная 3D-карта Алматы и основа городского цифрового двойника: геоданные, дорожная сеть и транспортная симуляция.

## Текущий статус

**P0 — 3D-фундамент.** Репозиторий выделен отдельно; исходные проекты GEO-2, «Малая геодезия», REZO MARKET и MED SPRAVOCHNIK остаются нетронутыми.

## Стек

| Область | Технология |
|---|---|
| Web | Next.js, React, TypeScript |
| 3D | Three.js, React Three Fiber |
| Карта/GIS | MapLibre GL JS, GeoJSON |
| Database | Neon PostgreSQL + PostGIS |
| Local DB | PostgreSQL + PostGIS (Docker) |
| Simulation | Eclipse SUMO + Python |
| ORM/validation | Drizzle ORM, Zod (подключить на P1) |
| Hosting | Vercel |
| CI | GitHub Actions |

SUMO уже содержит вычислительное ядро на C++. Собственный движок на C++ на старте не нужен: Python будет управлять сценариями и обменом состояниями. Длительные симуляции выполняются отдельным worker-процессом, не в Vercel Functions.

## Быстрый старт

Требования: Node.js 22+, npm; Docker Desktop для локальной БД.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Откройте http://localhost:3000.

Локальная PostGIS: `docker compose up -d db`. Docker Compose читает переменные из `.env`. Для запуска Next.js напрямую без Compose можно использовать `.env.local`. Для облачного режима используйте connection string Neon в `DATABASE_URL`. Не коммитьте реальные секреты.

## Команды

- `npm run dev` — разработка.
- `npm run build` — production-сборка.
- `npm run start` — production-запуск.
- `npm run lint` — ESLint.
- `npm run typecheck` — TypeScript.

## Этапы

- **P0:** автономная 3D-карта Алматы, рельеф, здания и объекты.
- **P1:** PostGIS, GIS-слои и корректный дорожный граф.
- **P2:** SUMO + Python worker, транспорт и светофоры.
- **P3:** GIS Studio.
- **P4:** аналитика сценариев и расширенный цифровой двойник.

План переноса: [migration.md](./migration.md). Архитектура: [docs/architecture.md](./docs/architecture.md).

> Визуальная модель GEO-2 может содержать художественное масштабирование расстояний. Её нельзя автоматически использовать как метрически точный источник дорожной сети для SUMO.
