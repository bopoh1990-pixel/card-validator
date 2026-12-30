import { describe, expect, test } from "vitest";
import { noExit } from "../src/rules/no-exit.js";
import { card, config, validateCards } from "./helpers.js";

describe("no-exit", () => {
  const ids = (...cards: Parameters<typeof noExit>[0]) =>
    noExit(cards, config).map((issue) => issue.cardId);

  test("цикл с выходом допустим", () => {
    expect(ids(card("a", [{ next: "b" }]), card("b", [{ next: "a" }, {}]))).toEqual([]);
    expect(ids()).toEqual([]);
  });

  test("цикл без выхода — проблема у каждой карточки", () => {
    const issues = noExit([card("a", [{ next: "b" }]), card("b", [{ next: "a" }])], config);
    expect(issues).toMatchObject([
      { severity: "error", code: "no-exit", cardId: "a" },
      { severity: "error", code: "no-exit", cardId: "b" },
    ]);
    expect(issues[0]?.message).toContain("a");
  });

  test("к одному концу ведут разные карточки", () => {
    const x = card("x", [{ next: "end" }, {}]);
    expect(ids(x, card("y", [{ next: "end" }]), card("end"))).toEqual([]);
  });

  test("карточка, которая ссылается на себя", () => {
    expect(ids(card("a", [{ next: "a" }]), card("b"))).toEqual(["a"]);
  });

  test("вход в ловушку — тоже проблема, а развилка с выходом — нет", () => {
    const loop = card("loop", [{ next: "loop" }]);
    expect(ids(card("in", [{ next: "loop" }]), loop)).toEqual(["in", "loop"]);
    expect(ids(card("fork", [{ next: "loop" }, { next: "end" }]), loop, card("end"))).toEqual([
      "loop",
    ]);
  });

  test("ссылка в никуда считается концом", () => {
    expect(ids(card("a", [{ next: "lost" }]))).toEqual([]);
  });

  test("повторяющийся id — одна карточка со всеми выборами", () => {
    expect(ids(card("a", [{ next: "a" }]), card("a", [{}]))).toEqual([]);
    expect(ids(card("a", [{ next: "a" }]), card("a", [{ next: "a" }]))).toEqual(["a"]);
  });

  test("длинная цепочка не переполняет стек", () => {
    const chain = Array.from({ length: 20_000 }, (_, i) => card(`c${i}`, [{ next: `c${i + 1}` }]));
    expect(ids(...chain, card("c20000"))).toEqual([]);
  });

  test("подключено к валидатору", () => {
    expect(validateCards(card("a", [{ next: "a" }], { start: true }))).toContainEqual(
      expect.objectContaining({ code: "no-exit" }),
    );
  });
});
