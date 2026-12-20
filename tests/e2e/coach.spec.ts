import { test, expect } from "@playwright/test";
test("Keep chatting before and after save, skip paced speech, review edits before replacing a plan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const input = page.getByLabel("Message Byte");
  const speech = page.locator(".speech");
  const send = async (text: string, phrase: string) => {
    await input.fill(text);
    await input.press("Enter");
    await expect(speech).toContainText(phrase);
  };
  await send("SQL, 15 minutes, 3 days a week", "organized");
  await expect(page.locator(".hero")).toHaveAttribute("data-speaking", "true");
  await page.getByLabel("Show full reply").click();
  await expect(page.locator(".hero")).toHaveAttribute("data-speaking", "false");
  await send("What’s next?", "SQL");
  await page.getByText("Review my plan →").click();
  await page.getByText("Save my plan").click();
  await expect(page.locator(".studyMap")).toContainText("15 min");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByText("Ask Byte").click();
  await send("What is a loop?", "repeats");
  await send("yes", "three names");
  await send("2", "again");
  await send("3", "Exactly");
  await send("Change to 30 minutes", "drafted");
  await page.click("#myPlan");
  await expect(page.locator(".studyMap")).toContainText("15 min");
  await page.click("#byteHome");
  await send("What is my schedule?", "15 minutes");
  await send("30 minutes", "drafted");
  await page.getByText("Review my plan →").click();
  await page.getByText("Save my plan").click();
  await expect(page.locator(".studyMap")).toContainText("30 min");
  await page.reload();
  await send("My plan", "30 minutes");
});

test("a stale tab keeps the draft and reports a failed plan save", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const input = page.getByLabel("Message Byte");
  await input.fill("SQL, 15 minutes, 3 days a week");
  await input.press("Enter");
  await page.getByText("Review my plan →").click();
  const other = await context.newPage();
  await other.goto("/");
  await other.click("#courses");
  await other.locator("#catalog button").filter({ hasText: "Python" }).first().click();
  await other.fill("#editor", "newer draft");
  await expect(other.locator("#save")).toContainText("Saved in this browser");
  await page.getByText("Save my plan").click();
  await expect(page.locator("#mentor [role=alert]")).toContainText("weren’t saved");
  await expect(page.getByText("Save my plan")).toBeVisible();
  await page.click("#myPlan");
  await expect(page.locator("#mentor h2")).toHaveText("Build your study plan");
});
