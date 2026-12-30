import { describe, expect, test } from "vitest";
import { unknownResource } from "../src/rules/unknown-resource.js";
import { card, config, validateCards } from "./helpers.js";

describe("unknown-resource", () => {
  test("разрешённые ресурсы — нет проблем", () => {
    const cards = [card("a", [{ effects: { money: 1, trust: -2 } }, { effects: {} }, {}])];
    expect(unknownResource(cards, config)).toEqual([]);
  });

  test("проблема на каждый ресурс в каждом выборе", () => {
    const cards = [
      card("a", [{ effects: { money: 1 } }, { effects: { gold: 1, money: 2, fame: 0 } }]),
      card("b", [{ effects: { gold: 5 } }]),
    ];
    const issues = unknownResource(cards, config);
    expect(issues).toMatchObject([
      { severity: "error", code: "unknown-resource", cardId: "a", choice: 1 },
      { severity: "error", code: "unknown-resource", cardId: "a", choice: 1 },
      { severity: "error", code: "unknown-resource", cardId: "b", choice: 0 },
    ]);
    expect(issues[0]?.message).toContain("gold");
    expect(issues[0]?.message).toContain("выбор 2");
    expect(issues[1]?.message).toContain("fame");
  });

  test("список ресурсов берётся из настроек", () => {
    const cards = [card("a", [{ effects: { gold: 1 } }])];
    expect(unknownResource(cards, { resources: ["gold"] })).toEqual([]);
    expect(unknownResource(cards, { resources: [] })).toHaveLength(1);
  });

  test("constructor — неизвестный ресурс", () => {
    const cards = [card("a", [{ effects: { constructor: 1 } }])];
    expect(unknownResource(cards, config)).toHaveLength(1);
  });

  test("подключено к валидатору", () => {
    expect(validateCards(card("a", [{ effects: { gold: 1 } }]))).toContainEqual(
      expect.objectContaining({ code: "unknown-resource" }),
    );
  });
});
