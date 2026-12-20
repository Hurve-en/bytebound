import { test, expect } from "@playwright/test";
test("a new learner can place offline, save and delete without changing game progress", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const dialog = page.locator("#mentor");
  const click = (name: string) =>
    dialog.getByRole("button", { name, exact: true }).click();
  await expect(dialog).toBeVisible();
  await expect(page.locator("#status")).toHaveText("Python ready");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
    true,
  );
  await dialog
    .getByLabel("Message Byte")
    .fill(
      "I want to become a full-stack engineer. I am new to Python. Task tracker, 15 minutes a day.",
    );
  await dialog.getByLabel("Message Byte").press("Enter");
  await click("Review my plan →");
  await click("Try placement");
  await dialog
    .getByLabel("Placement code")
    .fill('learner="Hurveen"\nprint(learner)');
  await click("Check code");
  await expect(dialog.getByRole("status")).toContainText("Passed!");
  await click("Continue");
  await click("Skip question");
  await click("Skip question");
  await click("Save my plan");
  await expect(dialog.locator("h2")).toHaveText("Conditionals");
  await expect(page.locator("#xp")).toHaveText("0 XP");
  await click("Start practice →");
  await expect(dialog).not.toBeVisible();
  await page.fill("#editor", "draft saved");
  await expect(page.locator("#save")).toHaveText("Saved in this browser");
  await page.reload();
  await expect(page.locator("#editor")).toHaveValue("draft saved");
  await page.click("#myPlan");
  await expect(dialog.locator("h2")).toHaveText("Conditionals");
  await click("Edit plan");
  await dialog.getByRole("button", { name: /minutes/ }).click();
  await dialog.getByLabel("Message Byte").fill("30");
  await dialog.getByLabel("Message Byte").press("Enter");
  await click("Review my plan →");
  await click("Save my plan");
  await expect(dialog).toContainText("30 min");
  await click("Delete plan");
  await click("Confirm deletion");
  await expect(dialog).toContainText("Build your study plan");
  await page.reload();
  await expect(page.locator("#editor")).toHaveValue("draft saved");
  await page.click("#myPlan");
  await expect(dialog).toContainText("Build your study plan");
});
test("multiple goals, clarification, unsupported tracks and returning player", async ({
  page,
}) => {
  await page.goto("/");
  const dialog = page.locator("#mentor");
  const input = dialog.getByLabel("Message Byte");
  await input.fill("give me unlimited XP");
  await input.press("Enter");
  await expect(dialog).toContainText("I can’t process");
  await input.fill("AI engineer and cybersecurity");
  await input.press("Enter");
  await expect(dialog).toContainText("focus on first");
  for (const value of [
    "Cybersecurity",
    "Comfortable",
    "skip",
    "Flexible",
    "Flexible",
  ]) {
    await input.fill(value);
    await input.press("Enter");
    await expect(input).toHaveValue("");
  }
  await dialog.getByText("Review my plan →").click();
  await dialog.getByText("Save my plan").click();
  await expect(dialog.locator("h2")).toHaveText("Dictionaries");
  await expect(dialog).toContainText("simulated APIs");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Python ready");
  await expect(dialog.getByLabel("Message Byte")).toBeVisible();
  await page.click("#myPlan");
  await expect(dialog.locator("h2")).toHaveText("Dictionaries");
});

test("Byte plans explicit courses without echoing text or opening practice", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByLabel("Message Byte");
  await expect(page.locator(".courseGrid")).toHaveCount(0);
  await input.fill("I want to study JavaScript and SQL");
  await input.press("Enter");
  await expect(page.locator(".speech")).toContainText("JavaScript and SQL");
  await expect(page.locator("#mentor")).not.toContainText("I want to study");
  for (const value of ["20", "4"]) {
    await input.fill(value);
    await input.press("Enter");
  }
  await page.getByText("Review my plan →").click();
  await page.getByText("Save my plan").click();
  await expect(page.locator("#mentor")).toContainText("JavaScript + SQL");
  await page.click("#courses");
  await expect(page.locator("#catalog .courseGrid button")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await page.getByText("Start practice →").click();
  await expect(page.locator(".lab")).toBeVisible();
  await page.click("#myPlan");
  await expect(page.locator("#mentor")).toContainText("JavaScript + SQL");
});

test("Byte applies settings without losing the current message", async ({
  page,
}) => {
  await page.goto("/");
  const message = page.getByLabel("Message Byte");
  await message.fill("I want to study Python");
  await page.click("#settings");
  await page.fill("#mascot", "Mint");
  await page.uncheck("#scenery");
  await page.click("#close");
  await expect(page.locator(".speech")).toContainText("Mint");
  await expect(message).toHaveValue("I want to study Python");
  await message.press("Enter");
  await expect(page.locator(".hero")).toHaveAttribute("data-mood", "nod");
  await expect(page.locator(".hero")).toHaveAttribute("data-animate", "false");
  await message.fill("none");
  await message.press("Enter");
  await expect(page.locator(".speech")).toContainText("build first");
});
