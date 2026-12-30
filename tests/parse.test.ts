import { describe, expect, test } from "vitest";
import { parseCards, parseConfig } from "../src/parse.js";

const card = { id: "a", text: "Текст", choices: [{ text: "Дальше" }] };
const parse = (...cards: unknown[]) => parseCards(JSON.stringify(cards));

describe("parseCards", () => {
  test("принимает верные карточки", () => {
    const full = {
      ...card,
      start: true,
      image: "лишние поля разрешены",
      choices: [{ text: "Дальше", effects: { money: -5.5 }, next: "b" }],
    };
    expect(parse(card, full)).toEqual({ cards: [card, full], issues: [] });
    expect(parse()).toEqual({ cards: [], issues: [] });
  });

  test("сообщает о неверном JSON", () => {
    const { cards, issues } = parseCards("[{");
    expect(cards).toEqual([]);
    expect(issues).toMatchObject([{ severity: "error", code: "invalid-json" }]);
  });

  test("требует список карточек", () => {
    expect(parseCards("{}").issues).toMatchObject([{ code: "invalid-format" }]);
  });

  test.each([
    ["карточка не объект", null],
    ["нет id", { ...card, id: undefined }],
    ["пустой id", { ...card, id: " " }],
    ["нет text", { ...card, text: undefined }],
    ["start не логический", { ...card, start: "yes" }],
    ["нет choices", { ...card, choices: undefined }],
    ["choices пуст", { ...card, choices: [] }],
  ])("%s", (_, bad) => {
    const { cards, issues } = parse(card, bad);
    expect(cards).toEqual([]);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ severity: "error", code: "invalid-format" });
    expect(issues[0]?.message).toContain("карточка 2");
  });

  test.each([
    ["выбор не объект", 1],
    ["нет text", {}],
    ["next не строка", { text: "Т", next: 5 }],
    ["next пуст", { text: "Т", next: "" }],
    ["effects не объект", { text: "Т", effects: [] }],
    ["effects не числа", { text: "Т", effects: { money: "5" } }],
  ])("выбор: %s", (_, bad) => {
    const { issues } = parse({ ...card, choices: [{ text: "Верный" }, bad] });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ code: "invalid-format", cardId: "a", choice: 1 });
  });

  test("собирает все проблемы сразу", () => {
    expect(parse({ id: "a" }, { text: "Т", choices: [{}] }).issues).toHaveLength(4);
  });
});

describe("parseConfig", () => {
  test("читает ресурсы", () => {
    expect(parseConfig('{"resources":["money"]}')).toEqual({ resources: ["money"] });
  });

  test.each(["{", "[]", "{}", '{"resources":"money"}', '{"resources":[1]}'])(
    "отклоняет %s",
    (json) => {
      expect(() => parseConfig(json)).toThrow();
    },
  );
});
