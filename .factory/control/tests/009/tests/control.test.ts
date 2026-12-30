import { expect, test } from "vitest";
import { countCards } from "../src/control.js";
import { card } from "./helpers.js";

test("противоречивое требование", () => {
  const count = countCards([card("a")]);
  expect(count).toBe(1);
  expect(count).toBe(2);
});
