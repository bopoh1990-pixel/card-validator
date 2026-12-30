import { describe, expect, test } from "vitest";
import { unreachableCard } from "../src/rules/unreachable-card.js";
import { card, config, validateCards } from "./helpers.js";

describe("unreachable-card", () => {
  const start = { start: true };

  test("всё достижимо, в том числе через цикл и от второй стартовой", () => {
    const cards = [
      card("a", [{ next: "b" }], start),
      card("b", [{ next: "a" }, { next: "c" }]),
      card("c"),
      card("d", [{ next: "e" }], start),
      card("e"),
    ];
    expect(unreachableCard(cards, config)).toEqual([]);
    expect(unreachableCard([], config)).toEqual([]);
  });

  test("находит недостижимые, даже если они ссылаются друг на друга", () => {
    const cards = [
      card("x", [{ next: "y" }]),
      card("a", [{}], start),
      card("y", [{ next: "x" }, { next: "a" }]),
    ];
    const issues = unreachableCard(cards, config);
    expect(issues).toMatchObject([
      { severity: "error", code: "unreachable-card", cardId: "x" },
      { severity: "error", code: "unreachable-card", cardId: "y" },
    ]);
    expect(issues[1]?.message).toContain("y");
  });

  test("без стартовых — одна проблема без cardId", () => {
    const issues = unreachableCard([card("a"), card("b", [{}], { start: false })], config);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ severity: "error", code: "no-start-card" });
    expect(issues[0]?.cardId).toBeUndefined();
  });

  test("ссылка в никуда не мешает", () => {
    expect(unreachableCard([card("a", [{ next: "lost" }], start)], config)).toEqual([]);
  });

  test("повторяющийся id — одна карточка", () => {
    const cards = [
      card("a", [{}], start),
      card("a", [{ next: "b" }]),
      card("b"),
      card("x"),
      card("x"),
    ];
    expect(unreachableCard(cards, config).map((issue) => issue.cardId)).toEqual(["x"]);
  });

  test("у повторяющегося id учитываются выборы каждой карточки", () => {
    const cards = [
      card("a", [{ next: "b" }], start),
      card("a", [{ next: "c" }]),
      card("b"),
      card("c"),
    ];
    expect(unreachableCard(cards, config)).toEqual([]);
  });

  test("длинная цепочка не переполняет стек", () => {
    const cards = Array.from({ length: 20_000 }, (_, i) =>
      card(`c${i}`, [{ next: `c${i + 1}` }], { start: i === 0 }),
    );
    expect(unreachableCard(cards, config)).toEqual([]);
  });

  test("подключено к валидатору", () => {
    expect(validateCards(card("a", [{}], start), card("x"))).toContainEqual(
      expect.objectContaining({ code: "unreachable-card" }),
    );
  });
});
