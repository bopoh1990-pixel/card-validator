import type { Issue, Rule } from "../types.js";

/** Находит выборы, у которых нет ни next, ни последствий. */
export const emptyChoice: Rule = (cards) => {
  const issues: Issue[] = [];
  for (const card of cards) {
    card.choices.forEach((choice, index) => {
      if (
        choice.next === undefined &&
        (choice.effects === undefined || Object.keys(choice.effects).length === 0)
      ) {
        issues.push({
          severity: "warning",
          code: "empty-choice",
          message: `карточка "${card.id}": выбор ${index + 1}: нет ни next, ни последствий`,
          cardId: card.id,
          choice: index,
        });
      }
    });
  }
  return issues;
};
