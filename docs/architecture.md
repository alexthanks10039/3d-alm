# Архитектура 3D ALMATY

**Статус:** начальная архитектура; уточняется после аудита исходных репозиториев.

## Контуры

| Контур | Компоненты | Размещение |
|---|---|---|
| Web client | Next.js, React, Three.js/R3F, MapLibre | Vercel или Docker |
| Web API | Next.js Route Handlers | Vercel или Docker |
| Geodata | PostgreSQL + PostGIS, Drizzle | Neon в облаке; PostGIS локально |
| Simulation | SUMO, Python orchestration, worker | Локальный компьютер или отдельный сервер |
| Assets | 3D-модель, DEM, текстуры, тайлы, экспорты | Object Storage / локальный volume |
| Delivery | GitHub Actions | CI |

## Vercel и вычисления

Vercel обслуживает UI и короткие API-запросы. Не запускать SUMO и длительные вычисления внутри Serverless/Edge Functions. Web API передаёт задания worker-сервису; на первом этапе результаты можно получать polling, позднее добавить WebSocket/SSE.

## Геоданные

- Переиспользуемые DEM-преобразования находятся в `src/lib/geodata/terrarium-dem.ts`: WGS84/XYZ tile conversion, Terrarium decoding, NoData и bilinear sampling. Это отдельный elevation input, не геометрия GEO-2.

- Географические данные хранить в реальных координатах и явной системе координат.
- Для пространственных запросов использовать PostGIS.
- Визуальную геометрию сцены отделять от метрически точной дорожной сети.
- Дорожный граф для SUMO строить из проверенных данных с топологией, направлениями, полосами, скоростями и перекрёстками.
- Версионировать источники данных и результаты преобразований.

## Симуляция

Eclipse SUMO — базовый кандидат. Python отвечает за подготовку сценариев, запуск процессов, управление временем и выдачу состояний. C++-ядро SUMO не заменять собственной реализацией. CityFlow можно добавить позже как альтернативный backend через общий интерфейс SimulationEngine.

## Среды

- **Local:** Docker Compose, локальная PostGIS, web и локальный SUMO worker.
- **Development:** Vercel Preview + отдельная dev-БД Neon + доступный worker.
- **Production:** Vercel + Neon + выделенный worker + Object Storage.

Не подключать production-БД из локального окружения по умолчанию.

## Принципы

1. Модульность по доменам: map, geodata, simulation, assets, studio.
2. Не переносить файлы из исходников без проверки лицензии, зависимостей и commit SHA.
3. Большие бинарные наборы хранить в Object Storage или Git LFS после оценки.
4. Преобразования геоданных должны быть воспроизводимыми.
5. Секреты хранятся только в переменных окружения/секрет-хранилище.
