# card-validator

Консольная утилита на TypeScript, которая проверяет JSON-файлы с карточками событий для игры:
обязательные поля, повторяющиеся `id`, ссылки на несуществующие карточки, недостижимые карточки и циклы без выхода.

## Установка и запуск

Нужен Node 24. Скачайте архив `card-validator-….tgz` со страницы
[Releases](https://github.com/bopoh1990-pixel/card-validator/releases) и установите его:

```bash
npm install --global ./card-validator-0.1.0.tgz
card-validator cards.json          # отчёт текстом
card-validator --json cards.json   # отчёт в JSON
```

Из исходников:

```bash
npm ci && npm run build
node dist/bin.js examples/cards.json
```

Коды возврата: 0 — ошибок нет, 1 — есть ошибки, 2 — проверить не удалось.

## Формат файлов

Файл карточек — это список:

```json
[
  {
    "id": "event_01",
    "text": "Описание события",
    "start": true,
    "choices": [
      { "text": "Первый вариант", "effects": { "money": 20, "trust": -5 }, "next": "event_02" },
      { "text": "Второй вариант", "effects": { "trust": 2 } }
    ]
  }
]
```

- `start: true` — с этой карточки может начаться цепочка.
- Выбор без `next` завершает цепочку.
- Лишние поля, например `image`, разрешены.

Рядом лежит `cards.config.json` со списком разрешённых ресурсов: `{ "resources": ["money", "trust"] }`.

## Как пишется код

Это учебный проект по паттерну software factory: спецификацию и тесты готовят человек и Claude,
код пишет локальная модель Qwen, результат проверяют тесты и CI. Pull request вливает человек.

Настройки фабрики лежат в `factory.yaml`, спецификации и задачи — в `.factory/`.

## Разработка

```bash
npm run build    # сборка в dist/
npm run lint     # типы, ESLint, форматирование
npm test
npm run format   # исправить форматирование
```

## Релиз

1. Поднять `version` в `package.json` через pull request: `npm version 0.2.0 --no-git-tag-version`.
2. После слияния поставить тег на `main`: `git switch main && git pull && git tag v0.2.0 && git push origin v0.2.0`.

GitHub Actions повторит проверки, соберёт архив и создаст релиз. Если тег не совпадает с версией или стоит
не на `main`, релиза не будет.
