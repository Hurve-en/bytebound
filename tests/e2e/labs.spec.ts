import { test, expect } from "@playwright/test";
import { courses, languages } from "../../src/labs/content";
test("Courses routes to both labs, runs alternate solutions offline and restores a draft", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const home = page.locator("#mentor");
  const message = home.getByLabel("Message Byte");
  await expect(message).toBeVisible();
  await expect(page.locator("#root > main")).toBeHidden();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(message).toBeVisible();
  await context.setOffline(true);
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice JavaScript" }).click();
  const code = home.locator("textarea"),
    result = home.getByRole("status");
  const run = async (value: string) => {
    await code.fill(value);
    await home.getByRole("button", { name: "Run & check" }).click();
  };
  await run("function double(n){return 8}");
  await expect(result).toContainText("Expected");
  await run("function double(amount){return amount + amount}");
  await expect(result).toContainText("All checks passed");

  await page.click("#courses");
  await page.getByRole("button", { name: "Practice SQL" }).click();
  await run("SELECT title FROM tasks ORDER BY id DESC");
  await expect(result).toContainText("Expected");
  await run("SELECT t.title FROM tasks AS t ORDER BY t.id ASC");
  await expect(result).toContainText("All checks passed");
  await home.getByText("Next →").click();
  await code.fill("SELECT title FROM tasks WHERE");
  await expect(page.locator("#save")).toContainText("Saved");
  await page.reload();
  await expect(message).toBeVisible();
  await page.click("#courses");
  await expect(page.locator("#catalog")).toContainText("1 / 180");
  await page.getByRole("button", { name: "Practice SQL" }).click();
  await expect(code).toHaveValue("SELECT title FROM tasks WHERE");
});
for (const name of languages) {
  test(
    name +
      " checks the original bank and a representative problem from every new topic",
    async ({ page }) => {
      await page.goto("/");
      const home = page.locator("#mentor");
      await page.click("#courses");
      await page.getByRole("button", { name: "Practice " + name }).click();
      for (const [i, q] of courses[name].entries()) {
        const original = i < 10 || i >= courses[name].length - 20;
        if (!original && i % 10 !== 0) continue;
        if (i % 10 === 0)
          await home.getByLabel("Choose a topic").selectOption(q.topic!);
        await home
          .locator(".labSteps button")
          .nth(i % 10)
          .click();
        for (const [answer, correct] of [
          [
            name === "SQL"
              ? "SELECT 'incorrect'"
              : (q.moduleSource ? "export " : "") +
                "const " +
                q.id.slice(3) +
                (q.asynchronous ? "=async ()=>false" : "=()=>false"),
            false,
          ],
          [q.answer, true],
        ] as const) {
          await home.locator("textarea").fill(answer);
          await home.getByRole("button", { name: "Run & check" }).click();
          await expect(home.getByRole("status"), q.id).toContainText(
            correct ? "All checks passed" : /Expected|Call fetch|another table/,
          );
        }
      }
    },
  );
}
