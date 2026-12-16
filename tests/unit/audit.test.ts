import { expect, test } from "vitest";
import { topics, bosses, type Lesson } from "../../src/catalog";
import { createCodec } from "../../src/storage/codec";

test("each callable challenge distinguishes outcomes, including variations", () => {
  const all: Lesson[] = topics.flatMap((t) =>
    t.items.flatMap((q) => (q.variation ? [q, q.variation] : [q])),
  );
  for (const q of [...all, ...bosses]) {
    if (!["FunctionDef", "Lambda"].includes(q.rule)) continue;
    const checks =
      q.rule === "Lambda"
        ? q.lambdaCases?.map((c) => [c.args, c.expected])
        : q.cases;
    for (const column of [0, 1]) {
      const distinct = new Set(checks?.map((c) => JSON.stringify(c[column])));
      expect(
        distinct.size,
        q.title + " needs distinct inputs and outputs",
      ).toBeGreaterThan(1);
    }
  }
});

const ids = Array.from({ length: 280 }, (_, i) => i);
const { initial, validate } = createCodec({
  ids,
  range: (t: number) => (t ? ids.slice(160) : ids.slice(0, 160)),
  base: (i: number) => topics[Math.floor(i / 10)].items[i % 10],
});

test("reject impossible dates and duplicate quest awards without blocking old local saves", () => {
  const day = { count: 10, recall: 3, fix: 0, paid: [0, 1] };
  const save = initial();
  save.game.days = { "2024-02-29": day };
  expect(validate(save).game.days).toEqual(save.game.days);
  save.game.days = { "2026-02-30": day };
  expect(() => validate(save)).toThrow();
  expect(() => validate(save, { local: true })).not.toThrow();
  save.game.days = { "2026-02-28": { ...day, paid: [0, 0] } };
  expect(() => validate(save)).toThrow();
});

test("validate the correct key range for each imported progress map", () => {
  const save = initial();
  Object.assign(save.game, {
    perfect: { 27: true },
    bosses: { 1: true },
    pending: { 279: true, predict279: true, boss1: true },
  });
  expect(() => validate(save)).not.toThrow();
  for (const invalid of [
    { perfect: { 28: true } },
    { bosses: { 2: true } },
    { pending: { predict280: true } },
    { pending: { boss2: true } },
    { days: [] },
    { recalls: [] },
  ]) {
    expect(() =>
      validate({ ...save, game: { ...save.game, ...invalid } }),
    ).toThrow();
  }
});
