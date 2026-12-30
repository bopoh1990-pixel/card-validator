import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { run } from "../src/cli.js";

let dir: string;
let output: string[];

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "cards-"));
  output = [];
});
afterEach(() => rmSync(dir, { recursive: true }));

function save(name: string, data: unknown): string {
  const path = join(dir, name);
  writeFileSync(path, JSON.stringify(data));
  return path;
}

const runCli = (...args: string[]) => run(args, (text) => output.push(text));
const good = [{ id: "a", text: "Т", start: true, choices: [{ text: "Т", effects: { money: 1 } }] }];

test("0, если ошибок нет", () => {
  save("cards.config.json", { resources: ["money"] });
  expect(runCli(save("cards.json", good))).toBe(0);
});

test("1, если есть ошибки", () => {
  save("cards.config.json", { resources: ["money"] });
  expect(runCli(save("cards.json", [{ id: "a" }]))).toBe(1);
  expect(output.join("\n")).toContain("карточка 1");
});

test("2, если проверить не удалось", () => {
  expect(runCli()).toBe(2);
  expect(runCli("--unknown")).toBe(2);
  expect(runCli(join(dir, "missing.json"))).toBe(2);
  expect(runCli(save("cards.json", good))).toBe(2);
  expect(output.at(-1)).toContain("cards.config.json");
});
