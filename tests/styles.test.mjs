import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, buttonVariants } from "@usoro/ui/button";
import { Checkbox } from "@usoro/ui/checkbox";
import { TextField } from "@usoro/ui/text-field";
const render = (c, p) => renderToStaticMarkup(createElement(c, p));
test("Button merges prefixed utilities, preserves external classes and exposes its recipe", () => {
  const html = render(Button, {
    children: "Go",
    className: "app-cta usoro:px-3 usoro:rounded-sm",
  });
  assert.match(html, /app-cta usoro:px-3 usoro:rounded-sm/);
  assert.doesNotMatch(html, /usoro:px-4|usoro:rounded-lg/);
  assert.match(html, /data-slot="button"/);
  assert.match(html, /data-variant="primary"/);
  assert.match(buttonVariants({ size: "sm" }), /usoro:min-h-9/);
});
test("Checkbox resolves className from live React Aria state", () => {
  const html = render(Checkbox, {
    children: "Show",
    defaultSelected: true,
    className: ({ isSelected }) => (isSelected ? "usoro:text-muted" : "other"),
  });
  assert.match(html, /usoro:text-muted/);
  assert.doesNotMatch(html, /usoro:text-ink/);
  for (const s of ["checkbox", "checkbox-indicator", "checkbox-label"])
    assert.ok(html.includes('data-slot="' + s + '"'));
});
test("TextField styles retain accessible label and description hooks", () => {
  const html = render(TextField, {
    label: "Name",
    description: "Profile",
    className: "usoro:gap-3",
  });
  assert.doesNotMatch(html, /usoro:gap-1.5/);
  for (const s of [
    "text-field",
    "text-field-input",
    "text-field-label",
    "text-field-description",
  ])
    assert.ok(html.includes('data-slot="' + s + '"'));
});
