import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  headless: true,
});
const root = resolve("apps/docs/out");
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 950 },
      deviceScaleFactor: 0.65,
    });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", async (r) => {
      const url = new URL(r.request().url());
      if (url.hostname !== "localhost") return r.abort();
      let file = resolve(root, "." + decodeURIComponent(url.pathname));
      if (!file.startsWith(root + "/") && file !== root) return r.abort();
      if (file === root) file += "/index.html";
      else if (existsSync(file + ".html")) file += ".html";
      try {
        await r.fulfill({ path: file });
      } catch {
        await r.fulfill({ status: 404, body: "" });
      }
    });
    async function visit(path) {
      await page.goto("http://localhost" + path, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        path + " overflow " + width,
      );
      if (process.env.SNAP)
        await page.screenshot({
          path: "/tmp/site" + width + path.replaceAll("/", "-") + ".png",
        });
    }
    await visit("/");
    await page.getByRole("combobox",{name:"Library"}).selectOption("1");
    await page
      .getByText(/appearance="brand"/)
      .last()
      .waitFor();
    assert.match(
      await page.locator(".lab pre").first().innerText(),
      /appearance="brand"/,
    );
    await page.getByRole("combobox",{name:"Library"}).selectOption("2");
    await page.getByText(/Review required/).waitFor();
    if (width === 390) {
      await page.getByLabel("Open navigation").click();
      await page.getByLabel("Close navigation").click();
    } else {
      await page.keyboard.press("Control+k");
      await page.getByPlaceholder("Find something...").fill("Checkbox");
      await page.getByRole("option").first().waitFor();
      await page.keyboard.press("Escape");
    }
    await visit("/docs/button");
    await page.getByLabel("Variant").selectOption("Secondary");
    await page.getByLabel("Small").check();
    assert.match(
      await page.locator(".lab pre").first().innerText(),
      /secondary.*sm/,
    );
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.getByText("Pressed", { exact: true }).waitFor();
    await visit("/docs/text-field");
    await page.getByRole("textbox").fill("G");
    await page
      .locator(".live")
      .getByText("Enter at least two characters.")
      .waitFor();
    await visit("/docs/checkbox");
    await page
      .getByRole("checkbox", { name: /Show my name/ })
      .check({ force: true })
      .catch(async () =>
        page
          .getByText("Show my name on my profile", { exact: true })
          .first()
          .click(),
      );
    assert.ok(
      await page.getByRole("checkbox", { name: /Show my name/ }).isChecked(),
    );
    await visit("/docs/profile");
    await page.getByRole("textbox").fill("Gideon Powers");
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.getByRole("button", { name: "Try again" }).click();
    await page.getByText("Changes saved.").waitFor();
    for (const p of ["adapt", "setup", "contracts"]) await visit("/docs/" + p);
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
