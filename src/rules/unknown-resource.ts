import type { Issue, Rule } from "../types.js";

/** Находит ресурсы в effects, которых нет в config.resources. */
export const unknownResource: Rule = (cards, config) => {
  const known = new Set(config.resources);
  const issues: Issue[] = [];
  for (const card of cards) {
    card.choices.forEach((choice, index) => {
      if (choice.effects === undefined) return;
      for (const resource of Object.keys(choice.effects)) {
        if (!known.has(resource)) {
          issues.push({
            severity: "error",
            code: "unknown-resource",
            message: `карточка "${card.id}": выбор ${index + 1}: неизвестный ресурс "${resource}"`,
            cardId: card.id,
            choice: index,
          });
        }
      }
    });
  }
  return issues;
};
