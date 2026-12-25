import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import vm from "node:vm";
import { bind, bindButton } from "../scripts/rebind.mjs";

test("a complete local audit can bind six sets without publishing or overwriting", async (t) => {
  const temp = mkdtempSync(join(tmpdir(), "copy-test-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const out = join(temp, "bindings");
  const code = readFileSync("figma/code.js", "utf8");
  const sets = JSON.parse(code.match(/^const expectedSets = (.*);$/m)[1]).map(
    ({ name, axes, text }, i) => {
      const properties = text.map((s) => s + "#1:1");
      const variants = Object.entries(axes).reduce(
        (rows, [key, values]) =>
          rows.flatMap((row) =>
            values.map((value) => ({ ...row, [key]: value })),
          ),
        [{}],
      );
      return {
        name,
        id: "99:" + (i + 1),
        componentPropertyDefinitions: Object.fromEntries(
          properties.map((k) => [k, { type: "TEXT" }]),
        ),
        children: variants.map((variantProperties) => ({
          type: "COMPONENT",
          variantProperties,
          findAllWithCriteria: () =>
            properties.map((characters) => ({
              componentPropertyReferences: { characters },
            })),
        })),
      };
    },
  );
  const audit = async () => {
    let result;
    const figma = {
      command: "audit",
      currentPage: { findAllWithCriteria: () => sets },
      showUI: (html) => {
        result = JSON.parse(
          html.match(/<textarea[^>]*>([^<]*)<\/textarea>/)[1],
        );
      },
    };
    await vm.runInNewContext(code, { figma });
    return result;
  };
  const copy = "TestOnlyDuplicate12345";
  const report = await audit();
  assert.equal(Object.keys(report.nodes).length, 6);
  assert.deepEqual(report.missing, []);
  assert.throws(() => bind("r0Fc00yjWn1SyW7GqEpjfT", report, out), /duplicate/);
  assert.throws(
    () =>
      bind(
        copy,
        { ...report, nodes: { ...report.nodes, Select: report.nodes.Dialog } },
        out,
      ),
    /duplicate/,
  );
  sets.find((s) => s.name === "TextField").children.pop();
  const bad = await audit();
  assert.ok(bad.missing.some((s) => s.includes("Invalid")));
  assert.throws(() => bind(copy, bad, out), /audit/);
  bind(copy, report, out);
  assert.throws(() => bind(copy, report, out), /EEXIST/);
  const docs = parse(temp, out);
  assert.equal(docs.length, 6);
  assert.ok(docs.every((d) => d.figmaNode.includes(copy)));
});

function parse(temp, out) {
  const parsed = join(temp, "parsed.json");
  execFileSync(
    resolve("node_modules/.bin/figma"),
    [
      "connect",
      "parse",
      "--dir",
      out,
      "--skip-update-check",
      "--exit-on-unreadable-files",
      "-o",
      parsed,
    ],
    { timeout: 45000 },
  );
  return JSON.parse(readFileSync(parsed, "utf8"));
}
test("existing Figma Button can keep its own names and file without adopting the other sets", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "existing-button-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const out = join(temp, "bindings");
  const input = JSON.parse(
    readFileSync("figma/existing-button.example.json", "utf8"),
  );
  const create = (map) => bindButton("TestOnlyExistingFile01", map, out);
  assert.throws(() => create({ ...input, sourceVersion: "2.0.0" }), /version/);
  assert.throws(
    () =>
      create({ ...input, variant: { ...input.variant, secondary: "Brand" } }),
    /ambiguous/,
  );
  create(input);
  const docs = parse(temp, out);
  assert.equal(docs.length, 1);
  assert.ok(docs[0].figmaNode.includes("12-35"));
  const source = readFileSync(join(out, "button.figma.ts"), "utf8");
  for (const name of [
    "Emphasis",
    "Brand",
    "Quiet",
    "Scale",
    "Caption",
    "@gideonjr/ui/button",
  ])
    assert.ok(source.includes(name));
});
