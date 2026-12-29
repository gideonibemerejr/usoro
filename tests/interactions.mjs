import assert from "node:assert/strict";
import { palette } from "../scripts/theme.mjs";
import { staticStories } from "./static-stories.mjs";
import { chromium } from "playwright-core";

export async function interactions(page) {
  const visit = await staticStories(page);
  await visit("patterns-profile--save-and-retry");
  const input = page.getByRole("textbox", { name: "Display name" }),
    check = page.getByRole("checkbox"),
    submit = page.getByRole("button", { name: "Save changes" });
  assert.equal(
    await submit.evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(" +
      palette()
        .action.slice(1)
        .match(/../g)
        .map((pair) => Number.parseInt(pair, 16))
        .join(", ") +
      ")",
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
  const customButton = page.locator('[data-slot="button"]');
  assert.equal(
    await customButton.evaluate((el) => getComputedStyle(el).paddingLeft),
    "12px",
  );
  await visit("components-checkbox--state-classes");
  const root = page.locator('[data-slot="checkbox"]');
  assert.match(await root.getAttribute("class"), /usoro:text-muted/);
  await root.click();
  await page.waitForSelector('[data-slot="checkbox"][data-selected]');
  assert.match(await root.getAttribute("class"), /usoro:font-semibold/);
  assert.doesNotMatch(await root.getAttribute("class"), /usoro:text-muted/);
  console.log(
    "Passed validation, Tab/Space, edit preservation, mobile width, retry, reset and disabled controls.",
  );
  await visit("components-dialog--transaction-review");
  const review = page.getByRole("button", { name: "Review transaction" });
  const dialog = page.getByRole("dialog", { name: "Transaction TX-1042" });
  const note = dialog.getByRole("textbox", { name: "Review note" });
  const closed = async () => {
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction(
      () => document.activeElement?.textContent === "Review transaction",
    );
  };
  await review.press("Enter");
  await note.fill("Discard this");
  for (const key of ["Tab", "Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    assert.ok(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
      key + " escaped the modal",
    );
  }
  await page.mouse.click(4, 4);
  // React Aria restores focus on the next frame after a backdrop click.
  await page.waitForFunction(() =>
    document.querySelector('[role="dialog"]')?.contains(document.activeElement),
  );
  assert.ok(await dialog.isVisible());
  await page.keyboard.press("Escape");
  await closed();
  await review.click();
  assert.equal(await note.inputValue(), "Check the invoice number.");
  await note.fill("Invoice 193 confirmed");
  await dialog.getByRole("button", { name: "Save note" }).click();
  await dialog.getByRole("alert").waitFor();
  assert.equal(await note.inputValue(), "Invoice 193 confirmed");
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
  await dialog.getByRole("button", { name: "Try again" }).click();
  await closed();
  await page.getByText("Note saved.").waitFor();
  await review.click();
  assert.equal(await note.inputValue(), "Invoice 193 confirmed");
  await note.fill("Unsaved changes");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await closed();
  await page.getByText("Invoice 193 confirmed").waitFor();
  await visit("components-dialog--read-only");
  await page.getByRole("button", { name: "View transaction" }).click();
  await dialog.getByText("View only").waitFor();
  assert.equal(await note.count(), 0);
  assert.equal(
    await dialog.getByRole("button", { name: "Save note" }).count(),
    0,
  );
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  await visit("components-dialog--basic");
  await page.getByRole("button", { name: "View details" }).click();
  const basic = page.getByRole("dialog", { name: "Payment details" });
  await basic.waitFor();
  await page.mouse.click(4, 4);
  await basic.waitFor({ state: "hidden" });
  console.log(
    "Passed Dialog keyboard containment, focus restoration, dismissal, draft recovery, retry and view-only behavior.",
  );

  const status = page.getByRole("button", { name: /statuses Status/ });
  const account = page.getByRole("combobox", { name: "Account" });
  const payroll = page.getByRole("option", { name: "Payroll" });
  await visit("components-select--status");
  await status.press("Space");
  await page.getByRole("option", { name: "Locked", disabled: true }).waitFor();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  const flagged = page.getByRole("button", { name: "Flagged Status" });
  await flagged.click();
  await page.getByRole("listbox").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("listbox").waitFor({ state: "hidden" });
  assert.ok(await flagged.evaluate((el) => el === document.activeElement));
  await visit("components-select--disabled");
  assert.ok(await status.isDisabled());
  await visit("components-combobox--disabled");
  assert.ok(await account.isDisabled());
  await visit("components-combobox--local");
  await account.fill("zzz");
  await page.getByText("No matches").waitFor();
  await account.fill("pa");
  await payroll.waitFor();
  assert.equal(await page.getByRole("option").count(), 1);
  await account.press("ArrowDown");
  // Wait for the input to point to the highlighted option before committing.
  await page.waitForFunction(
    (id) =>
      document.activeElement?.getAttribute("aria-activedescendant") === id,
    await payroll.getAttribute("id"),
  );
  await account.press("Enter");
  await page.getByRole("listbox").waitFor({ state: "hidden" });
  await page.waitForFunction(
    (input) => input.value === "Payroll",
    await account.elementHandle(),
  );
  assert.equal(await account.inputValue(), "Payroll");

  await visit("components-combobox--async-search");
  await page.getByRole("status").filter({ hasText: "3 accounts" }).waitFor();
  await account.fill("o");
  await page
    .locator('[role="status"]')
    .filter({ hasText: "Searching" })
    .waitFor();
  await account.fill("pa");
  await payroll.waitFor();
  await page.waitForTimeout(800);
  assert.deepEqual(await page.getByRole("option").allTextContents(), [
    "Payroll",
  ]);
  await payroll.click();
  await page.getByText("Selected ID: pay").waitFor();
  await visit("components-combobox--failed-search");
  await page.getByRole("button", { name: "Retry search" }).click();
  await page.getByText("3 accounts").waitFor();

  await visit("components-dialog--transaction-review");
  await status.click();
  await page.getByRole("option", { name: "Flagged" }).click();
  await account.fill("pa");
  await payroll.waitFor();
  assert.equal(await page.locator("li:visible article").count(), 1);
  await payroll.click();
  await page.getByText("No matching transactions").waitFor();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await status.waitFor();
  assert.equal(await account.inputValue(), "");
  assert.equal(await page.getByRole("article").count(), 2);
  console.log(
    "Passed Select, Combobox, stale search, retry and queue filters.",
  );
}
if (import.meta.main) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 640 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(6000);
    await interactions(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
