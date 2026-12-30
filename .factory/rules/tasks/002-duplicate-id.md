---
id: "002"
title: Повторяющиеся id
check: npm test -- duplicate-id
---
Создай `src/rules/duplicate-id.ts` с правилом `duplicateId` типа `Rule` и добавь его в конец списка в `src/rules/index.ts`.

Найди `id`, которые встречаются больше одного раза. На каждый такой `id` — одна проблема, сколько бы раз он
ни повторялся: `severity: "error"`, `code: "duplicate-id"`, `cardId`. Порядок — по первому появлению `id` в файле.

Сообщение на русском, в нём есть `id` карточки. Порядок проблем — как в файле.

Образец стиля: `src/parse.ts`. Типы: `src/types.ts`. В конце запусти `npm run format`.
