import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { staticStories } from "./static-stories.mjs";
import assert from "node:assert/strict";

const dir = resolve(process.env.VISUAL_OUTPUT || "artifacts/visual");
mkdirSync(dir, { recursive: true });
if (process.env.STORY_ROOT) process.chdir(process.env.STORY_ROOT);
const stories = Object.values(
  JSON.parse(readFileSync("storybook-static/index.json", "utf8")).entries,
).filter((s) => s.type === "story");
assert.ok(stories.length);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
const hashes = {};
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const visit = await staticStories(page);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    for (const { id } of stories) {
      assert.match(id, /^[a-z0-9_-]+$/i);
      await visit(id);
      await page.locator("#storybook-root > :visible").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const key = id + "-" + width;
      const png = await page.screenshot({
        animations: "disabled",
        fullPage: true,
        path: join(dir, key + ".png"),
      });
      hashes[key] = createHash("sha256").update(png).digest("hex");
      if (!process.env.STORY_ROOT && width === 390) {
        await page.addScriptTag({
          path: fileURLToPath(import.meta.resolve("axe-core/axe.min.js")),
        });
        const issues = await page.evaluate(async () =>
          (
            await window.axe.run(document.getElementById("storybook-root"), {
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
              },
            })
          ).violations.map((x) => x.id),
        );
        assert.deepEqual(issues, [], id);
      }
    }
  }
} finally {
  await browser.close();
}
writeFileSync(join(dir, "hashes.json"), JSON.stringify(hashes, null, 2));
console.log("Captured " + Object.keys(hashes).length + " story images.");
if (process.env.VISUAL_BASE) {
  const base = JSON.parse(readFileSync(process.env.VISUAL_BASE, "utf8"));
  const changed = [
    ...new Set([...Object.keys(base), ...Object.keys(hashes)]),
  ].filter((k) => base[k] !== hashes[k]);
  const summary =
    "## Visual comparison\n\n" +
    changed.length +
    " images changed. Review the before and after artifacts.\n\n" +
    changed.map((k) => "- " + k).join("\n") +
    "\n";
  writeFileSync(join(dir, "comparison.md"), summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    writeFileSync(process.env.GITHUB_STEP_SUMMARY, summary, { flag: "a" });
  console.log(summary);
  if (process.env.VISUAL_STRICT === "true") assert.equal(changed.length, 0);
}
