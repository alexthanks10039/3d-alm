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

Требования: Git, Node.js 22+, npm 10.9+, Docker Desktop для локального запуска.

Склонируйте репозиторий:

```bash
git clone https://github.com/alexthanks10039/3d-alm.git
cd 3d-alm
```

### Вариант A — полностью локально через Docker

```bash
cp .env.example .env
docker compose up --build
```

Откройте http://localhost:3000. Compose поднимет Next.js и PostgreSQL с PostGIS. Проверка состояния: `docker compose ps`; логи: `docker compose logs -f web db`; остановка: `docker compose down`. Данные БД сохраняются в Docker volume `almaty_postgis`. Чтобы удалить и контейнеры, и данные БД: `docker compose down -v`.

### Вариант B — Next.js напрямую на компьютере

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Для локальной БД отдельно запустите `docker compose up -d db`. В `.env.local` параметр `DATABASE_URL` должен указывать на `localhost:5432`.

Для облачного режима используйте connection string Neon в `DATABASE_URL`. Не коммитьте реальные секреты. Значения из `.env.example` предназначены только для локальной разработки, замените пароль перед любым внешним доступом.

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

План переноса: [migration.md](./migration.md). Архитектура: [docs/architecture.md](./docs/architecture.md). Эксплуатация и инфраструктура: [docs/operations.md](./docs/operations.md).

> Визуальная модель GEO-2 может содержать художественное масштабирование расстояний. Её нельзя автоматически использовать как метрически точный источник дорожной сети для SUMO.
