import { test, expect } from "@playwright/test";
test("interrupt planning for tutoring, resume, and distinguish time from a schedule edit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const input = page.getByLabel("Message Byte");
  const send = async (message: string, expected: string) => {
    await input.fill(message);
    await input.press("Enter");
    await expect(page.locator(".speech")).toContainText(expected);
  };
  await send("I want to learn Python", "Python");
  await send("what is recursion?", "base case");
  await send("yes", "countdown");
  await send("zero", "Exactly");
  await send("continue", "written");
  await send("baguhan", "build first");
  await send("skip", "minutes");
  await send("15 minutes, 3 days a week", "organized");
  await page.getByText("Review my plan →").click();
  await page.getByText("Save my plan").click();
  await page.getByText("Ask Byte").click();
  await send("I solved it in 45 minutes", "Nice work");
  await expect(page.locator(".reviewPlan")).toHaveCount(0);
  await send("my plan", "15 minutes");
  await send("What is the weather today?", "coding and study");
  await send("What should I practice today?", "15-minute");
  await send("change to 45 minutes", "drafted");
  await expect(page.locator(".reviewPlan")).toBeVisible();
});
