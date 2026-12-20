import { expect, test } from "vitest";
import { topics } from "../../src/catalog";
import { createCodec } from "../../src/storage/codec";
import { createProgression } from "../../src/game/progression";
import { rankForXP } from "../../src/game/ranks";
const ids = Array.from({ length: 280 }, (_, i) => i);
const group = (i: number) => Math.floor(i / 10);
const codec = createCodec({
  ids,
  range: (t: number) => ids.slice(t ? 160 : 0, t ? 280 : 160),
  base: (i: number) => topics[group(i)].items[i % 10],
});
function game(state = codec.initial()) {
  let date = "2026-12-19";
  const { stats, award, miss } = createProgression({
    state,
    ids,
    topics,
    group,
    rankForXP,
    dateKey: () => date,
    persist: () => {},
    playSound: () => {},
    outfitGoals: [],
    outfitNames: [],
  });
  return {
    state,
    stats,
    miss,
    tomorrow: () => (date = "2026-12-20"),
    pass: (i: number, mode = "learn", alt = false) =>
      award({ i, mode, alt, debug: false, unaided: true, hidden: true }),
  };
}
test("one exercise cannot pay twice through retries, modes, quest thresholds or reload", () => {
  const a = game();
  expect(a.pass(0).xp).toBe(30);
  const b = game(codec.validate(a.state));
  for (const mode of [
    "learn",
    "debug",
    "random",
    "recall",
    "review",
    "sprint",
    "predict",
    "learn",
    "learn",
    "learn",
  ]) {
    expect(b.pass(0, mode, true).xp).toBe(0);
  }
  expect(b.stats()).toMatchObject({ xp: 30, combo: 1, best: 1 });
  b.miss(0, "learn");
  expect(b.pass(0).xp).toBe(0);
  expect(b.stats().quests.map((q: { n: number }) => q.n)).toEqual([1, 1, 0]);
  b.tomorrow();
  expect(b.pass(0, "review", true).xp).toBe(0);
  expect(b.stats().stars[0]).toBe(3);
  expect(b.stats().quests[0].n).toBe(0);
  expect(b.pass(1).xp).toBe(30);
});
test("first boss per track and first prediction persist independently", () => {
  const a = game();
  expect(a.pass(0, "predict").xp).toBe(5);
  expect(a.pass(0, "boss").xp).toBe(260);
  const b = game(codec.validate(a.state));
  expect(b.pass(0, "predict").xp).toBe(0);
  expect(b.pass(1, "boss").xp).toBe(0);
  expect(b.pass(160, "boss").xp).toBe(260);
  expect(b.pass(0).xp).toBeGreaterThan(0);
  expect(b.pass(0, "predict").xp).toBe(0);
});
test("legacy completions keep XP and first solves still pay quest and topic bonuses once", () => {
  const a = game();
  for (let i = 0; i < 10; i++) a.pass(i);
  const snapshot = a.stats();
  expect(snapshot.quests.map((q: { n: number }) => q.n)).toEqual([10, 10, 0]);
  expect(snapshot.perfect).toBe(1);
  const { predicted, ...gameData } = a.state.game;
  const b = game(codec.validate({ ...a.state, game: gameData }));
  expect(b.pass(9).xp).toBe(0);
  expect(b.stats().xp).toBe(snapshot.xp);
});

test("replays cannot cross a quest threshold after export and restore", () => {
  const a = game();
  for (let i = 0; i < 9; i++) a.pass(i);
  const prior = a.stats().xp;
  a.pass(3);
  const b = game(codec.validate(a.state));
  expect(b.stats().quests[0].n).toBe(9);
  expect(b.stats().xp).toBe(prior);
  expect(b.pass(9).xp).toBe(20 * 2 + 10 + 50 + 100 + 50);
  expect(b.pass(9).xp).toBe(0);
});
test("backup rejects unknown prediction IDs and impossible replay counts", () => {
  const a = game();
  a.pass(0);
  const data = JSON.parse(JSON.stringify(a.state));
  data.game.predicted = { "280": true };
  expect(() => codec.validate(data)).toThrow();
  data.game.predicted = {};
  data.game.days["2026-12-19"].replays = 2;
  expect(() => codec.validate(data)).toThrow();
});
