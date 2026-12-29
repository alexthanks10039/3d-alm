# 3D ALMATY — план миграции

**Дата обновления:** 29.12.2026  
**Статус:** миграции выполняются отдельными ветками и PR; main не содержит незавершённых переносов.

## Источники и правила

| Источник | Переносим | Не переносим |
|---|---|---|
| GEO-2 | 3D-модель, декодер ALMY v3, сцену и рендер-модули | Визуальные координаты как GIS truth или дорожный граф |
| Малая геодезия | Terrarium DEM: координаты тайлов, декодирование высот, NoData, интерполяция | Демонстрационные страницы, синтетическую поверхность как реальные данные, коммерческий калькулятор |
| REZO MARKET | Docker, health checks, локальный запуск, CI/CD-паттерны | Vendure, commerce, магазин и платежи |
| MED SPRAVOCHNIK | Миграции БД, API-валидация, тесты, роли | Медицинскую предметную логику |

## Статус P0–P4

| Этап | Содержание | Статус |
|---|---|---|
| P0 | Next.js/TypeScript, Docker, CI, перенос 3D-модели GEO-2 | PR #10 открыт как Draft; CI passed; preview и браузерная проверка ещё требуются |
| P0.1 | Переиспользуемые Terrarium DEM utilities из Малой геодезии | Реализовано в ветке feat/p0.1-import-dem-geodata; ожидает CI/PR review |
| P1 | Neon + PostGIS, схемы, GIS-слои, GeoJSON import, версии данных, дорожная топология | Не начат |
| P2 | SUMO + Python worker, сценарии и состояние транспорта | Не начат |
| P3 | GIS Studio, управление слоями, объектами, файлами, публикациями и ролями | Не начат |
| P4 | Цифровой двойник, сравнение сценариев, метрики, транспорт и дорожные события | Не начат |

## P0 — GEO-2

- Source snapshot: GEO-2 tree SHA f577f9553063a3f16cf8f4e76c37beb996270cbd.
- Формат: ALMY v3; бинарная модель 736 301 байт gzip.
- Целевой PR: https://github.com/alexthanks10039/3d-alm/pull/10.
- CI run 52482286312 завершился success, включая Docker smoke test.
- Ограничение: модель сжимает расстояния вне радиуса 4,6 км в 0,35 раза; рельеф и здания преувеличены. Не применять для измерений, маршрутизации и SUMO.
- Аудит: docs/p0-geo2-audit.md в ветке PR.

## P0.1 — DEM из Малой геодезии

- Source snapshot: malaya-Geodesia commit 50d5c47d8dd8cf1474c451cd3bfb91563a726bd5.
- Источник: components/geo-scan-scene.tsx.
- Импорт: src/lib/geodata/terrarium-dem.ts.
- Документация происхождения: docs/migrations/malaya-geodesia-dem.md.
- Перенесены функции XYZ tile conversion, tile bounds, Terrarium RGB decoding, NoData handling, bilinear sampling и загрузка tile mosaic.
- Код изолирован от визуальной сцены GEO-2. Он пока не подключён к рендеру и не используется как production elevation source.
- Лицензию исходного кода и условия upstream DEM нужно подтвердить до публичного распространения и production ingestion.

## Следующие задачи

1. Дождаться CI и открыть PR для P0.1; проверить типы и сборку.
2. Добавить unit tests для координат, Terrarium decoding, NoData и bilinear interpolation.
3. Проверить CORS/доступность DEM tiles и юридические условия; не полагаться на прямой публичный tile endpoint в production.
4. После завершения P0 перейти к P1: PostGIS schema, миграции, GeoJSON import и дорожный граф из реальных координат.
5. Перед каждым импортом фиксировать source commit SHA, зависимости, лицензию и список адаптаций.
