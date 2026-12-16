import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
test("Python, ranks, import, offline restart and export", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const ready = () =>
    expect(page.locator("#status")).toHaveText("Python ready");
  await ready();
  await page.fill("#editor", 'name = "Hurveen"\nprint(name)');
  await page.press("#editor", "Enter");
  await expect(page.locator("#xp")).not.toHaveText("0 XP");
  await expect(page.locator("#editor")).not.toHaveValue(/Hurveen/);
  await page.click("#profile");
  await page.click("#rankOpen", { timeout: 5000 });
  await page.click("#close");
  await page.click("#settings");
  await page.setInputFiles("#importFile", {
    name: "v1.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        drafts: { 3: "draft text" },
        done: { 0: true },
        index: 3,
        hidden: true,
        enter: false,
      }),
    ),
  });
  await page.click("#accept");
  await expect(page.locator("#editor")).toHaveValue("draft text");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await ready();
  await context.setOffline(true);
  await page.reload();
  await ready();
  await expect(page.locator("#editor")).toHaveValue("draft text");
  await page.click("#api");
  await page.click("#settings");
  const download = page.waitForEvent("download");
  await page.click("#export");
  const save = JSON.parse(readFileSync(await (await download).path(), "utf8"));
  expect(save.drafts[3]).toBe("draft text");
  expect(save.track).toBe(1);
  expect(errors).toEqual([]);
});
test("all reference answers, starters and wrong answers", async ({ page }) => {
  await page.route("**/harness", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<!doctype html><body></body>",
    }),
  );
  await page.goto("/harness");
  const read = (path: string) => readFileSync(path, "utf8");
  const source = read("src/runner/client.ts")
    .replace(
      /import (\w+) from ['"]\.\/([^'"]+)\?raw['"];?/g,
      (_, name, file) =>
        "const " +
        name +
        "=" +
        JSON.stringify(read("src/runner/" + file)) +
        ";",
    )
    .replace("export function runner", "function runner");
  await page.addScriptTag({
    content: ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 },
    }).outputText,
  });
  const items = ["python", "api"]
    .flatMap((dir) =>
      readdirSync("content/" + dir)
        .filter((f) => f.endsWith(".json"))
        .flatMap((f) => JSON.parse(read("content/" + dir + "/" + f)).items),
    )
    .concat(JSON.parse(read("content/bosses.json")));
  const results = await page.evaluate(async (items) => {
    const worker = (window as any).runner();
    await new Promise<void>((resolve, reject) => {
      worker.onmessage = () => resolve();
      worker.onerror = reject;
    });
    const bad = [];
    let count = 0;
    for (const q of items)
      for (const item of [q, q.variation].filter(Boolean))
        for (const source of [
          item.answer,
          item.starter,
          'print("wrong")',
        ].filter(Boolean)) {
          const pass = await new Promise((resolve) => {
            worker.onmessage = (e: any) => resolve(e.data.result[0]);
            worker.postMessage({ ...item, source });
          });
          count++;
          if (pass !== (source === item.answer)) bad.push(item.title);
        }
    worker.terminate();
    return { count, bad };
  }, items);
  expect(results).toEqual({ count: 1236, bad: [] });
});
test("profile tabs, preferences and recovery during temporary practice", async ({
  page,
}) => {
  page.setDefaultTimeout(8000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#status")).toHaveText("Python ready");
  await page.click("#profile");
  for (const tab of ["stats", "quests", "badges", "mastery", "wardrobe"])
    await page.click("#tab-" + tab);
  await expect(page.locator("#fit-7")).toHaveAttribute("aria-disabled", "true");
  await page.click("#close");
  await page.click("#settings");
  await page.check("#dark");
  await page.click("#tryTap");
  await page.click("#close");
  await page.fill("#editor", "my draft");
  await page.click("#modes");
  await page.click("#mode-debug");
  await page.fill("#editor", "temporary");
  await expect(page.locator("#save")).toContainText("Saved");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Python ready");
  await expect(page.locator("#editor")).toHaveValue("my draft");
  await page.click("#settings");
  await expect(page.locator("#dark")).toBeChecked();
  expect(errors).toEqual([]);
});
