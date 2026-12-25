import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import { populate } from "../scripts/handoff.mjs";
import { scaffold } from "../scripts/create-usoro.mjs";
import { render } from "../scripts/serve-docs.mjs";

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), "create-usoro-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
const read = (dir, path) => JSON.parse(readFileSync(join(dir, path), "utf8"));

test("all layer combinations preserve independence and workspace identity", (t) => {
  const root = temp(t);
  for (let mask = 1; mask < 32; mask++) {
    const layers = ["ui", "contracts", "figma", "docs", "quality"].filter(
      (_, i) => mask & (1 << i),
    );
    const name = "studio-" + mask;
    const dir = scaffold(name, layers, root);
    const pkg = read(dir, "package.json");
    const bindings = read(dir, "usoro.json").figmaBindings;
    assert.equal(bindings.includes("dialog"), false);
    assert.equal(
      existsSync(join(dir, "contracts/components/dialog.json")),
      layers.includes("contracts"),
    );
    assert.equal(pkg.name, name);
    assert.deepEqual(read(dir, "usoro.json").layers, layers);
    for (const [layer, path, script] of [
      ["quality", "AGENTS.md", "verify"],
      ["quality", ".github/workflows/quality.yml", "verify"],
      ["quality", "tests/workspace.test.mjs", "verify"],
      ["quality", "eslint.config.mjs", "lint"],
      ["quality", "scripts/review-plan.mjs", "review:plan"],
      ["ui", "packages/ui/src/select/select.tsx", "storybook"],
      ["ui", "packages/ui/src/combobox/combobox.tsx", "storybook"],
      ["ui", "packages/ui/src/lib/options.tsx", "storybook"],
      ["ui", "packages/ui/src/dialog/dialog.tsx", "storybook"],
      ["ui", "packages/ui/src/button/button.tsx", "storybook"],
      ["contracts", "packages/contracts/src/component.ts", "contracts"],
      ["figma", "figma/button.figma.ts", "figma:parse"],
      ["docs", "scripts/serve-docs.mjs", "docs"],
      ["docs", "scripts/editor-api.mjs", "docs:edit"],
      ["docs", "scripts/editor.html", "docs:edit"],
      ["docs", "scripts/editor.mjs", "docs:edit"],
      ["docs", "scripts/guidance.mjs", "docs:edit"],
      ["docs", "docs/editorial.md", "docs:edit"],
    ]) {
      assert.equal(existsSync(join(dir, path)), layers.includes(layer));
      assert.equal(Boolean(pkg.scripts[script]), layers.includes(layer));
    }
    assert.equal(
      existsSync(join(dir, "figma/handoff.html")),
      layers.includes("figma"),
    );
    const adopt = layers.includes("contracts") && layers.includes("docs");
    assert.equal(
      existsSync(join(dir, "scripts/handoff.mjs")),
      adopt || (layers.includes("figma") && layers.includes("contracts")),
    );
    assert.equal(existsSync(join(dir, "scripts/adopt.mjs")), adopt);
    assert.equal(Boolean(pkg.scripts.adopt), adopt);
    assert.equal(
      existsSync(join(dir, "scripts/local-handoff.html")),
      adopt && !layers.includes("figma"),
    );
    assert.equal(Boolean(pkg.devDependencies.react), layers.includes("ui"));
    assert.equal(
      Boolean(pkg.devDependencies["@figma/code-connect"]),
      layers.includes("figma"),
    );
    assert.equal(Boolean(pkg.dependencies?.zod), layers.includes("contracts"));
    if (layers.includes("docs")) {
      const html = render(name, read(dir, "contracts/contracts.json"));
      for (const label of [
        "Button",
        "TextField",
        "Checkbox",
        "Dialog",
        "Select",
        "Combobox",
      ])
        assert.ok(html.includes(label));
    }
  }
});

test("protect existing files and reject invalid names and flags", (t) => {
  const dir = temp(t);
  const created = scaffold("existing", undefined, dir);
  writeFileSync(join(created, "README.md"), "user edit");
  assert.throws(() => scaffold("existing", undefined, dir), /already exists/);
  assert.equal(readFileSync(join(created, "README.md"), "utf8"), "user edit");
  if (process.platform !== "win32") {
    symlinkSync(created, join(dir, "linked"));
    assert.throws(() => scaffold("linked", undefined, dir), /already exists/);
  }
  for (const name of ["..", "a/b", "-bad", "", undefined])
    assert.throws(() => scaffold(name, undefined, dir));
  for (const layers of [[], ["ui", "ui"], ["cms"]])
    assert.throws(() => scaffold("invalid", layers, dir));
});

test("a failed copy leaves no partial workspace and permits retry", (t) => {
  const root = temp(t);
  assert.throws(
    () =>
      scaffold("retry", ["ui"], root, (path) => {
        if (path === "packages/ui/tsconfig.json")
          throw new Error("interrupted");
        return readFileSync(path, "utf8");
      }),
    /interrupted/,
  );
  assert.deepEqual(readdirSync(root), []);
  scaffold("retry", ["ui"], root);
});

test("escape team-supplied guidance and names in the docs", () => {
  const record = readFileSync("contracts/components/button.json", "utf8");
  const html = render("<script>", [
    { ...JSON.parse(record), guidance: "<img onerror=alert(1)>" },
  ]);
  assert.ok(!html.includes("<script>") && html.includes("&lt;img"));
});

test("offline handoff matches the catalog and escapes script terminators", () => {
  const html = readFileSync("figma/handoff.html", "utf8");
  const records = read(".", "contracts/contracts.json");
  assert.equal(populate(html, records), html, "Run node scripts/handoff.mjs");
  const hostile = "</script><script>alert(1)</script>";
  assert.ok(
    !populate(html, {
      button: { ...records.button, guidance: hostile },
    }).includes(hostile),
  );
});
