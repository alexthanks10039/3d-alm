# Участие в разработке

## Git workflow

```bash
git switch main
git pull --ff-only origin main
git switch -c feat/short-description
# внесите изменения
npm run typecheck
npm run lint
npm run build
git add .
git commit -m "feat: short description"
git push -u origin HEAD
``

Откройте Pull Request в `main`. Не выполняйте обычные продуктовые изменения напрямую в `main`.

Типы веток: `feat/*`, `fix/*`, `docs/*`, `chore/*`.

Рекомендуемый формат коммитов: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`.

## Требования к Pull Request

1. Укажите проблему, решение, способ проверки и риски.
2. Выполните `npm run typecheck`, `npm run lint`, `npm run build`.
3. Если затронут runtime/Docker, проверьте локальный запуск.
4. Для геоданных укажите источник, commit SHA, лицензию, CRS и преобразования.
5. Не объединяйте PR, пока обязательный CI не завершился успешно.

## Правила проекта

- Не добавлять секреты, реальные env-файлы и токены.
- Не хранить большие бинарные датасеты в Git без согласованного решения.
- Не смешивать визуальную геометрию и метрически точные GIS-данные.
- Не запускать длительные SUMO-задачи в Vercel Functions.
- Предпочитать небольшие логические коммиты.
