import { test, expect } from "@playwright/test";
import { pilots } from "../../src/labs/pilots";

for (const track of ["Python", "API Engineering"] as const) {
  test(
    track + " challenges run offline at every difficulty",
    async ({ page, context }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto("/");
      await page.waitForSelector("#mentor textarea");
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await context.setOffline(true);
      await page.click("#courses");
      await expect(
        page
          .locator("#catalog")
          .getByRole("button", { name: "Challenges", exact: true }),
      ).toHaveCount(0);
      await page.getByRole("button", { name: "Practice " + track }).click();
      await expect(page.locator("#total")).toHaveText(
        "0 / " + (track === "Python" ? 210 : 170) + " complete",
      );
      await page.fill("#editor", "initial_draft = 5");
      const levels = page.locator("#practiceLevels");
      const lab = page.locator(".lab");
      const check = lab.getByRole("button", { name: "Run & check" });
      for (const lesson of pilots[track]) {
        await levels
          .getByRole("button", { name: lesson.difficulty, exact: true })
          .click();
        await expect(page.locator("#topic")).toHaveValue(lesson.difficulty);
        await expect(page.locator("#steps button")).toHaveCount(10);
        await expect(lab.locator("h2")).toHaveText(lesson.title);
        await expect(lab.locator(".solution")).toHaveCount(0);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        await lab.locator("textarea").fill(lesson.answer);
        await check.click();
        await expect(lab.getByRole("status")).toContainText(
          "All checks passed.",
        );
      }
      await expect(page.locator("#xp")).toHaveText("625 XP");
      await page.locator("#steps button").nth(9).click();
      await lab.locator("textarea").fill("challenge_draft = 7");
      await levels.getByText("Resume topic").click();
      await expect(page.locator("#editor")).toHaveValue("initial_draft = 5");
      await expect(page.locator("#total")).toHaveText(
        "5 / " + (track === "Python" ? 210 : 170) + " complete",
      );
      await page.selectOption("#topic", "Nightmare");
      await expect(lab.locator("textarea")).toHaveValue("challenge_draft = 7");
      await page.selectOption("#topic", track === "Python" ? "0" : "16");
      await expect(page.locator("#editor")).toHaveValue("initial_draft = 5");
    },
  );
}

test("answer use survives hiding and reload, replays award no XP", async ({
  page,
}) => {
  await page.goto("/");
  const open = async () => {
    await page.click("#courses");
    await page.getByRole("button", { name: "Practice JavaScript" }).click();
  };
  await page.setViewportSize({ width: 360, height: 800 });
  await open();
  const menu = page.getByLabel("Choose a problem");
  const topic = page.locator(".lab").getByLabel("Choose a topic");
  await topic.selectOption("State machines and graphs");
  await menu.selectOption("199");
  await expect(page.locator(".labMeta")).toContainText("Nightmare");
  await topic.selectOption("JavaScript warm-up");
  await menu.selectOption("0");
  const lab = page.locator(".lab");
  await lab.getByText("Show answer").click();
  await lab.getByText("Hide answer").click();
  await lab.locator("textarea").fill("function double(v){return v*2}");
  await expect(page.locator("#save")).toHaveText("Saved in this browser");
  await page.reload();
  await open();
  await expect(lab.locator(".labMeta")).toContainText("Guided · +10 XP");
  await lab.getByText("Run & check").click();
  await expect(lab.getByRole("status")).toContainText("+10 XP");
  await lab.getByText("Run & check").click();
  await expect(lab.getByRole("status")).toContainText("Replay · 0 XP");
  await expect(page.locator("#xp")).toHaveText("15 XP");
  await page.click("#walletButton");
  await expect(page.locator("#walletBalance")).toHaveText("15");
});

test("a stale challenge tab cannot claim unsaved XP", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice JavaScript" }).click();
  await page.locator(".lab textarea").fill("const double = x=>x+x");
  await expect(page.locator("#save")).toHaveText("Saved in this browser");
  const other = await context.newPage();
  await other.goto("/");
  await other.click("#courses");
  await other.getByRole("button", { name: "Practice SQL" }).click();
  await other.locator(".lab textarea").fill("SELECT title FROM tasks");
  await expect(other.locator("#save")).toHaveText("Saved in this browser");
  await page.locator(".lab").getByText("Run & check").click();
  await expect(page.locator(".lab [role=status]")).toContainText(
    "No XP awarded",
  );
  await expect(page.locator("#xp")).toHaveText("0 XP");
  await expect(page.locator(".labMeta")).toContainText("First clear");
  await page.click("#walletButton");
  await expect(page.locator("#walletBalance")).toHaveText("0");
  await expect(page.locator(".walletReceipt")).toHaveCount(0);
});

test("switching courses restores each challenge draft until resuming its regular topic", async ({
  page,
}) => {
  await page.goto("/");
  const open = async (name: string) => {
    await page.click("#courses");
    await page.getByRole("button", { name: "Practice " + name }).click();
  };
  const tracks = ["Python", "API Engineering", "JavaScript", "SQL"];
  const editor = page.locator(".lab textarea");
  for (const track of tracks) {
    await open(track);
    if (track === "Python" || track === "API Engineering") {
      await page
        .locator("#practiceLevels")
        .getByText("Hard", { exact: true })
        .click();
      await page.locator("#steps button").nth(7).click();
    } else {
      await page.locator(".labSteps button").nth(7).click();
    }
    await editor.fill(track + " draft");
    await expect(page.locator("#save")).toHaveText("Saved in this browser");
  }
  await page.reload();
  for (const track of tracks) {
    await open(track);
    await expect(editor).toHaveValue(track + " draft");
  }
  await open("Python");
  await page.locator("#practiceLevels").getByText("Resume topic").click();
  await expect(page.locator("#editor")).toBeVisible();
  await open("API Engineering");
  await expect(editor).toHaveValue("API Engineering draft");
  await open("Python");
  await expect(page.locator("#editor")).toBeVisible();
  await page.selectOption("#topic", "Hard");
  await expect(editor).toHaveValue("Python draft");
});
