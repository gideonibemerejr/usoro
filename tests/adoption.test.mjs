import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolve, reference } from "@gideonjr/contracts/component";
import { custom, existing, starter, textField } from "../examples/catalog.mjs";
import { adopt } from "../scripts/adopt.mjs";
import { choicesFor } from "../scripts/choices.mjs";

const catalog = JSON.parse(readFileSync("contracts/contracts.json", "utf8"));

test("every displayed choice agrees with the public resolver", () => {
  for (const record of [...Object.values(catalog), custom, existing]) {
    const { agent, markdown } = reference(record);
    for (const row of choicesFor(agent)) {
      const result = resolve(agent, row.property, row.value ?? "Visible");
      if (result.status === "mapped") {
        const expected = agent.booleanProps?.includes(result.prop)
          ? "{" + result.value + "}"
          : JSON.stringify(result.value);
        assert.equal(row.status, "Mapped");
        assert.equal(row.detail, result.prop + "=" + expected);
        assert.ok(
          markdown.includes(
            row.property + " = " + row.value + " → " + row.detail,
          ),
        );
      } else if (result.status === "review") {
        assert.equal(row.status, "Review required");
        assert.equal(row.detail, result.reason);
        assert.ok(markdown.includes(result.reason));
      } else if (result.status === "text-binding") {
        assert.equal(row.status, "Text binding");
        assert.ok(row.detail.includes(result.prop));
        assert.ok(markdown.includes("text in " + result.prop));
      } else assert.equal(row.status, "Design only");
    }
  }
  assert.equal(resolve(custom, "Label", "Save").status, "review");
  assert.equal(resolve(starter, "Label", "Save").prop, "children");
  assert.equal(resolve(textField, "State", "Invalid").status, "review");
});

test("contradictory choices and unsafe boolean literals cannot reach the reference", () => {
  const choice = { property: "Variant", value: "Primary", reason: "Ask" };
  assert.throws(
    () => reference({ ...custom, reviewChoices: [choice] }),
    /Conflicting/,
  );
  assert.throws(
    () => reference({ ...existing, reviewChoices: [choice, choice] }),
    /Conflicting/,
  );
  assert.throws(
    () => reference({ ...custom, textBindings: { Variant: "title" } }),
    /Conflicting/,
  );
  assert.throws(
    () => reference({ ...custom, booleanProps: ["appearance"] }),
    /review/,
  );
});

test("single-record adoption preserves the team's API and refuses overwrites", (t) => {
  const root = mkdtempSync(join(tmpdir(), "adopt-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const output = join(root, "preview");
  assert.throws(() => adopt({ ...custom, schemaVersion: "2.0.0" }, output));
  assert.ok(!existsSync(output));
  adopt(custom, output);
  assert.throws(() => adopt(existing, output), /EEXIST/);
  const read = (name) => readFileSync(join(output, name), "utf8");
  const record = JSON.parse(read("agent.json"));
  assert.deepEqual(record, custom);
  assert.equal(read("reference.md"), reference(custom).markdown + "\n");
  const html = read("index.html");
  assert.match(html, /Variant = Primary/);
  assert.match(html, /appearance=&quot;brand&quot;/);
  for (const file of [
    "index.html",
    "handoff.html",
    "reference.md",
    "agent.json",
  ]) {
    assert.ok(read(file).includes(custom.importPath));
    assert.ok(read(file).includes(custom.sourceVersion));
    assert.ok(!read(file).includes("@gideonjr/ui"));
  }
});

test("native-only Button explains the missing variant without inferring a submit prop", (t) => {
  const root = mkdtempSync(join(tmpdir(), "native-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const output = join(root, "native");
  adopt(existing, output);
  for (const name of [
    "index.html",
    "reference.md",
    "handoff.html",
    "agent.json",
  ]) {
    const body = readFileSync(join(output, name), "utf8");
    assert.ok(body.includes(existing.reviewChoices[0].reason));
    assert.ok(!body.includes("type=" + '"submit"'));
    assert.ok(!body.includes("appearance="));
  }
});

test("team text and mapping reasons stay data in both HTML views", (t) => {
  const root = mkdtempSync(join(tmpdir(), "escaped-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const output = join(root, "out");
  const reason = "</script><img src=x>";
  adopt(
    { ...existing, reviewChoices: [{ ...existing.reviewChoices[0], reason }] },
    output,
  );
  for (const name of ["index.html", "handoff.html"]) {
    const html = readFileSync(join(output, name), "utf8");
    assert.ok(!html.includes(reason));
    assert.ok(html.includes("img src=x"));
  }
});
