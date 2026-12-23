import { expect, test } from "vitest";
import { catalog } from "../../src/home/catalog";
import { createCodec } from "../../src/storage/codec";
import {
  award,
  emptyWallet,
  purchase,
  spent,
  walletSchema,
} from "../../src/wallet/model";

const codec = createCodec({
  ids: [],
  range: (t: number) => [t ? 160 : 0],
  base: () => ({}),
});

const funded = () => ({
  ...emptyWallet(),
  credits: { "first:a": 160, "first:b": 160, "first:c": 160 },
  coins: 480,
});

test("legacy wallets retain earnings and spent coins stay deducted after rewards", () => {
  const wallet = funded();
  expect(walletSchema.parse(wallet)).toEqual(wallet);
  const owned = purchase(wallet, "firefly", 1)!;
  expect(wallet).toEqual(funded());
  expect(owned.coins).toBe(480 - catalog.firefly.price);
  expect(purchase(owned, "firefly", 1)).toBeNull();
  const reward = award(owned, {
    id: "d",
    title: "Task",
    day: "2026-12-21",
    difficulty: "Easy",
    guided: false,
    xp: 20,
    first: true,
  })!;
  expect(wallet).toEqual(funded());
  const saved = codec.validate({ ...codec.initial(), wallet: owned });
  expect(saved.wallet.purchases).toEqual(["firefly"]);
  expect(saved.wallet.coins + spent(saved.wallet.purchases ?? [])).toBe(
    480 + reward.coins,
  );
});

test("expansions require both level and balance", () => {
  const wallet = funded();
  expect(purchase(wallet, "nook", catalog.nook.level - 1)).toBeNull();
  expect(purchase(wallet, "nook", NaN)).toBeNull();
  expect(purchase(emptyWallet(), "nook", 20)).toBeNull();
  const result = purchase(wallet, "nook", catalog.nook.level)!;
  expect(result.coins).toBe(480 - catalog.nook.price);
  expect(walletSchema.parse(result)).toEqual(result);
  expect(purchase(result, "nook", 20)).toBeNull();
});

test("wallet validation rejects unknown, duplicate and unpaid items", () => {
  for (const purchases of [["constructor"], ["ghost"], ["firefly"]]) {
    expect(walletSchema.safeParse({ ...funded(), purchases }).success).toBe(
      false,
    );
  }
  expect(
    walletSchema.safeParse({
      ...funded(),
      purchases: ["firefly", "firefly"],
      coins: 480 - 2 * catalog.firefly.price,
    }).success,
  ).toBe(false);
});

test("imports reject unowned pieces and locked rooms, local recovery removes only invalid placements", () => {
  const base = codec.initial();
  const piece = {
    id: "firefly",
    room: "inside",
    x: 2,
    y: 2,
    rotated: false,
    active: true,
  };
  const wallet = purchase(funded(), "firefly", 1)!;
  const save = { ...base, wallet, home: { ...base.home, layout: [piece] } };
  expect(codec.validate(save).home.layout).toEqual([piece]);
  const mixed = {
    ...save,
    home: { ...base.home, layout: [piece, { ...piece, id: "fern", x: 5 }] },
  };
  expect(codec.validate(mixed, { local: true }).home.layout).toEqual([piece]);
  const nook = { ...piece, room: "nook" };
  const locked = { ...save, home: { ...base.home, layout: [nook] } };
  for (const invalid of [locked, { ...save, wallet: funded() }]) {
    expect(() => codec.validate(invalid)).toThrow("Invalid progress backup");
    expect(codec.validate(invalid, { local: true }).home.layout).toEqual([]);
  }
  expect(
    codec.validate({ ...locked, wallet: purchase(wallet, "nook", 3) }).home
      .layout,
  ).toEqual([nook]);
});
