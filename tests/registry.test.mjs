import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registry } from "../scripts/registry.mjs";

test("checked-in registry matches component source and dependencies", () => {
  const outputs = registry();
  for (const [path, item] of outputs) {
    const actual = JSON.parse(
      readFileSync(new URL("../" + path, import.meta.url)),
    );
    assert.deepEqual(actual, item, path + " is stale. Run pnpm registry");
    for (const dep of item.registryDependencies ?? []) {
      assert.ok(outputs.has(dep.replace("@usoro/", "r/") + ".json"));
    }
  }
});

test("contracts install without UI dependencies or component files", () => {
  const entry = registry().get("r/contracts.json");
  assert.deepEqual(entry.registryDependencies, []);
  assert.deepEqual(
    entry.dependencies.map((pkg) => pkg.split("@")[0]),
    ["zod"],
  );
  assert.deepEqual(
    entry.files.map((file) => file.target),
    [
      "@lib/usoro/component.ts",
      "@lib/usoro/button.example.json",
      "@lib/usoro/generate.mjs",
      "@lib/usoro/contracts.md",
    ],
  );
});
