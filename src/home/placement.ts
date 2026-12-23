import { catalog, placement, type Placement } from "./catalog";
import { furnishings, walkable, type Point } from "./grid";

export function layoutError(pieces: Placement[]) {
  if (new Set(pieces.map((p) => p.id)).size !== pieces.length)
    return "You can place each item only once.";
  for (const p of pieces) {
    if (
      !placement.safeParse(p).success ||
      p.id === "nook" ||
      (p.rotated && !catalog[p.id].rotate)
    )
      return "Choose a valid item and orientation.";
  }
  for (const room of ["inside", "nook"] as const) {
    if (!pieces.some((p) => p.room === room)) continue;
    const entries = furnishings(room, pieces, true);
    const start = room === "inside" ? { x: 3, y: 5 } : { x: 1, y: 3 };
    const taken = new Set<string>();
    const key = (p: Point) => p.x + "," + p.y;
    for (const item of entries)
      for (const tile of item.tiles) {
        if (
          tile.x >= (room === "inside" ? 8 : 4) ||
          tile.y >= (room === "inside" ? 6 : 4)
        )
          return "Keep the whole item inside the room.";
        if (taken.has(key(tile)))
          return "That tile is occupied or reserved for a doorway.";
        taken.add(key(tile));
      }
    const around = ({ x, y }: Point) => [
      { x: x - 1, y },
      { x: x + 1, y },
      { x, y: y - 1 },
      { x, y: y + 1 },
    ];
    const seen = new Set([key(start)]),
      queue = [start];
    for (const tile of queue)
      for (const next of around(tile)) {
        if (!seen.has(key(next)) && walkable(room, next, entries)) {
          seen.add(key(next));
          queue.push(next);
        }
      }
    for (const item of entries) {
      if (
        !item.tiles.some(
          (t) => seen.has(key(t)) || around(t).some((a) => seen.has(key(a))),
        )
      )
        return "Leave a path to " + item.name + ".";
    }
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 8; x++) {
        if (walkable(room, { x, y }, entries) && !seen.has(key({ x, y })))
          return "Keep every open tile connected to the door.";
      }
  }
  return "";
}
export function placementError(house: { layout?: Placement[] }, p: Placement) {
  return p.id === "nook"
    ? ""
    : layoutError([...(house.layout ?? []).filter((v) => v.id !== p.id), p]);
}
