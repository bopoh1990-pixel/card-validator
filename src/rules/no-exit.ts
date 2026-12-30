import type { Issue, Rule } from "../types.js";

/** Находит карточки, из которых нельзя дойти ни до выбора без next, ни до next на несуществующую карточку. */
export const noExit: Rule = (cards) => {
  if (cards.length === 0) return [];
  const order: string[] = [];
  const nexts = new Map<string, Set<string>>();
  for (const card of cards) {
    let cardNexts = nexts.get(card.id);
    if (cardNexts === undefined) {
      cardNexts = new Set();
      nexts.set(card.id, cardNexts);
      order.push(card.id);
    }
    for (const choice of card.choices) {
      if (choice.next !== undefined) cardNexts.add(choice.next);
    }
  }
  const known = new Set(order);
  const ends = new Set<string>();
  for (const card of cards) {
    if (card.choices.some((choice) => choice.next === undefined || !known.has(choice.next))) {
      ends.add(card.id);
    }
  }
  const prevs = new Map<string, Set<string>>();
  for (const [id, cardNexts] of nexts) {
    for (const next of cardNexts) {
      if (!known.has(next)) continue;
      let cardPrevs = prevs.get(next);
      if (cardPrevs === undefined) {
        cardPrevs = new Set();
        prevs.set(next, cardPrevs);
      }
      cardPrevs.add(id);
    }
  }
  const safe = new Set(ends);
  const stack = [...ends];
  while (stack.length > 0) {
    for (const prev of prevs.get(stack.pop()!) ?? []) {
      if (!safe.has(prev)) {
        safe.add(prev);
        stack.push(prev);
      }
    }
  }
  const issues: Issue[] = [];
  for (const id of order) {
    if (!safe.has(id)) {
      issues.push({
        severity: "error",
        code: "no-exit",
        message: `из карточки "${id}" нельзя дойти до выбора без next`,
        cardId: id,
      });
    }
  }
  return issues;
};
