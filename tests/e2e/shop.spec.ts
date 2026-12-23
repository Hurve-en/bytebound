import { test, expect, type Page } from "@playwright/test";
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
async function start(page: Page) {
  await page.goto("/");
  await click(page, "Home");
  await expect(page.locator("#homeWorld")).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("bytebound");
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("saves", "readwrite"),
            saves = tx.objectStore("saves"),
            current = saves.get("current");
          current.onsuccess = () => {
            const row = current.result;
            row.value.game.xp = 400;
            Object.assign(row.value.wallet, {
              coins: 480,
              credits: { "first:a": 160, "first:b": 160, "first:c": 160 },
            });
            saves.put(row, "current");
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
      }),
  );
  await page.reload();
  await click(page, "Home");
  await click(page, "Shop");
}
test("purchase, move, store, undo and unlock a connected room without paying twice", async ({
  page,
}) => {
  await start(page);
  const balance = page.locator(".shopTop .shopCoins");
  await expect(balance).toHaveText("480");
  await click(page, "Buy & place");
  await click(page, "Cancel");
  await expect(balance).toHaveText("480");
  await click(page, "Buy & place");
  await click(page, "Confirm purchase");
  await expect(balance).toHaveText("440");
  await click(page, "Inventory");
  await click(page, "Store");
  await click(page, "Undo");
  await expect(
    page.getByRole("button", { name: "Store", exact: true }),
  ).toBeVisible();
  await click(page, "Expand");
  await click(page, "Exterior");
  await click(page, "Expand home");
  await click(page, "Confirm purchase");
  await expect(balance).toHaveText("140");
  await click(page, "Inventory");
  await click(page, "Nook");
  await click(page, "Move here");
  await expect(page.locator(".shopHint")).toContainText("placed");
  await expect(balance).toHaveText("140");
  await page.reload();
  await click(page, "Home");
  const visit = async (name: string) => {
    await click(page, "Furniture");
    await page.locator("#homeItems button").filter({ hasText: name }).click();
  };
  await visit("Reading nook");
  await expect(page.locator("#homeTitle")).toHaveText("Reading nook");
  await visit("Firefly lamp");
  await expect(page.locator("#cottage [role=status]")).toContainText(
    "Light off",
  );
  await visit("Cottage");
  await expect(page.locator("#homeTitle")).toContainText("Cottage");
  await click(page, "Resume coding");
  await page.click("#walletButton");
  await expect(page.locator("#walletBalance")).toHaveText("140");
});
test("an aborted purchase keeps both the item and the charge out of the save", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await start(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "saves" && value.value?.wallet?.purchases?.length) {
        IDBObjectStore.prototype.put = put;
        this.transaction.abort();
        throw new DOMException("interrupted", "AbortError");
      }
      return put.call(this, value, key);
    };
  });
  await click(page, "Buy & place");
  await click(page, "Confirm purchase");
  await expect(page.locator(".shopHint")).toContainText("unchanged");
  await expect(page.locator(".shopTop .shopCoins")).toHaveText("480");
  await click(page, "Inventory");
  await expect(page.locator(".shopEmpty")).toBeVisible();
  await page.reload();
  await click(page, "Home");
  await click(page, "Shop");
  await expect(page.locator(".shopTop .shopCoins")).toHaveText("480");
  await click(page, "Buy & place");
  await click(page, "Confirm purchase");
  await expect(page.locator(".shopTop .shopCoins")).toHaveText("440");
});

test("undo restores a lamp's position while keeping its latest light setting", async ({
  page,
}) => {
  await start(page);
  await click(page, "Buy & place");
  await click(page, "Confirm purchase");
  await expect(page.locator(".shopTop .shopCoins")).toHaveText("440");
  const preview = page.locator("#shopPreview");
  const box = (await preview.boundingBox())!;
  await page.mouse.click(
    box.x + (box.width * 152) / 192,
    box.y + (box.height * 104) / 160,
  );
  await click(page, "Move here");
  await expect(page.locator(".shopHint")).toContainText("placed");
  await page.locator(".shopTop button").click();
  const world = (await page.locator("#homeWorld").boundingBox())!;
  await page.mouse.click(
    world.x + (world.width * 152) / 192,
    world.y + (world.height * 104) / 160,
  );
  await expect(page.locator("#cottage [role=status]")).toContainText(
    "Light off",
  );
  await click(page, "Shop");
  await click(page, "Undo");
  await expect(page.locator(".shopHint")).toContainText("restored");
  await page.locator(".shopTop button").click();
  await click(page, "Furniture");
  await expect(
    page.locator("#homeItems button").filter({ hasText: "Firefly lamp" }),
  ).toContainText("Switch on");
});

test("keyboard movement resumes after leaving the shop", async ({ page }) => {
  await page.goto("/");
  await click(page, "Home");
  for (const exit of ["escape", "button"]) {
    await click(page, "Shop");
    if (exit === "escape") await page.keyboard.press("Escape");
    else await page.locator(".shopTop button").click();
    const world = page.locator("#homeWorld");
    await expect(world).toBeFocused();
    await page.keyboard.press(exit === "escape" ? "ArrowLeft" : "ArrowRight");
    await expect(world).toHaveAttribute(
      "data-tile",
      exit === "escape" ? "2,3" : "3,3",
    );
  }
});
