import { describe, expect, test } from "vitest";
import { missingNext } from "../src/rules/missing-next.js";
import { card, config, validateCards } from "./helpers.js";

describe("missing-next", () => {
  test("верные ссылки и выборы без next — нет проблем", () => {
    const cards = [card("a", [{ next: "b" }, {}]), card("b", [{ next: "b" }])];
    expect(missingNext(cards, config)).toEqual([]);
  });

  test("проблема на каждый выбор, по порядку", () => {
    const cards = [
      card("a", [{}, { next: "lost" }]),
      card("b", [{ next: "gone" }, { next: "lost" }]),
    ];
    const issues = missingNext(cards, config);
    expect(issues).toMatchObject([
      { severity: "error", code: "missing-next", cardId: "a", choice: 1 },
      { severity: "error", code: "missing-next", cardId: "b", choice: 0 },
      { severity: "error", code: "missing-next", cardId: "b", choice: 1 },
    ]);
    expect(issues[0]?.message).toContain("lost");
    expect(issues[0]?.message).toContain("выбор 2");
  });

  test("ссылка на constructor не считается верной", () => {
    expect(missingNext([card("a", [{ next: "constructor" }])], config)).toHaveLength(1);
  });

  test("подключено к валидатору", () => {
    expect(validateCards(card("a", [{ next: "lost" }]))).toContainEqual(
      expect.objectContaining({ code: "missing-next" }),
    );
  });
});
