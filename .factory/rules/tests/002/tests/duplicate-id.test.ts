import { describe, expect, test } from "vitest";
import { duplicateId } from "../src/rules/duplicate-id.js";
import { card, config, validateCards } from "./helpers.js";

describe("duplicate-id", () => {
  test("нет повторов — нет проблем", () => {
    expect(duplicateId([card("a"), card("b")], config)).toEqual([]);
    expect(duplicateId([], config)).toEqual([]);
  });

  test("одна проблема на id, даже если он встретился трижды", () => {
    const issues = duplicateId([card("a"), card("b"), card("a"), card("a")], config);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ severity: "error", code: "duplicate-id", cardId: "a" });
    expect(issues[0]?.message).toContain("a");
  });

  test("порядок — по первому появлению id", () => {
    const issues = duplicateId([card("b"), card("a"), card("a"), card("b")], config);
    expect(issues.map((issue) => issue.cardId)).toEqual(["b", "a"]);
  });

  test("id вроде constructor — обычные id", () => {
    expect(duplicateId([card("constructor"), card("__proto__")], config)).toEqual([]);
  });

  test("подключено к валидатору", () => {
    expect(validateCards(card("a"), card("a"))).toContainEqual(
      expect.objectContaining({ code: "duplicate-id" }),
    );
  });
});
