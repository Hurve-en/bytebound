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
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  const ready = () =>
    expect(page.locator("#status")).toHaveText("Python ready");
  await ready();
  await expect(page.locator("#prompt")).toContainText(
    "Choose any variable name",
  );
  await page.fill("#editor", 'learner = "Hurveen"\nprint(learner)');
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
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  await ready();
  await context.setOffline(true);
  await page.reload();
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  await ready();
  await expect(page.locator("#editor")).toHaveValue("draft text");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice API Engineering" }).click();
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
    const bad: string[] = [];
    let count = 0;
    async function check(item: any, source: string, expected: boolean) {
      const pass = await new Promise((resolve) => {
        worker.onmessage = (e: any) => resolve(e.data.result[0]);
        worker.postMessage({ ...item, source });
      });
      if (pass !== expected) bad.push(item.title + " — " + source);
    }

    for (const q of items)
      for (const item of [q, q.variation].filter(Boolean))
        for (const source of [
          item.answer,
          item.starter,
          'print("wrong")',
        ].filter(Boolean)) {
          await check(item, source, source === item.answer);
          count++;
        }
    let renamed = 0;
    for (const q of items) {
      for (const item of [q, q.variation].filter(Boolean)) {
        if (!item.valueType && !item.lambdaCases && !item.instanceClass)
          continue;
        const name = item.instanceClass ? "task" : item.answer.split(" ")[0];
        const alternative = item.answer.replace(
          new RegExp("\\b" + name + "\\b", "g"),
          "myChoice",
        );
        await check(item, alternative, true);
        renamed++;
      }
    }
    const lesson = (id: string) => items.find((q) => q.id === id);
    const number = lesson("python-01-02");
    await check(number, "count: int = 10\nprint(count)", true);
    await check(
      number,
      "def main():\n    total = 10\n    print(total)\nmain()",
      true,
    );
    await check(number, "print(10)", false);
    await check(number, "unused = 10\nprint(10)", false);
    await check(number, "other = 10\ncount = str(other)\nprint(count)", false);
    await check(
      lesson("python-13-01"),
      "twice = lambda x: 12\nprint(twice(6))",
      false,
    );
    await check(
      lesson("python-10-01"),
      "def double(value): return value * 2\nprint(double(4))",
      true,
    );
    await check(
      lesson("python-10-01"),
      "def double(value): return 8\nprint(double(4))",
      false,
    );
    await check(number, "x=10\nshow=print\nshow(x)", true);
    await check(number, "x=10\nif False: print(x)\nprint(10)", false);
    await check(
      lesson("python-10-01"),
      "def double(n): return 18\nprint(8)",
      false,
    );
    await check(
      lesson("python-10-04"),
      "def is_even(n): return True if n == 8 else 0\nprint(is_even(8))",
      false,
    );
    await check(
      lesson("python-10-04").variation,
      "def is_even(n): return False\nprint(is_even(11))",
      false,
    );
    await check(
      lesson("python-10-05").variation,
      "def passed(n): return True\nprint(passed(81))",
      false,
    );
    await check(
      lesson("python-10-09"),
      "def average(a): return sum(a)/len(a) if a else 0.0\nprint(average([2,6]))",
      true,
    );
    await check(
      lesson("python-13-04").variation,
      'last = lambda word: "e"\nprint(last("Code"))',
      false,
    );
    await check(
      lesson("python-13-06").variation,
      "positive = lambda num: True\nprint(positive(3))",
      false,
    );
    await check(
      lesson("python-13-01"),
      "twice=lambda x:16\nif False: print(twice(6))\nprint(12)",
      false,
    );
    worker.terminate();
    return { count, bad, renamed };
  }, items);
  expect(results).toEqual({ count: 1236, bad: [], renamed: 42 });
});
test("profile tabs, preferences and recovery during temporary practice", async ({
  page,
}) => {
  page.setDefaultTimeout(8000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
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
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  await expect(page.locator("#status")).toHaveText("Python ready");
  await expect(page.locator("#editor")).toHaveValue("my draft");
  await page.click("#settings");
  await expect(page.locator("#dark")).toBeChecked();
  expect(errors).toEqual([]);
});

test("editor respects selections at the character limit", async ({ page }) => {
  await page.goto("/");
  await page.click("#courses");
  await page.getByRole("button", { name: "Practice Python" }).click();
  const editor = page.locator("#editor");
  await expect(page.locator("#status")).toHaveText("Python ready");
  await editor.fill("x".repeat(19996));
  await editor.press("Tab");
  await expect(editor).toHaveValue("x".repeat(19996) + "    ");
  await editor.press("Tab");
  await expect(editor).toBeFocused();
  await editor.selectText();
  await editor.press("Shift+Enter");
  await expect(editor).toHaveValue("\n");
});
