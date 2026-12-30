import type { Issue, Rule } from "../types.js";

/** Находит карточки, до которых нельзя дойти по next ни от одной стартовой. */
export const unreachableCard: Rule = (cards) => {
  if (cards.length === 0) return [];
  const order: string[] = [];
  const nexts = new Map<string, Set<string>>();
  const starts = new Set<string>();
  for (const card of cards) {
    let cardNexts = nexts.get(card.id);
    if (cardNexts === undefined) {
      cardNexts = new Set();
      nexts.set(card.id, cardNexts);
      order.push(card.id);
    }
    if (card.start) starts.add(card.id);
    for (const choice of card.choices) {
      if (choice.next !== undefined) cardNexts.add(choice.next);
    }
  }
  if (starts.size === 0) {
    return [
      {
        severity: "error",
        code: "no-start-card",
        message: "нет ни одной карточки со start: true",
      },
    ];
  }
  const known = new Set(order);
  const seen = new Set(starts);
  const stack = [...starts];
  while (stack.length > 0) {
    for (const next of nexts.get(stack.pop()!) ?? []) {
      if (known.has(next) && !seen.has(next)) {
        seen.add(next);
        stack.push(next);
      }
    }
  }
  const issues: Issue[] = [];
  for (const id of order) {
    if (!seen.has(id)) {
      issues.push({
        severity: "error",
        code: "unreachable-card",
        message: `карточка "${id}" недостижима`,
        cardId: id,
      });
    }
  }
  return issues;
};
