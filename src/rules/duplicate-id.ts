import type { Issue, Rule } from "../types.js";

/** Находит id, которыми пользуются несколько карточек. */
export const duplicateId: Rule = (cards) => {
  const occurrences = new Map<string, number>();
  for (const card of cards) {
    occurrences.set(card.id, (occurrences.get(card.id) ?? 0) + 1);
  }
  const issues: Issue[] = [];
  const reported = new Set<string>();
  for (const card of cards) {
    if (reported.has(card.id)) continue;
    if ((occurrences.get(card.id) ?? 0) > 1) {
      reported.add(card.id);
      issues.push({
        severity: "error",
        code: "duplicate-id",
        message: `id "${card.id}" встречается несколько раз`,
        cardId: card.id,
      });
    }
  }
  return issues;
};
