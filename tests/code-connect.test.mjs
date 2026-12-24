import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";
import { resolve } from "@gideonjr/contracts/component";

// Execute the starter templates against local choices. No Figma file or API token.
async function render(record, choices) {
  const calls = [];
  const take = (name) => {
    calls.push(name);
    assert.ok(
      Object.hasOwn(choices, name),
      "Unexpected Figma property " + name,
    );
    return choices[name];
  };
  const figma = {
    properties: {
      enum(name, options) {
        const value = take(name);
        const expected = Object.keys(record.mappings[name].values);
        if (record.id === "text-field" && name === "State")
          expected.push("Invalid");
        assert.deepEqual(
          Object.keys(options).sort(),
          expected.sort(),
          record.id + "." + name,
        );
        return options[value];
      },
      boolean: (name) => take(name) === "True",
      string: take,
    },
    code: (parts, ...values) => String.raw({ raw: parts }, ...values),
  };
  // Scope the replacement to this test worker and one import at a time.
  const key = Symbol.for("usoro.test.figma");
  globalThis[key] = figma;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier !== "figma") return next(specifier, context);
      return {
        shortCircuit: true,
        url:
          "data:text/javascript,export default globalThis[Symbol.for('usoro.test.figma')]#" +
          encodeURIComponent(JSON.stringify(choices)),
      };
    },
  });
  try {
    const url = new URL("../figma/" + record.id + ".figma.ts", import.meta.url);
    url.searchParams.set("choices", JSON.stringify(choices));
    const { default: snippet } = await import(url.href);
    assert.equal(snippet.id, record.exportName);
    assert.deepEqual(snippet.imports, [
      "import { " + record.exportName + ' } from "' + record.importPath + '"',
    ]);
    assert.deepEqual(calls.sort(), Object.keys(choices).sort());
    return snippet.example;
  } finally {
    hooks.deregister();
    delete globalThis[key];
  }
}

const records = JSON.parse(readFileSync("contracts/contracts.json", "utf8"));
const label = 'Save "changes"';
const text = JSON.stringify(label);
function binding(record, name, value) {
  const result = resolve(record, name, value);
  assert.equal(result.status, "mapped");
  const literal = record.booleanProps?.includes(result.prop)
    ? "{" + result.value + "}"
    : JSON.stringify(result.value);
  return result.prop + "=" + literal;
}
test("Button Code Connect output matches every starter CVA choice", async () => {
  const r = records.button;
  for (const Variant of Object.keys(r.mappings.Variant.values)) {
    for (const Size of Object.keys(r.mappings.Size.values)) {
      const snippet = await render(r, { Variant, Size, Label: label });
      assert.equal(
        snippet,
        "<Button " +
          binding(r, "Variant", Variant) +
          " " +
          binding(r, "Size", Size) +
          ">{" +
          text +
          "}</Button>",
      );
    }
  }
});
test("Checkbox boolean mappings preserve the controlled state binding", async () => {
  const r = records.checkbox;
  for (const Selected of ["True", "False"])
    for (const Disabled of ["True", "False"]) {
      const snippet = await render(r, { Selected, Disabled, Label: label });
      assert.equal(
        snippet,
        "<Checkbox " +
          binding(r, "Selected", Selected) +
          " onChange={setSelected} " +
          binding(r, "Disabled", Disabled) +
          ">{" +
          text +
          "}</Checkbox>",
      );
    }
});
test("TextField handles invalid state as a request for runtime validation", async () => {
  const r = records["text-field"];
  for (const State of ["Default", "Disabled", "Invalid"]) {
    const result = resolve(r, "State", State);
    const snippet = await render(r, { State, Label: label });
    let suffix = "";
    if (State === "Invalid") {
      assert.equal(result.status, "review");
      suffix = " error={validationMessage}";
    } else {
      assert.equal(result.status, "mapped");
      assert.equal(result.prop, "isDisabled");
      assert.equal(result.value, State === "Disabled" ? "true" : "false");
      if (result.value === "true") suffix = " isDisabled";
    }
    assert.equal(snippet, "<TextField label={" + text + "}" + suffix + " />");
  }
});
