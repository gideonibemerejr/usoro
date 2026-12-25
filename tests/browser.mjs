import { interactions } from "./interactions.mjs";
import { mkdirSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { scaffold } from "../scripts/create-usoro.mjs";
import { adopt } from "../scripts/adopt.mjs";
import { populate } from "../scripts/handoff.mjs";
import { render } from "../scripts/serve-docs.mjs";
import {
  custom,
  defaultButton,
  existing,
  starter,
  textField,
} from "../examples/catalog.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  headless: true,
});
let page;
try {
  page = await browser.newPage({ viewport: { width: 390, height: 640 } });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await interactions(page);
  const local = await browser.newPage({
    viewport: { width: 390, height: 790 },
  });
  local.setDefaultTimeout(4500);
  local.on("pageerror", (error) => errors.push(error.message));
  await local.route("**/*", (route) => route.abort());
  const html = readFileSync("figma/handoff.html", "utf8");
  await local.setContent(
    populate(html, { custom, existing, starter, textField, defaultButton }),
  );
  const selection = local.locator("#component");
  const design = local.locator("#property");
  const choice = local.locator("#value");
  const code = local.locator("#code");
  const decision = local.locator("#result");
  assert.match(await code.innerText(), /appearance="brand"/);
  assert.deepEqual(await design.locator("option").allTextContents(), [
    "Variant",
    "Hover",
    "Focus",
    "Other",
  ]);
  await choice.selectOption("Secondary");
  assert.match(await code.innerText(), /appearance="quiet"/);
  await choice.selectOption({ label: "Other" });
  assert.equal(await decision.innerText(), "Review required");
  await design.selectOption("Focus");
  assert.equal(await decision.innerText(), "Design only");
  await selection.selectOption({ index: 1 });
  assert.equal(await decision.innerText(), "Review required");
  assert.ok(
    (await code.innerText()).includes(existing.reviewChoices[0].reason),
  );
  await selection.selectOption({ index: 2 });
  assert.match(await code.innerText(), /variant="primary"/);
  await design.selectOption("Label");
  assert.equal(await decision.innerText(), "Text binding");
  await selection.selectOption({ index: 3 });
  await choice.selectOption("Invalid");
  assert.equal(await decision.innerText(), "Review required");
  assert.ok(
    (await code.innerText()).includes(textField.reviewChoices[0].reason),
  );
  await selection.selectOption({ index: 4 });
  const defaultImport = 'import Button from "@/ui/action"';
  assert.ok((await code.innerText()).startsWith(defaultImport + "\n"));
  assert.match(await code.innerText(), /variant="default"/);
  await choice.selectOption("Success");
  assert.equal(await decision.innerText(), "Review required");
  assert.ok(
    await local.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  for (const record of [custom, existing]) {
    await local.setContent(render("Team", [record]));
    const row = local.getByRole("row").filter({ hasText: "Variant = Primary" });
    const expected =
      record === custom
        ? 'appearance="brand"'
        : existing.reviewChoices[0].reason;
    assert.ok((await row.innerText()).includes(expected));
    assert.ok(
      await local.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await local.close();
  console.log("Passed existing-system docs and offline translation checks.");
  const temp = mkdtempSync(join(tmpdir(), "editor-"));
  const workspace = scaffold("editor", ["docs"], temp);
  adopt(defaultButton, join(workspace, "example"));
  const processDocs = spawn(
    process.execPath,
    ["scripts/serve-docs.mjs", "--edit", "--record", "example/agent.json"],
    { cwd: workspace, env: { ...process.env, PORT: "0" } },
  );
  try {
    const lines = createInterface({ input: processDocs.stdout });
    let url;
    for await (const line of lines) {
      if (line.startsWith("Private editor ")) {
        url = line.slice("Private editor ".length);
        break;
      }
    }
    assert.ok(url);
    const editor = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    editor.setDefaultTimeout(5000);
    editor.on("pageerror", (error) => errors.push(error.message));
    await editor.addInitScript({
      path: fileURLToPath(import.meta.resolve("axe-core/axe.min.js")),
    });
    await editor.goto(url);
    const purpose = editor.getByLabel("When to use it");
    const preview = editor.getByRole("button", { name: "Preview" });
    const release = editor.getByRole("button", { name: "Publish locally" });
    const api = new URL("/agent.json", url);
    const live = async () => (await (await fetch(api)).json()).button;
    await purpose.fill("Private draft");
    assert.equal(await editor.locator("#source").innerText(), defaultImport);
    await preview.click();
    await editor.getByText("Private preview", { exact: true }).waitFor();
    assert.equal((await live()).guidance, defaultButton.guidance);
    assert.ok(!editor.url().includes("#"));
    assert.ok(
      await editor.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const violations = await editor.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map(({ id }) => id),
    );
    assert.deepEqual(violations, []);
    await purpose.fill("Save the profile");
    assert.ok(await release.isDisabled());
    const links = editor.getByLabel(/Related links/);
    await links.fill("invalid");
    await preview.click();
    await editor.getByText(/Use HTTPS links/).waitFor();
    assert.ok(await release.isDisabled());
    await links.fill("");
    for (const revision of [1, 2, 3]) {
      if (revision === 2) await purpose.fill("Updated guidance");
      if (revision === 3)
        await editor
          .getByLabel("Start from")
          .selectOption({ label: "Revision 1" });
      await preview.click();
      await release.click();
      await editor
        .getByText("Published revision " + revision + ".", { exact: false })
        .waitFor();
    }
    const saved = await live();
    assert.equal(saved.guidance, "Save the profile");
    assert.equal(saved.editorial.revision, 3);
    assert.deepEqual(saved.props, defaultButton.props);
    assert.equal(saved.importKind, "default");
    await editor.goto(new URL("/", url).href);
    await editor.getByText("Save the profile", { exact: true }).waitFor();
    await editor.getByText(defaultImport, { exact: true }).waitFor();
    await editor.getByText('variant="default"', { exact: true }).waitFor();
    await editor.close();
    console.log(
      "Passed scaffolded editor preview, isolation, publication, rollback and mobile axe checks.",
    );
  } finally {
    processDocs.kill();
    rmSync(temp, { recursive: true, force: true });
  }
  assert.deepEqual(errors, []);
} catch (error) {
  mkdirSync("artifacts/failures", { recursive: true });
  await page
    ?.screenshot({ path: "artifacts/failures/last-page.png", timeout: 3000 })
    .catch(() => {});
  throw error;
} finally {
  await browser.close();
}
