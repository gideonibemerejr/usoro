import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { staticStories } from "./static-stories.mjs";

const { entries } = JSON.parse(
  readFileSync("storybook-static/index.json", "utf8"),
);
const stories = Object.values(entries).filter(
  (entry) => entry.type === "story",
);
const contracts = JSON.parse(readFileSync("contracts/contracts.json", "utf8"));
for (const { exportName } of Object.values(contracts)) {
  assert.ok(
    stories.some((entry) => entry.title === "Components/" + exportName),
    "Missing stories for " + exportName,
  );
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  const visit = await staticStories(page);
  const failures = [];
  let current;
  page.on("pageerror", (e) => failures.push([current, e.message]));
  for (const { id } of stories) {
    current = id;
    await visit(id);
    await page
      .locator("#storybook-root > :visible")
      .first()
      .waitFor()
      .catch((error) => {
        throw new Error("Story did not render: " + id, { cause: error });
      });
    await page.addScriptTag({
      path: fileURLToPath(import.meta.resolve("axe-core/axe.min.js")),
    });
    // Scan rendered components, excluding Storybook's outer document and chrome.
    const issues = await page.evaluate(async () => {
      const results = await window.axe.run(
        document.getElementById("storybook-root"),
        {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        },
      );
      return results.violations.map(({ id, nodes }) => [
        id,
        nodes.map((n) => [n.target, n.failureSummary]),
      ]);
    });
    if (issues.length) failures.push([id, issues]);
  }
  assert.deepEqual(failures, []);
  console.log(
    "axe passed on " + stories.length + " initial story renders at 390px.",
  );
} finally {
  await browser.close();
}
