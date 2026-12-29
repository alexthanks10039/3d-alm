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
npm ci
npm run dev
```

Проверка БД: `docker compose exec db psql -U almaty -d almaty -c "SELECT PostGIS_Full_Version();"`.

## CI и зависимости

- GitHub Actions CI проверяет TypeScript, ESLint, npm audit и production build.
- `package-lock.json` создан npm 10.9.9 (lockfile v3, 457 пакетов) и хранится в репозитории.
- CI использует `npm ci --no-audit --no-fund`, npm cache и `npm audit --audit-level=high`.
- Dockerfile также использует `npm ci`, поэтому сборка воспроизводима по lock-файлу.
- Docker Compose smoke test в GitHub Actions успешно собрал контейнеры, дождался healthcheck PostGIS и Next.js и проверил HTTP 200.

## Что осталось сделать вручную / проверить

1. В GitHub Settings → Rules → Rulesets → New branch ruleset создать активное правило для `refs/heads/main`:
   - Require a pull request before merging (required approvals: 0, т.к. репозиторий ведёт один владелец).
   - Require status checks to pass: `Typecheck, lint and build`.
   - Require branches to be up to date before merging.
   - Block force pushes и deletion.
   - Не разрешать обход правил обычным участникам; владельцу оставить возможность аварийного bypass только если это осознанно нужно.
   - Для merge предпочтительно оставить Squash; отключить merge commits и rebase merge, если не нужны.
   GitHub-интеграция в этой среде умеет читать настройки, но не создавать rulesets. Сейчас `main` не защищена и rulesets не обнаружены.
2. Локальный запуск Docker Desktop на компьютере разработчика отдельно не проверен; CI smoke test в GitHub Actions прошёл.
3. Подключение Neon/PostGIS и Vercel создано, но приложение пока не выполняет запросы к БД: интеграция Drizzle/миграции относится к P1.
