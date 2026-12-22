import { test, expect, type Page } from "@playwright/test";
const open = async (page: Page) => {
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.locator("#cottage")).toBeVisible();
};
async function visit(page: Page, name: string) {
  await page.locator("#cottage [aria-expanded]").click();
  await page
    .locator("#homeItems button")
    .filter({ hasText: name })
    .first()
    .click();
}
test("cottage preserves a Python draft, handles seating, yard, persistent decor and Sprint", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  await expect(page.locator("#status")).toHaveText("Python ready");
  const editor = page.locator("#editor");
  await editor.fill("draft = 'home'");
  await editor.evaluate((e) =>
    (e as HTMLTextAreaElement).setSelectionRange(2, 5),
  );
  await open(page);
  const canvas = page.locator("#homeWorld");
  await expect(canvas).toHaveAttribute("data-tile", "3,3");
  await page.keyboard.press("w");
  await expect(canvas).toHaveAttribute("data-tile", "3,2");
  await page.keyboard.press("ArrowRight");
  await expect(canvas).toHaveAttribute("data-tile", "4,2");
  await expect(page.locator(".cottageAction")).toContainText("Sit down");
  await page.keyboard.press("e");
  await expect(canvas).toHaveAttribute("data-pose", "chair");
  await page.keyboard.press("Space");
  await expect(canvas).toHaveAttribute("data-pose", "standing");
  await visit(page, "Lamp");
  await expect(page.locator("#cottage [role=status]")).toContainText(
    "Lamp off",
  );
  await page.getByRole("button", { name: "Mint palette" }).click();
  await page.getByRole("button", { name: "Outside", exact: true }).click();
  await expect(page.locator("#homeTitle")).toHaveText("Moonlit Garden");
  await visit(page, "Porch light");
  await expect(page.locator("#cottage [role=status]")).toContainText(
    "Porch light off",
  );
  await visit(page, "Front door");
  await expect(page.locator("#homeTitle")).toContainText("Cottage");
  await visit(page, "Desk");
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue("draft = 'home'");
  expect(
    await editor.evaluate((e) => (e as HTMLTextAreaElement).selectionStart),
  ).toBe(2);
  await page.click("#modes");
  await page.click("#mode-sprint");
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page.click("#staySprint");
  await expect(page.locator("#reviewInfo")).toContainText("Sprint");
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page.click("#finishSprintHome");
  await expect(canvas).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(canvas).toHaveCount(0);
  await page.reload();
  await open(page);
  await expect(
    page.getByRole("button", { name: "Mint palette" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.locator("#cottage [aria-expanded]").click();
  await expect(page.locator("#homeItems")).toContainText("Switch on");
  expect(errors).toEqual([]);
});
test("mobile offline visit supports tap movement and returns to the same lab", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForSelector("#mentor textarea");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice JavaScript" }).click();
  const editor = page.locator(".lab textarea");
  await editor.fill("const draft = 7");
  await open(page);
  const canvas = page.locator("#homeWorld");
  const box = (await canvas.boundingBox())!;
  await page.mouse.click(
    box.x + (box.width * 72) / 192,
    box.y + (box.height * 88) / 160,
  );
  await expect(canvas).toHaveAttribute("data-tile", "2,2");
  await visit(page, "Plant");
  await expect(page.locator("#cottage [role=status]")).toContainText("Watered");
  await page
    .getByRole("button", { name: "Resume coding", exact: true })
    .click();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue("const draft = 7");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("Home restores an unsent message and closes the object list before leaving", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.goto("/");
  const message = page.getByLabel("Message Byte");
  await message.fill("Can we practice SQL?");
  await open(page);
  const list = page.locator("#cottage [aria-expanded]");
  await list.click();
  await page.keyboard.press("Escape");
  await expect(list).toBeFocused();
  await expect(list).toHaveAttribute("aria-expanded", "false");
  await visit(page, "Byte");
  await expect(page.locator("#cottage [role=status]")).toContainText("awake");
  await visit(page, "Bed");
  await expect(page.locator("#homeWorld")).toHaveAttribute("data-pose", "bed");
  await page.keyboard.press("Escape");
  await expect(message).toBeFocused();
  await expect(message).toHaveValue("Can we practice SQL?");
});
