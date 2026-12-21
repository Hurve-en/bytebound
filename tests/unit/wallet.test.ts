import { expect, test } from "vitest";
import { createCodec } from "../../src/storage/codec";
import {
  award,
  coinReward,
  emptyWallet,
  nextParcel,
  walletSchema,
} from "../../src/wallet/model";

const solve = {
  id: "py_task_label",
  title: "Task label",
  day: "2026-12-21",
  difficulty: "Easy",
  guided: false,
  xp: 20,
  first: true,
} as const;
const codec = createCodec({
  ids: [],
  range: (t: number) => [t ? 160 : 0],
  base: () => ({}),
});

test("parcels use active local days, pause on gaps and wrap after 140 coins and 70 XP", () => {
  const w = emptyWallet();
  let xp = 0;
  for (let i = 0; i < 7; i++) {
    const day = "2026-11-" + (10 + 2 * i);
    expect(nextParcel(w).index).toBe(i + 1);
    const r = award(w, { ...solve, first: false, day })!;
    xp += r.xp;
    expect(award(w, { ...solve, first: false, day })).toBeUndefined();
  }
  expect([w.coins, xp, w.days]).toEqual([140, 70, 7]);
  expect(nextParcel(w).index).toBe(1);
  expect(
    award(w, { ...solve, day: "2026-11-11", first: false }),
  ).toBeUndefined();
  expect(award(w, solve)?.parcel?.index).toBe(1);
  expect(walletSchema.parse(w)).toEqual(w);
});

test("all five tiers pay fixed amounts and halve guided coins", () => {
  for (const [i, tier] of (
    ["Easy", "Medium", "Hard", "Extreme", "Nightmare"] as const
  ).entries()) {
    expect(coinReward(tier)).toBe(10 * 2 ** i);
    expect(coinReward(tier, true)).toBe(5 * 2 ** i);
  }
  const w = emptyWallet();
  const r = award(w, { ...solve, guided: true, xp: 10, breakdown: "Guided" });
  expect(r).toMatchObject({ coins: 15, xp: 15, breakdown: "Guided" });
  expect(award(w, solve)).toBeUndefined();
  expect(
    award(w, { ...solve, difficulty: undefined, id: "boss", xp: 250 }),
  ).toMatchObject({ coins: 0, xp: 250 });
});

test("each due review pays once even after receipt eviction, reload and retry", () => {
  const w = emptyWallet();
  expect(award(w, solve)).toMatchObject({ coins: 20, xp: 25 });
  const review = { ...solve, first: false, review: "1" };
  expect(award(w, { ...review, guided: true })).toBeUndefined();
  expect(award(w, review)).toMatchObject({ coins: 2, xp: 0 });
  for (let i = 2; i <= 30; i++) award(w, { ...review, review: String(i) });
  expect(w.history).toHaveLength(20);
  const restored = codec.validate({ ...codec.initial(), wallet: w }).wallet;
  expect(award(restored, solve)).toBeUndefined();
  expect(award(restored, review)).toBeUndefined();
  expect(restored.coins).toBe(80);
});

test("legacy saves migrate with zero coins and malformed imports fail validation", () => {
  const old = { ...codec.initial(), wallet: undefined };
  expect(codec.validate(old).wallet).toEqual(emptyWallet());
  const w = emptyWallet();
  award(w, solve);
  for (const bad of [
    { coins: 900 },
    { days: -1 },
    { lastDay: "2026-02-31" },
    { history: [] },
  ]) {
    const invalid = { ...old, wallet: { ...w, ...bad } };
    expect(() => codec.validate(invalid)).toThrow("Invalid progress backup");
    expect(codec.validate(invalid, { local: true }).wallet).toEqual(
      emptyWallet(),
    );
  }
});

test.each([0, 8])("invalid parcel day %i cannot crash save recovery", (index) => {
  const wallet = emptyWallet();
  award(wallet, solve);
  wallet.history[0].parcel!.index = index;
  const save = { ...codec.initial(), wallet };
  expect(walletSchema.safeParse(wallet).success).toBe(false);
  expect(() => codec.validate(save)).toThrow("Invalid progress backup");
  expect(codec.validate(save, { local: true }).wallet).toEqual(emptyWallet());
});
