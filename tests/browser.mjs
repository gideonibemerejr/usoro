import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 640 } });
  page.setDefaultTimeout(4500);
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "localhost") return route.abort();
    const f = "storybook-static" + url.pathname;
    try {
      await route.fulfill({ path: f });
    } catch {
      await route.fulfill({ status: 404, body: "" });
    }
  });
  page.on("pageerror", (e) => console.error(e.message));
  const visit = async (id) => {
    await page.goto(
      "http://localhost" + "/iframe.html?viewMode=story&id=" + id,
    );
  };
  await visit("patterns-profile--save-and-retry");
  const input = page.getByRole("textbox", { name: "Display name" }),
    check = page.getByRole("checkbox"),
    submit = page.getByRole("button", { name: "Save changes" });
  assert.equal(
    await submit.evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(126, 55, 190)",
  );
  await input.fill("G");
  await submit.click();
  await page.getByText("Enter at least two characters.").waitFor();
  await input.fill("Gideon Powers");
  await input.press("Tab");
  await page.keyboard.press("Space");
  assert.ok(await check.isChecked());
  await submit.click();
  await page.getByText("Couldn’t save. Your edit is still here.").waitFor();
  assert.equal(await input.inputValue(), "Gideon Powers");
  assert.ok(await check.isChecked());
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByText("Changes saved.").waitFor();
  await page.getByRole("button", { name: "Cancel" }).click();
  assert.equal(await input.inputValue(), "Gideon Jr.");
  assert.ok(!(await check.isChecked()));
  for (const [slug, role] of [
    ["checkbox", "checkbox"],
    ["textfield", "textbox"],
    ["button", "button"],
  ]) {
    await visit("components-" + slug + "--disabled");
    await page.getByRole(role).waitFor({ state: "attached" });
    assert.ok(await page.getByRole(role).isDisabled());
  }
  await visit("components-button--custom-classes");
  const custom = page.locator('[data-slot="button"]');
  assert.equal(
    await custom.evaluate((el) => getComputedStyle(el).paddingLeft),
    "12px",
  );
  await visit("components-checkbox--state-classes");
  const root = page.locator('[data-slot="checkbox"]');
  assert.match(await root.getAttribute("class"), /gj:text-muted/);
  await root.click();
  await page.waitForSelector('[data-slot="checkbox"][data-selected]');
  assert.match(await root.getAttribute("class"), /gj:font-semibold/);
  assert.doesNotMatch(await root.getAttribute("class"), /gj:text-muted/);
  console.log(
    "Passed validation, Tab/Space, edit preservation, mobile width, retry, reset and disabled controls.",
  );
} finally {
  await browser.close();
}
