import { describe, expect, test } from "vitest";
import { emptyChoice } from "../src/rules/empty-choice.js";
import { card, config, validateCards } from "./helpers.js";

describe("empty-choice", () => {
  test("next или последствие — нет проблем", () => {
    const cards = [
      card("a", [{ next: "a" }, { effects: { money: 0 } }, { next: "a", effects: {} }]),
    ];
    expect(emptyChoice(cards, config)).toEqual([]);
  });

  test("предупреждение на каждый пустой выбор", () => {
    const cards = [card("a", [{ next: "b" }, {}]), card("b", [{ effects: {} }])];
    const issues = emptyChoice(cards, config);
    expect(issues).toMatchObject([
      { severity: "warning", code: "empty-choice", cardId: "a", choice: 1 },
      { severity: "warning", code: "empty-choice", cardId: "b", choice: 0 },
    ]);
    expect(issues[0]?.message).toContain("выбор 2");
  });

  test("подключено к валидатору", () => {
    expect(validateCards(card("a", [{}]))).toContainEqual(
      expect.objectContaining({ code: "empty-choice" }),
    );
  });
});
