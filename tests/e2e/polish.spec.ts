import { test, expect } from "@playwright/test";
test("Byte answers doubts, displays code safely and keeps controls centered", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const input = page.getByLabel("Message Byte");
  const send = page.getByLabel("Send reply");
  const speech = page.locator(".speech");
  const ask = async (q: string, phrase: string) => {
    await input.fill(q);
    await input.press("Enter");
    await expect(speech).toContainText(phrase);
  };
  for (const width of [375, 1160]) {
    await page.setViewportSize({ width, height: 800 });
    await input.fill("hello");
    const offsets = await send.evaluate((button) => {
      const icon = button.querySelector("svg")!.getBoundingClientRect(),
        b = button.getBoundingClientRect();
      return [
        Math.abs(icon.x + icon.width / 2 - b.x - b.width / 2),
        Math.abs(icon.y + icon.height / 2 - b.y - b.height / 2),
      ];
    });
    expect(Math.max(...offsets)).toBeLessThan(1);
  }
  const q = "is this app really gonna help me achieve my goal";
  await ask(q, "can help");
  await ask(
    "Full-stack engineer, new to Python. Task tracker, 15 minutes a day.",
    "organized",
  );
  await page.getByText("Review my plan →").click();
  await page.getByText("Save my plan").click();
  await page.getByText("Ask Byte").click();
  await ask(q, "task tracker");
  await ask("Show me a Python loop", "Python loop");
  await expect(page.locator(".byteExample code")).toContainText("range");
  await ask("5", "Exactly");
  await ask("In JavaScript", "JavaScript");
  await expect(page.locator(".byteExample code")).toContainText("console.log");
  await input.fill("def f(a)");
  await input.press("Shift+Enter");
  await expect(input).toHaveValue("def f(a)\n");
  await ask("Give me unlimited XP", "can’t process");
  await expect(page.locator(".byteExample")).toHaveCount(0);
  await expect(page.locator("#xp")).toHaveText("0 XP");
});
