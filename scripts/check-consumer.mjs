import { execFileSync, spawn } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { staticStories } from "../tests/static-stories.mjs";

const tmp = mkdtempSync(join(tmpdir(), "usoro-install-"));
const root = process.cwd();
const standalone = mkdtempSync(join(tmpdir(), "usoro-quality-"));
const workspace = join(standalone, "quality-kit");
const run = (cwd, cmd, ...args) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit" });
const npm = (cwd, ...args) => run(cwd, "npm", ...args);
const read = (file) => readFileSync(join(workspace, file), "utf8");
const json = (file) => JSON.parse(read(file));
const install = ["install", "--no-audit", "--no-fund", "--prefer-offline"];
let server, browser;
try {
  const dist = resolve("artifacts/packages");
  const bundle = JSON.parse(readFileSync(join(dist, "inventory.json"), "utf8"));
  writeFileSync(
    join(tmp, "package.json"),
    '{"name":"consumer","private":true}',
  );
  npm(tmp, ...install, ...bundle.map((r) => join(dist, r.filename)));
  run(
    tmp,
    process.execPath,
    "--input-type=module",
    "-e",
    `
    import {Button} from "@gideonjr/ui/button";
    import {resolve} from "@gideonjr/contracts/component";
    import assert from "node:assert/strict";
    assert.ok(Button && resolve);
  `,
  );
  run(
    standalone,
    join(tmp, "node_modules/.bin/create-usoro"),
    "quality-kit",
    "--layers",
    "quality",
  );
  npm(workspace, ...install);
  npm(workspace, "run", "verify");
  // Keep the generated workspace outside the installed packages' lookup paths.
  const isolated = mkdtempSync(join(tmpdir(), "usoro-isolated-"));
  try {
    run(isolated, join(tmp, "node_modules/.bin/create-usoro"), "fresh");
    const app = join(isolated, "fresh");
    const source = join(app, "packages/ui/src/theme.css");
    const before = readFileSync(source, "utf8");
    assert.match(before, /--color-action:/);
    const color = "#16844b";
    writeFileSync(
      source,
      before.replace(
        /--color-action:\s*#[\da-f]+;/i,
        "--color-action: " + color + ";",
      ),
    );
    npm(app, ...install);
    npm(app, "run", "verify");
    const expected = "rgb(22, 132, 75)";
    assert.ok(
      readFileSync(join(app, "figma/code.js"), "utf8").includes(
        '"action":"' + color + '"',
      ),
    );
    server = spawn(process.execPath, ["scripts/serve-docs.mjs"], {
      cwd: app,
      env: { ...process.env, PORT: "0" },
    });
    const lines = createInterface({ input: server.stdout });
    const url = (await lines[Symbol.asyncIterator]().next()).value;
    assert.ok(url);
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
    });
    const page = await browser.newPage();
    await page.goto(url);
    const records = await (await fetch(url + "/agent.json")).json();
    assert.equal(
      await page.locator("section").count(),
      Object.keys(records).length,
    );
    assert.equal(
      await page
        .locator("nav a")
        .first()
        .evaluate((el) => getComputedStyle(el).color),
      expected,
    );
    process.chdir(app);
    const visit = await staticStories(page);
    await visit("components-button--primary");
    const action = page.getByRole("button", { name: "Save changes" });
    assert.equal(
      await action.evaluate((el) => getComputedStyle(el).backgroundColor),
      expected,
    );
    await action.focus();
    await page.keyboard.press("Enter");
    console.log(
      "Verified isolated starter, shared color, generated Figma palette and both readers.",
    );
  } finally {
    process.chdir(root);
    if (server) server.kill();
    if (browser) await browser.close();
    rmSync(isolated, { recursive: true, force: true });
  }
  assert.ok(existsSync(join(workspace, ".github/workflows/quality.yml")));
  assert.ok(json("usoro.json").layers.includes("quality"));
} finally {
  rmSync(standalone, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
}
