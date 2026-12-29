# Операционная конфигурация

Обновлено: 29.12.2026.

## Vercel

- Проект: `3d-almaty`
- Git-репозиторий: `alexthanks10039/3d-alm`
- Production branch: `main`
- Framework: Next.js
- Node.js: `22.x`
- Регион Serverless Functions: `sin1` (Singapore)
- Переменная `DATABASE_URL`: добавлена в Production, Preview и Development как Sensitive.
- Доступ к preview/deployment URL ограничен настройками SSO команды. Не считать временный URL публичным production-доменом.

## Neon

- Проект: `3d-almaty`
- Project ID: `dark-wildflower-06612252`
- Регион: `aws-ap-southeast-1` (Singapore)
- PostgreSQL: 17
- Default branch: `main`
- Database: `almaty`
- PostGIS: `3.5.7`, расширение установлено и проверено запросом `PostGIS_Full_Version()`.
- Vercel `DATABASE_URL` использует pooled endpoint.
- Секреты хранятся в Vercel; не копировать их в Git и документацию.

## Локальная разработка

Docker Compose запускает Next.js в dev-режиме и PostgreSQL/PostGIS. Скопировать `.env.example` в `.env`, затем:

```bash
docker compose up --build
docker compose ps
docker compose logs -f web db
```

Прямой запуск Next.js:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Проверка БД: `docker compose exec db psql -U almaty -d almaty -c "SELECT PostGIS_Full_Version();"`.

## CI и зависимости

- GitHub Actions CI проверяет TypeScript, ESLint, npm audit и production build.
- В workflow отключен встроенный npm cache setup-node, пока в репозитории нет lockfile. Это устраняет падение setup-node v7 на поиске `package-lock.json`.
- `package-lock.json` пока не создан: среда настройки не смогла обратиться к npm registry, а локальный npm cache не содержит метаданных зависимостей. Не генерировать фиктивный lockfile.
- Когда доступ к npm registry будет доступен, выполнить `npm install --package-lock-only`, проверить diff и закоммитить настоящий `package-lock.json`. После этого можно включить `cache: npm` в setup-node и заменить установку на `npm ci`.

## Что осталось сделать вручную / проверить

1. В GitHub Settings → Rules → Rulesets создать ruleset для `main`: запрет force-push и удаления, требовать pull request и успешный CI перед merge. Интеграция GitHub сейчас не имеет права создавать/читать branch protection; в репозитории rulesets не обнаружены.
2. После появления lockfile перейти на `npm ci` в CI и Docker.
3. Docker daemon недоступен в среде настройки, поэтому Compose healthchecks и реальный локальный запуск пока не прогонялись.
4. Подключение Neon/PostGIS и Vercel создано, но приложение пока не выполняет запросы к БД: интеграция Drizzle/миграции относится к P1.
