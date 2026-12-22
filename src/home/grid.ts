export type Point = { x: number; y: number };
export type Place = "inside" | "outside";
export type Item = { id: string; name: string; verb: string; tiles: Point[] };

function item(
  id: string,
  name: string,
  verb: string,
  x: number,
  y: number,
  width = 1,
  height = 1,
): Item {
  const tiles = Array.from({ length: width * height }, (_, i) => ({
    x: x + (i % width),
    y: y + Math.floor(i / width),
  }));
  return { id, name, verb, tiles };
}

const layout: Record<Place, Item[]> = {
  inside: [
    item("bed", "Bed", "Rest", 0, 0, 2, 2),
    item("desk", "Desk", "Resume coding", 4, 0, 2),
    item("chair", "Chair", "Sit down", 4, 1),
    item("lamp", "Lamp", "Toggle light", 7, 0),
    item("plant", "Plant", "Water", 7, 2),
    item("shelf", "Bookshelf", "Read", 0, 4),
    item("byte", "Byte", "Tuck in", 7, 4),
    item("door", "Front door", "Go outside", 3, 5),
  ],
  outside: [
    item("door", "Front door", "Go inside", 3, 1),
    item("porch", "Porch light", "Toggle light", 5, 1),
    item("flowers", "Wildflowers", "Inspect", 0, 3),
    item("pond", "Pond", "Watch ripples", 7, 4),
  ],
};

export const objects = (place: Place) => layout[place];
const distance = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const near = (p: Point, obj: Item) =>
  obj.tiles.some((t) => distance(t, p) <= 1);

export function walkable(place: Place, { x, y }: Point) {
  if (
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    x < 0 ||
    x >= 8 ||
    y < (place === "inside" ? 0 : 2) ||
    y >= 6
  )
    return false;
  return !layout[place].some(
    (obj) => obj.id !== "door" && obj.tiles.some((t) => x === t.x && y === t.y),
  );
}

export function nearest(place: Place, p: Point) {
  return (
    layout[place].find((obj) => obj.tiles.some((t) => distance(t, p) === 0)) ??
    layout[place].find((obj) => near(p, obj))
  );
}

function route(
  place: Place,
  start: Point,
  reached: (p: Point) => boolean,
): Point[] {
  if (!walkable(place, start)) return [];
  const queue = [start];
  const seen = new Set([8 * start.y + start.x]);
  const parent = new Map<Point, Point>();
  for (const p of queue) {
    if (reached(p)) {
      const path: Point[] = [];
      for (let step = p; step !== start; step = parent.get(step)!)
        path.push(step);
      return path.reverse();
    }
    const { x, y } = p;
    for (const next of [
      { x, y: y - 1 },
      { x: x + 1, y },
      { x, y: y + 1 },
      { x: x - 1, y },
    ]) {
      const key = 8 * next.y + next.x;
      if (seen.has(key) || !walkable(place, next)) continue;
      seen.add(key);
      parent.set(next, p);
      queue.push(next);
    }
  }
  return [];
}

export function pathTo(place: Place, start: Point, target: Point) {
  return walkable(place, target)
    ? route(place, start, (p) => distance(p, target) === 0)
    : [];
}

export function approach(place: Place, start: Point, id: string) {
  const obj = layout[place].find((o) => o.id === id);
  return obj ? route(place, start, (p) => near(p, obj)) : [];
}

// Furniture extends above its footprint. Use sprite bounds before falling back to floor tiles.
export function hitTest(place: Place, x: number, y: number): Point | undefined {
  const hit = (left: number, top: number, width: number, height: number) =>
    x >= left && x < left + width && y >= top && y < top + height;
  if (place === "inside") {
    if (hit(100, 33, 21, 16)) return { x: 4, y: 0 };
    if (hit(143, 32, 18, 16)) return { x: 7, y: 0 };
    if (hit(32, 40, 32, 8)) return { x: 0, y: 0 };
    if (hit(32, 101, 16, 11)) return { x: 0, y: 4 };
    if (hit(144, 72, 16, 8)) return { x: 7, y: 2 };
    if (hit(144, 104, 16, 8)) return { x: 7, y: 4 };
    if (hit(79, 143, 18, 15)) return { x: 3, y: 5 };
  } else {
    if (hit(77, 50, 22, 31)) return { x: 3, y: 1 };
    if (hit(114, 55, 12, 19)) return { x: 5, y: 1 };
    if (hit(144, 112, 26, 16)) return { x: 7, y: 4 };
  }
  if (hit(32, 48, 128, 96))
    return { x: Math.floor(x / 16) - 2, y: Math.floor(y / 16) - 3 };
}
