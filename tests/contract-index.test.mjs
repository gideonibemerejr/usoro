import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { buildIndex } from "../packages/contracts/src/generate.mjs";
import {
  starter,
  checkbox,
  textField,
  defaultButton,
} from "../examples/catalog.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));

test("manifest, schema and bundle match the reviewed starter contracts", () => {
  const outputs = buildIndex("contracts");
  for (const [name, data] of Object.entries(outputs)) {
    assert.deepEqual(read(join("contracts", name)), data, "Run pnpm contracts");
  }
  const manifest = outputs["manifest.json"];
  const bundle = outputs["contracts.json"];
  assert.deepEqual(
    manifest.components.map((c) => c.id),
    Object.keys(bundle),
  );
  for (const item of manifest.components) {
    assert.deepEqual(read(join("contracts", item.path)), bundle[item.id]);
  }
  for (const record of [starter, checkbox, textField]) {
    assert.deepEqual(bundle[record.id], record);
  }
});

test("discovery includes new records and rejects conflicting ids or unsupported mappings", (t) => {
  const root = mkdtempSync(join(tmpdir(), "usoro-index-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, "components");
  mkdirSync(dir);
  const write = (record) =>
    writeFileSync(join(dir, "action.json"), JSON.stringify(record));
  assert.throws(() => buildIndex(root), /No component contracts/);
  write(starter);
  assert.throws(() => buildIndex(root), /matching the filename/);
  write({ ...starter, id: "action", props: {} });
  assert.throws(() => buildIndex(root), /review/);
  write({ ...starter, id: "action" });
  assert.deepEqual(Object.keys(buildIndex(root)["contracts.json"]), ["action"]);
});

test("an adopter's optional mapping metadata survives regeneration", (t) => {
  const root = mkdtempSync(join(tmpdir(), "usoro-extensions-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, "components");
  mkdirSync(dir);
  const record = structuredClone(starter);
  record.schemaVersion = "1.1.0";
  record.mappings.Variant.review = { system: "existing", revision: 3 };
  writeFileSync(join(dir, "button.json"), JSON.stringify(record));
  const output = buildIndex(root)["contracts.json"];
  assert.deepEqual(output.button, record);
  writeFileSync(join(dir, "button.json"), JSON.stringify(defaultButton));
  const index = buildIndex(root);
  const [item] = index["manifest.json"].components;
  assert.equal(item.importKind, "default");
  assert.deepEqual(
    item.requiredCapabilities,
    defaultButton.requiredCapabilities,
  );
  assert.deepEqual(index["contracts.json"].button, defaultButton);
});
