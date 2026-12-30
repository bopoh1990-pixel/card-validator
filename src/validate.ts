import { parseCards } from "./parse.js";
import { rules } from "./rules/index.js";
import type { Config, Issue } from "./types.js";

/** Проверяет содержимое файла. Правила работают, только если структура карточек верна. */
export function validate(json: string, config: Config): Issue[] {
  const { cards, issues } = parseCards(json);
  if (issues.length > 0) return issues;
  return rules.flatMap((rule) => rule(cards, config));
}
