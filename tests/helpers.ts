import type { Card, Choice, Config, Issue } from "../src/types.js";
import { validate } from "../src/validate.js";

export const config: Config = { resources: ["money", "trust"] };

/** Карточка для теста: указываем только важное, остальное заполняется само. */
export function card(
  id: string,
  choices: Partial<Choice>[] = [{}],
  extra: Partial<Card> = {},
): Card {
  return {
    id,
    text: "Текст карточки",
    choices: choices.map((choice) => ({ text: "Текст", ...choice })),
    ...extra,
  };
}

export function validateCards(...cards: Card[]): Issue[] {
  return validate(JSON.stringify(cards), config);
}
