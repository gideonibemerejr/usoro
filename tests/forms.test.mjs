import test from "node:test";
import assert from "node:assert/strict";
import { checkbox, textField } from "../examples/catalog.mjs";
import { reference, resolve } from "@gideonjr/contracts/component";
import { readFileSync } from "node:fs";
test("both form subpaths retain client boundaries", () => {
  for (const c of [checkbox, textField])
    assert.match(
      readFileSync(new URL(import.meta.resolve(c.importPath)), "utf8"),
      /^["']use client["']/,
    );
});
test("checkbox reference preserves boolean values", () =>
  assert.match(reference(checkbox).markdown, /isSelected=\{false\}/));
test("invalid field needs the actual error message", () =>
  assert.equal(resolve(textField, "State", "Invalid").status, "review"));
