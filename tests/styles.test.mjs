import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, buttonVariants } from "@gideonjr/ui/button";
import { Checkbox } from "@gideonjr/ui/checkbox";
import { TextField } from "@gideonjr/ui/text-field";
const render = (c, p) => renderToStaticMarkup(createElement(c, p));
test("Button merges prefixed utilities, preserves external classes and exposes its recipe", () => {
  const html = render(Button, {
    children: "Go",
    className: "app-cta gj:px-3 gj:rounded-sm",
  });
  assert.match(html, /app-cta gj:px-3 gj:rounded-sm/);
  assert.doesNotMatch(html, /gj:px-4|gj:rounded-lg/);
  assert.match(html, /data-slot="button"/);
  assert.match(html, /data-variant="primary"/);
  assert.match(buttonVariants({ size: "sm" }), /gj:min-h-9/);
});
test("Checkbox resolves className from live React Aria state", () => {
  const html = render(Checkbox, {
    children: "Show",
    defaultSelected: true,
    className: ({ isSelected }) => (isSelected ? "gj:text-muted" : "other"),
  });
  assert.match(html, /gj:text-muted/);
  assert.doesNotMatch(html, /gj:text-ink/);
  for (const s of ["checkbox", "checkbox-indicator", "checkbox-label"])
    assert.ok(html.includes('data-slot="' + s + '"'));
});
test("TextField styles retain accessible label and description hooks", () => {
  const html = render(TextField, {
    label: "Name",
    description: "Profile",
    className: "gj:gap-3",
  });
  assert.doesNotMatch(html, /gj:gap-1.5/);
  for (const s of [
    "text-field",
    "text-field-input",
    "text-field-label",
    "text-field-description",
  ])
    assert.ok(html.includes('data-slot="' + s + '"'));
});
