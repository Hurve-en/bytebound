import { expect, test } from "vitest";
import { layoutError } from "../../src/home/placement";
import { order } from "../../src/home/orders";
import { starterHouse, homeSchema } from "../../src/home/scene";
import { emptyWallet } from "../../src/wallet/model";
import { hitTest } from "../../src/home/grid";
import type { Placement } from "../../src/home/catalog";

const lamp: Placement = {
  id: "firefly",
  room: "inside",
  x: 2,
  y: 2,
  rotated: false,
  active: true,
};
test("placements respect footprints, entrances and route connectivity", () => {
  expect(layoutError([lamp])).toBe("");
  for (const [x, y] of [
    [0, 0],
    [3, 5],
    [0, 3],
    [8, 3],
  ])
    expect(layoutError([{ ...lamp, x, y }])).toBeTruthy();
  expect(layoutError([lamp, { ...lamp, id: "fern" }])).toBeTruthy();
  expect(layoutError([{ ...lamp, id: "bench", x: 3, y: 1 }])).toBeTruthy();
  expect(
    layoutError([{ ...lamp, id: "bench", x: 3, y: 1, rotated: true }]),
  ).toBe("");
  expect(layoutError([{ ...lamp, room: "nook", x: 1, y: 3 }])).toBeTruthy();
  const blocked: Placement[] = [
    { ...lamp, room: "nook", id: "aquarium", x: 0, y: 1 },
    { ...lamp, room: "nook", id: "fern", x: 3, y: 1 },
  ];
  expect(layoutError(blocked)).toBeTruthy();
  expect(
    homeSchema.safeParse({ ...starterHouse(), layout: blocked }).success,
  ).toBe(false);
  expect(hitTest("nook", 87, 136)).toEqual({ x: 1, y: 3 });
});
test("moving and storing are free and purchases cannot target locked rooms", () => {
  const wallet = { ...emptyWallet(), coins: 160, credits: { "first:a": 160 } };
  const home = starterHouse();
  expect(
    order(wallet, 1, home, "firefly", { ...lamp, room: "nook" }),
  ).toBeUndefined();
  expect(order(wallet, 1, home, "fern", lamp)).toBeUndefined();
  const first = order(wallet, 1, home, "firefly", lamp)!;
  expect(first.wallet.coins).toBe(120);
  expect(wallet.coins).toBe(160);
  const moved = order(first.wallet, 1, first.house, "firefly", {
    ...lamp,
    x: 4,
  })!;
  expect(moved.wallet.coins).toBe(120);
  const stored = order(moved.wallet, 1, moved.house, "firefly")!;
  expect(stored.wallet).toEqual(first.wallet);
  expect(stored.house.layout).toEqual([]);
});

test("placed pieces take priority over the edges of starter sprites", () => {
  for (const y of [1, 3]) {
    const piece = { ...lamp, x: 7, y };
    expect(layoutError([piece])).toBe("");
    expect(hitTest("inside", 152, 56 + 16 * y, [piece])).toEqual({ x: 7, y });
    expect(hitTest("inside", 152, 56 + 16 * y)).toEqual({ x: 7, y: y + 1 });
  }
});
