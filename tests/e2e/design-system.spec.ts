import { expect, test } from "@playwright/test";

test("reference stays independent of gameplay and follows theme changes", async ({
  page,
}) => {
  const runtime: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/runtime/")) runtime.push(request.url());
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    });
  });
  await page.goto("/design-system");
  await expect(
    page.getByRole("heading", { name: "Design system" }),
  ).toBeVisible();
  const ink = page.getByRole("button", { name: /Copy --ink/ });
  await expect(ink).toContainText("#142441");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(ink).toContainText("#080F22");
  await ink.click();
  await expect(page.locator("body")).toHaveAttribute("data-copied", "#080F22");
  await page.getByRole("link", { name: "Controls" }).click();
  await expect(page).toHaveURL(/#controls$/);
  const reset = page.getByRole("button", { name: "Reset" });
  await expect(reset).toBeDisabled();
  await page.getByRole("button", { name: "Correct answer" }).click();
  await expect(page.locator("output")).toContainText("Correct");
  await page.getByRole("button", { name: "Wrong answer" }).click();
  await expect(page.locator("output")).toContainText("Try again");
  await reset.click();
  await expect(reset).toBeDisabled();
  await page.getByRole("button", { name: "Pause motion" }).click();
  expect(runtime).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system/#motion");
  await expect(page.locator("#motion")).toBeInViewport();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await expect(page.locator('img[src="/byte.svg"]')).toHaveCSS(
    "animation-name",
    "none",
  );
});
