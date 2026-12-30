import type { Card, Config, Issue } from "./types.js";

export interface ParseResult {
  cards: Card[];
  issues: Issue[];
}

type Fields = Record<string, unknown>;

function isObject(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

/** Проблемы одного выбора: текст без указания, где он находится. */
function choiceProblems(choice: unknown): string[] {
  if (!isObject(choice)) return ["должен быть объектом"];
  const problems: string[] = [];
  if (!isText(choice.text)) problems.push("нужен непустой text");
  if (choice.next !== undefined && !isText(choice.next)) {
    problems.push("next должен быть непустой строкой");
  }
  if (choice.effects !== undefined) {
    if (!isObject(choice.effects)) {
      problems.push("effects должен быть объектом");
    } else if (!Object.values(choice.effects).every((change) => Number.isFinite(change))) {
      problems.push("значения в effects должны быть числами");
    }
  }
  return problems;
}

function cardProblems(card: Fields): Pick<Issue, "message" | "choice">[] {
  const problems: Pick<Issue, "message" | "choice">[] = [];
  if (!isText(card.id)) problems.push({ message: "нужен непустой id" });
  if (!isText(card.text)) problems.push({ message: "нужен непустой text" });
  if (card.start !== undefined && typeof card.start !== "boolean") {
    problems.push({ message: "start должен быть true или false" });
  }
  if (!Array.isArray(card.choices) || card.choices.length === 0) {
    problems.push({ message: "нужен непустой список choices" });
    return problems;
  }
  card.choices.forEach((choice: unknown, index) => {
    for (const problem of choiceProblems(choice)) {
      problems.push({ message: `выбор ${index + 1}: ${problem}`, choice: index });
    }
  });
  return problems;
}

/** Разбирает файл карточек. Если структура нарушена, cards пуст, а issues объясняет почему. */
export function parseCards(json: string): ParseResult {
  const fail = (code: string, message: string): ParseResult => ({
    cards: [],
    issues: [{ severity: "error", code, message }],
  });

  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch (error) {
    return fail("invalid-json", `файл не читается как JSON: ${(error as Error).message}`);
  }
  if (!Array.isArray(data)) return fail("invalid-format", "файл должен содержать список карточек");

  const issues = data.flatMap((card: unknown, index): Issue[] => {
    const position = `карточка ${index + 1}`;
    if (!isObject(card)) {
      return [
        { severity: "error", code: "invalid-format", message: `${position}: должна быть объектом` },
      ];
    }
    return cardProblems(card).map(({ message, choice }) => ({
      severity: "error",
      code: "invalid-format",
      message: `${position}: ${message}`,
      ...(isText(card.id) && { cardId: card.id }),
      ...(choice !== undefined && { choice }),
    }));
  });
  return { cards: issues.length > 0 ? [] : (data as Card[]), issues };
}

/** Разбирает cards.config.json. Неверные настройки — это исключение, а не проблема карточек. */
export function parseConfig(json: string): Config {
  const data: unknown = JSON.parse(json);
  if (!isObject(data) || !Array.isArray(data.resources) || !data.resources.every(isText)) {
    throw new Error('нужен список ресурсов: { "resources": ["money"] }');
  }
  return { resources: data.resources };
}
