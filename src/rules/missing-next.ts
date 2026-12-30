import type { Issue, Rule } from "../types.js";

/** Находит выборы, чей next ведёт на карточку, которой нет. */
export const missingNext: Rule = (cards) => {
  const ids = new Set(cards.map((card) => card.id));
  const issues: Issue[] = [];
  for (const card of cards) {
    card.choices.forEach((choice, index) => {
      if (choice.next !== undefined && !ids.has(choice.next)) {
        issues.push({
          severity: "error",
          code: "missing-next",
          message: `карточка "${card.id}": выбор ${index + 1}: нет карточки "${choice.next}"`,
          cardId: card.id,
          choice: index,
        });
      }
    });
  }
  return issues;
};
