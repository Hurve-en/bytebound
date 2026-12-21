import { test, expect } from "@playwright/test";

test("repeating a saved solution preserves XP and settings have inset arrows", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  const ready = () =>
    expect(page.locator("#status")).toHaveText("Python ready");
  await ready();
  const submit = async () => {
    await page.fill("#editor", 'learner = "Hurveen"\nprint(learner)');
    await page.press("#editor", "Enter");
    await expect(page.locator("#editor")).not.toHaveValue(/Hurveen/);
    await ready();
  };
  await submit();
  await expect(page.locator("#xp")).toHaveText("35 XP");
  await page.click("#steps button:first-child");
  await page.click("#retry");
  await expect(page.locator("#secret")).toBeHidden();
  await submit();
  await expect(page.locator("#xp")).toHaveText("35 XP");
  await page.click("#walletButton");
  await expect(page.locator("#walletBalance")).toHaveText("20");
  await expect(page.locator(".walletReceipt")).toHaveCount(1);
  await page.click("#walletClose");
  await page.click("#profile");
  await page.click("#tab-mastery");
  const picker = page.locator("#topicPicker");
  await expect(picker).toHaveAttribute("aria-expanded", "false");
  await picker.click();
  await expect(picker).toHaveAttribute("aria-expanded", "true");
  await page.click("#close");
  await page.click("#settings");
  for (const width of [375, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    for (const dark of [true, false]) {
      await page.locator("#dark").setChecked(dark);
      for (const id of ["music", "motif", "fxStyle", "topic"]) {
        const select = page.locator("#" + id);
        const styles = await select.evaluate((node) => {
          const s = getComputedStyle(node);
          return [
            s.appearance,
            s.backgroundImage.includes("svg"),
            s.backgroundPositionY,
            s.paddingRight,
          ];
        });
        expect(styles, id).toEqual(["none", true, "50%", "40px"]);
      }
    }
  }
});
