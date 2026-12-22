import { expect, test } from "vitest";
import {
  approach,
  hitTest,
  nearest,
  objects,
  pathTo,
  walkable,
  type Point,
} from "../../src/home/grid";

const cells = Array.from({ length: 48 }, (_, n) => ({
  x: n % 8,
  y: Math.floor(n / 8),
}));
const distance = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

for (const place of ["inside", "outside"] as const) {
  const floor = cells.filter((p) => walkable(place, p));
  const entrance = { x: 3, y: place === "inside" ? 5 : 2 };

  test(
    place +
      " walkable tiles are connected and each object is accessible with the keyboard",
    () => {
      expect(floor).toHaveLength(place === "inside" ? 37 : 30);
      for (const tile of floor) {
        const steps = pathTo(place, entrance, tile);
        let last = entrance;
        for (const step of steps) {
          expect(walkable(place, step)).toBe(true);
          expect(distance(step, last)).toBe(1);
          last = step;
        }
        expect(last).toEqual(tile);
      }
      for (const obj of objects(place)) {
        expect(
          floor.some((p) => nearest(place, p)?.id === obj.id),
          obj.id,
        ).toBe(true);
        for (const start of floor) {
          const steps = approach(place, start, obj.id);
          const end = steps.at(-1) ?? start;
          expect(
            obj.tiles.some((t) => distance(end, t) <= 1),
            obj.id,
          ).toBe(true);
        }
      }
    },
  );

  test(place + " rejects off-grid, fractional and blocked destinations", () => {
    for (const p of [
      ...cells.filter((p) => !walkable(place, p)),
      { x: -1, y: 3 },
      { x: 8, y: 2 },
      { x: 2, y: 6 },
      { x: 4.5, y: 2 },
    ]) {
      expect(pathTo(place, entrance, p)).toEqual([]);
    }
    expect(approach(place, entrance, "unknown")).toEqual([]);
  });
}

test("the chair blocks a straight walk but the rug and entry remain open", () => {
  expect(pathTo("inside", { x: 3, y: 1 }, { x: 5, y: 1 })).toHaveLength(4);
  expect(pathTo("inside", { x: 3, y: 1 }, { x: 3, y: 5 })).toHaveLength(4);
  expect(approach("inside", { x: 3, y: 3 }, "desk")).toHaveLength(3);
  expect(nearest("inside", { x: 3, y: 3 })).toBeUndefined();
  expect(nearest("inside", { x: 3, y: 5 })?.id).toBe("door");
});

import { createCodec } from "../../src/storage/codec";
import { starterHouse } from "../../src/home/scene";

test("housing imports preserve wallet and XP, upgrade old saves and reject malformed palettes", () => {
  const codec = createCodec({
    ids: [],
    range: (t: number) => [t ? 160 : 0],
    base: () => ({}),
  });
  const old = { ...codec.initial(), home: undefined };
  old.game.xp = 235;
  const restored = codec.validate(old);
  expect(restored.home).toEqual(starterHouse());
  expect(restored.game.xp).toEqual(235);
  const home = { ...starterHouse(), palette: 2, porch: false, watered: true };
  const after = codec.validate({ ...old, home });
  expect(after.home).toEqual(home);
  expect(after.wallet).toEqual(old.wallet);
  const invalid = { ...old, home: { ...home, palette: 3 } };
  expect(() => codec.validate(invalid)).toThrow("Invalid progress backup");
  expect(codec.validate(invalid, { local: true }).home).toEqual(starterHouse());
});

test("taps on the visible monitor, lamps and steps find the matching object", () => {
  expect(hitTest("inside", 110, 39)).toEqual({ x: 4, y: 0 });
  expect(hitTest("inside", 152, 36)).toEqual({ x: 7, y: 0 });
  expect(hitTest("inside", 88, 149)).toEqual({ x: 3, y: 5 });
  expect(hitTest("outside", 120, 60)).toEqual({ x: 5, y: 1 });
  expect(hitTest("outside", 88, 56)).toEqual({ x: 3, y: 1 });
  expect(hitTest("inside", 1, 10)).toBeUndefined();
});
