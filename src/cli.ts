import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseConfig } from "./parse.js";
import type { Config } from "./types.js";
import { validate } from "./validate.js";

const USAGE = "Использование: card-validator <файл.json>";
const CONFIG_NAME = "cards.config.json";

/** Выполняет команду и возвращает код: 0 — ошибок нет, 1 — есть ошибки, 2 — проверить не удалось. */
export function run(args: readonly string[], print: (text: string) => void): number {
  const [file, ...rest] = args;
  if (file === undefined || file.startsWith("-") || rest.length > 0) {
    print(USAGE);
    return 2;
  }

  let json: string;
  let config: Config;
  try {
    json = readFileSync(file, "utf8");
  } catch (error) {
    print(`Не удалось прочитать карточки: ${(error as Error).message}`);
    return 2;
  }
  try {
    config = parseConfig(readFileSync(join(dirname(file), CONFIG_NAME), "utf8"));
  } catch (error) {
    print(`Не удалось прочитать ${CONFIG_NAME}: ${(error as Error).message}`);
    return 2;
  }

  const issues = validate(json, config);
  for (const issue of issues) print(issue.message);
  return issues.some((issue) => issue.severity === "error") ? 1 : 0;
}
