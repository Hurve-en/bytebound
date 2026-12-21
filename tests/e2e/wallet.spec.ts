import { expect, test } from "@playwright/test";

test.use({ timezoneId: "Asia/Manila", viewport: { width: 360, height: 800 } });

test("a successful exercise pays one parcel per active day, even across reloads", async ({
  page,
}) => {
  const wallet = async (coins: number, next: number, receipts: number) => {
    await page.click("#walletButton");
    const dialog = page.locator("#walletDialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#walletBalance")).toHaveText(String(coins));
    await expect(dialog.locator("#walletNext")).toContainText("Day " + next);
    await expect(dialog.locator(".walletReceipt")).toHaveCount(receipts);
    expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
      true,
    );
    await page.click("#walletClose");
    await expect(dialog).toBeHidden();
  };
  const lab = page.locator(".lab");
  const open = async () => {
    await page.click("#courses");
    await page.getByRole("button", { name: "Practice JavaScript" }).click();
    await lab.getByLabel("Choose a problem").selectOption("0");
  };
  const check = async (answer: string, result: string) => {
    await lab.locator("textarea").fill("const double = n => " + answer);
    await lab.getByRole("button", { name: "Run & check" }).click();
    await expect(lab.getByRole("status")).toContainText(result);
  };

  await page.clock.setFixedTime(new Date("2026-12-29T23:58:00+08:00"));
  await page.goto("/");
  await wallet(0, 1, 0);
  await open();
  await check("n + 2", "Expected");
  await wallet(0, 1, 0);
  await check("n * 2", "All checks passed");
  await expect(page.locator("#xp")).toHaveText("25 XP");
  await wallet(20, 2, 1);
  await page.reload();
  await wallet(20, 2, 1);
  await open();
  await check("n + n", "Replay");
  await wallet(20, 2, 1);
  await expect(page.locator("#xp")).toHaveText("25 XP");

  await page.clock.setFixedTime(new Date("2027-01-02T23:58:00+08:00"));
  await page.reload();
  await wallet(20, 2, 1);
  await open();
  await check("n * 2", "Replay");
  await expect(page.locator("#xp")).toHaveText("30 XP");
  await wallet(35, 3, 2);
  await wallet(35, 3, 2);
  await expect(page.locator("#xp")).toHaveText("30 XP");

  await page.clock.setFixedTime(new Date("2027-01-03T00:01:00+08:00"));
  await open();
  await check("2 * n", "Replay");
  await expect(page.locator("#xp")).toHaveText("40 XP");
  await wallet(50, 4, 3);
});

for (const course of ["Python", "JavaScript"]) {
  test(
    course + " rolls back an interrupted reward and pays once on retry",
    async ({ page }) => {
      await page.goto("/");
      await page.click("#courses");
      await page.getByRole("button", { name: "Practice " + course }).click();
      const core = course === "Python";
      const editor = page.locator(core ? "#editor" : ".lab textarea");
      if (core)
        await expect(page.locator("#status")).toHaveText("Python ready");
      await editor.fill(
        core
          ? 'user = "Hurveen"\nprint(user)'
          : "const double = value => 2 * value",
      );
      await expect(page.locator("#save")).toHaveText("Saved in this browser");
      await page.evaluate(() => {
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (value, key) {
          if (this.name === "saves" && value.value?.wallet?.coins > 0) {
            IDBObjectStore.prototype.put = put;
            this.transaction.abort();
            throw new DOMException("Interrupted write", "AbortError");
          }
          return put.call(this, value, key);
        };
      });
      const run = page
        .locator(core ? "#run" : ".lab")
        .getByText("Run & check", { exact: true });
      const result = page.locator(core ? "#status" : ".lab [role=status]");
      await run.click();
      await expect(result).toContainText(
        core ? "Progress not saved" : "No XP awarded",
      );
      await expect(page.locator("#walletCount")).toHaveText("0");
      await expect(page.locator("#xp")).toHaveText("0 XP");
      await run.click();
      await expect(page.locator("#walletCount")).toHaveText("20");
      await page.reload();
      await page.click("#walletButton");
      await expect(page.locator("#walletBalance")).toHaveText("20");
      await expect(page.locator(".walletReceipt")).toHaveCount(1);
      await expect(page.locator("#walletDialog")).toContainText(
        core ? "35 XP" : "25 XP",
      );
    },
  );
}

test("regular guidance survives clearing and a due review earns only its scheduled coins", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-20T08:00:00+08:00"));
  await page.goto("/");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  await expect(page.locator("#status")).toHaveText("Python ready");
  await page.click("#reference");
  await page.click("#reference");
  await page.click("#clear");
  await expect(page.locator("#coinPreview")).toContainText("+5 coins");
  await page.fill("#editor", 'player = "Hurveen"\nprint(player)');
  await page.click("#run");
  await expect(page.locator("#walletCount")).toHaveText("15");
  await expect(page.locator("#status")).toHaveText("Python ready");
  await page.clock.setFixedTime(new Date("2026-12-22T08:00:00+08:00"));
  await page.click("#review");
  await page.click("#startReview");
  await expect(page.locator("#coinPreview")).toContainText("+2 coins");
  await page.fill("#editor", 'player = "Byte"\nprint(player)');
  await page.click("#run");
  await expect(page.locator("#walletCount")).toHaveText("32");
  await page.click("#walletButton");
  await expect(page.locator(".walletReceipt").first()).toContainText(
    "+2 coins · +0 XP",
  );
});
