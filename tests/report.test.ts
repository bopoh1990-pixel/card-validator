import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { run } from "../src/cli.js";
import { formatJson, formatText } from "../src/report.js";
import type { Issue } from "../src/types.js";

const error: Issue = {
  severity: "error",
  code: "missing-next",
  message: "Первая",
  cardId: "a",
  choice: 0,
};
const warning: Issue = {
  severity: "warning",
  code: "empty-choice",
  message: "Вторая",
  cardId: "b",
};

describe("formatText", () => {
  test("строка на проблему и итог", () => {
    expect(formatText([warning, error, warning])).toBe(
      [
        "предупреждение [empty-choice]: Вторая",
        "ошибка [missing-next]: Первая",
        "предупреждение [empty-choice]: Вторая",
        "Ошибок: 1, предупреждений: 2",
      ].join("\n"),
    );
  });

  test("без проблем", () => {
    expect(formatText([])).toBe("Проблем не найдено");
  });
});

test("formatJson отдаёт количества и проблемы без изменений", () => {
  expect(JSON.parse(formatJson([error, warning]))).toEqual({
    errors: 1,
    warnings: 1,
    issues: [error, warning],
  });
  expect(JSON.parse(formatJson([]))).toEqual({ errors: 0, warnings: 0, issues: [] });
});

describe("отчёт в командной строке", () => {
  let dir: string;
  let good: string;
  let bad: string;
  let output: string[];
  const runCli = (...args: string[]) => run(args, (text) => output.push(text));

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "cards-"));
    output = [];
    good = join(dir, "good.json");
    bad = join(dir, "bad.json");
    writeFileSync(join(dir, "cards.config.json"), '{"resources":["money"]}');
    writeFileSync(good, "[]");
    writeFileSync(bad, '[{"id":"a"}]');
  });
  afterEach(() => rmSync(dir, { recursive: true }));

  test("по умолчанию текст", () => {
    expect(runCli(good)).toBe(0);
    expect(output).toEqual(["Проблем не найдено"]);
    output = [];
    expect(runCli(bad)).toBe(1);
    expect(output).toHaveLength(1);
    expect(output[0]).toMatch(/^ошибка \[invalid-format\]: .*карточка 1/);
    expect(output[0]).toMatch(/Ошибок: 2, предупреждений: 0$/);
  });

  test("--json до и после файла", () => {
    expect(runCli("--json", bad)).toBe(1);
    expect(runCli(bad, "--json")).toBe(1);
    expect(output).toHaveLength(2);
    expect(output[0]).toBe(output[1]);
    expect(JSON.parse(output[0] ?? "")).toMatchObject({ errors: 2, warnings: 0 });
  });

  test("неверные аргументы — код 2", () => {
    expect(runCli("--json")).toBe(2);
    expect(runCli(good, "--xml")).toBe(2);
    expect(runCli(good, bad)).toBe(2);
  });
});
