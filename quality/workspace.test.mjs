import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const inventory = read("usoro.json");
const has = (layer) => inventory.layers.includes(layer);

test("workspace inventory and installed checks agree", () => {
  assert.equal(read("package.json").name, inventory.name);
  assert.ok(existsSync("AGENTS.md"));
  for (const id of inventory.figmaBindings)
    assert.ok(existsSync("figma/" + id + ".figma.ts"));
  if (has("ui")) {
    const ui = read("packages/ui/package.json");
    for (const [path, entry] of Object.entries(ui.exports)) {
      assert.ok(existsSync("packages/ui/" + (entry.import || entry)), path);
      if (entry.types) assert.ok(existsSync("packages/ui/" + entry.types));
    }
    for (const id of inventory.components) assert.ok(ui.exports["./" + id]);
  }
});
if (has("contracts"))
  test("checked-in references match reviewed records", async () => {
    const { buildIndex } =
      await import("../packages/contracts/src/generate.mjs");
    for (const [name, data] of Object.entries(buildIndex("contracts")))
      assert.deepEqual(read("contracts/" + name), data);
  });
if (has("docs"))
  test("each public import appears in the component guide", async () => {
    const { render } = await import("../scripts/serve-docs.mjs");
    const records = read("contracts/contracts.json");
    const html = render(inventory.name, records);
    for (const record of Object.values(records))
      assert.ok(html.includes('id="' + record.id + '"'));
  });
