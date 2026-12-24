import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "@gideonjr/ui/button";
import { starter, existing, custom } from "../examples/catalog.mjs";
import { resolve, reference, component } from "@gideonjr/contracts/component";
const render = (props) =>
  renderToStaticMarkup(createElement(Button, props, "Save"));
test("native-only catalog reports a gap for visual emphasis", () =>
  assert.equal(resolve(existing, "Variant", "Primary").status, "review"));
test("preserve an existing root import, API and token", () => {
  const { agent, markdown } = reference(custom);
  assert.match(markdown, /@example\/controls/);
  assert.deepEqual(agent.tokens, ["--brand"]);
  assert.deepEqual(resolve(custom, "Variant", "Primary"), {
    status: "mapped",
    prop: "appearance",
    value: "brand",
  });
});
test("do not invent a focus prop", () =>
  assert.equal(resolve(starter, "Focus", "Visible").status, "design-only"));
test("reject stale mappings", () =>
  assert.throws(() => reference({ ...starter, props: {} }), /review/));
test("preserve optional additions and reject incompatible input", () => {
  assert.equal(
    component.parse({ ...starter, schemaVersion: "1.1.0", extra: 42 }).extra,
    42,
  );
  assert.throws(() => component.parse({ ...starter, schemaVersion: "2.0.0" }));
  assert.throws(() =>
    component.parse({ ...starter, requiredCapabilities: ["unknown"] }),
  );
});
test("compiled client entry and CSS contain expected directives and tokens", () => {
  assert.match(
    readFileSync(new URL(import.meta.resolve("@gideonjr/ui/button")), "utf8"),
    /^["']use client["']/,
  );
  const css = readFileSync(
    new URL(import.meta.resolve("@gideonjr/ui/theme.css")),
    "utf8",
  );
  for (const token of starter.tokens) assert.ok(css.includes(token));
});
test("render defaults, form submission and disabled state independently", () => {
  assert.match(render({}), /type="button"/);
  assert.match(render({}), /gj:bg-action/);
  assert.match(
    render({ variant: "secondary", type: "submit" }),
    /type="submit"/,
  );
  assert.match(render({ variant: "secondary" }), /gj:bg-surface/);
  assert.match(render({ isDisabled: true }), /disabled/);
});
test("no global barrel", async () =>
  await assert.rejects(import("@gideonjr/ui"), {
    code: "ERR_PACKAGE_PATH_NOT_EXPORTED",
  }));
