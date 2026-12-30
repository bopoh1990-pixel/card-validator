---
id: "004"
title: Неизвестные ресурсы
check: npm test -- unknown-resource
---
Создай `src/rules/unknown-resource.ts` с правилом `unknownResource` типа `Rule` и добавь его в конец списка в `src/rules/index.ts`.

Найди в `effects` ресурсы, которых нет в `config.resources`. На каждый ресурс в каждом выборе — одна проблема:
`severity: "error"`, `code: "unknown-resource"`, `cardId`, `choice` (номер с нуля).
В сообщении назови ресурс и номер выбора с единицы, например «выбор 2».

Сообщение на русском, в нём есть `id` карточки. Порядок проблем — как в файле.

Образец стиля: `src/parse.ts`. Типы: `src/types.ts`. В конце запусти `npm run format`.
