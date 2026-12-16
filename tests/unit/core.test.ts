import "fake-indexeddb/auto";
import { test, expect } from "vitest";
import { topics, bosses } from "../../src/catalog";
import { rankForXP, rankRoad } from "../../src/game/ranks";
import { ProgressStore } from "../../src/storage/progress";
test("catalog and promotions", () => {
  expect(topics).toHaveLength(28);
  expect(bosses).toHaveLength(2);
  for (const [i, r] of rankRoad.entries()) {
    expect(rankForXP(r.xp).rank).toBe(r.name);
    if (i) expect(rankForXP(r.xp - 1).rankRemaining).toBe(1);
  }
});
test("save snapshots reject stale tabs and retain recovery copy", async () => {
  const a = new ProgressStore("test"),
    b = new ProgressStore("test");
  const draft = { text: "first" };
  await a.save(draft, () => {});
  await b.load();
  await a.replace(draft, draft);
  const pending = a.save(draft, () => {});
  draft.text = "second";
  await pending;
  let warning = "";
  await b.save(draft, (msg) => (warning = msg));
  expect(warning).toContain("conflict");
  await expect(b.replace(draft, { text: "unwanted" })).rejects.toThrow(
    "Another tab",
  );
  expect(await a.previous()).toEqual({ text: "first" });
  expect(await b.load()).toEqual({ text: "first" });
  expect(await b.previous()).toEqual({ text: "first" });
  a.close();
  b.close();
});
import { streakInfo, goals, multiplier } from "../../src/game/rules";
test("daily rollover, rest day and combo thresholds", () => {
  const history = {
    days: { "2026-12-31": { count: 1 }, "2027-01-02": { count: 1 } },
  };
  expect(streakInfo(history, "2027-01-03")).toEqual({
    streak: 2,
    longest: 2,
    rest: true,
  });
  expect(streakInfo(history, "2027-01-04").streak).toBe(0);
  expect(goals({ count: 10 })[0].n).toBe(10);
  expect([0, 3, 5, 10, 15, 20].map(multiplier)).toEqual([
    1, 1.2, 1.5, 2, 2.2, 2.5,
  ]);
});
test("offline attempts are scoped to their original account", async () => {
  const db = new ProgressStore("outbox");
  db.player = "alice";
  await db.save({}, () => {}, {
    exercise: "intro",
    version: 1,
    variant: "learn",
    passed: true,
  });
  expect(await db.batch("bob")).toHaveLength(0);
  const rows = await db.batch("alice");
  expect(rows).toHaveLength(1);
  await db.sent([rows[0].id]);
  expect(await db.batch("alice")).toHaveLength(0);
  db.close();
});

test("failed replacement rolls back both checkpoints and the queue recovers", async () => {
  const db = new ProgressStore("restore-test");
  await db.replace({ text: "prior" }, { text: "playing" });
  const table = db["saves"];
  const fail = (_changes: unknown, key: unknown) => {
    if (key === "current") throw Error("write failed");
  };
  table.hook("updating", fail);
  await expect(
    db.replace({ text: "playing" }, { text: "import" }),
  ).rejects.toThrow("write failed");
  table.hook("updating").unsubscribe(fail);
  expect(await db.previous()).toEqual({ text: "prior" });
  expect(await db.load()).toEqual({ text: "playing" });
  await db.replace({ text: "playing" }, { text: "import" });
  expect(await db.load()).toEqual({ text: "import" });
  expect(await db.previous()).toEqual({ text: "playing" });
  db.close();
});
