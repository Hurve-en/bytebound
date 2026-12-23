import { z } from "zod";
export const products = [
  "firefly",
  "fern",
  "bench",
  "aquarium",
  "nook",
] as const;
export type Product = (typeof products)[number];
type Entry = {
  name: string;
  price: number;
  level: number;
  w: number;
  h: number;
  description: string;
  collection: string;
  rotate: boolean;
};
export const catalog: Record<Product, Entry> = {
  firefly: {
    name: "Firefly lamp",
    price: 40,
    level: 1,
    w: 1,
    h: 1,
    description: "Switch the little jar on to light up the room.",
    collection: "Cabin",
    rotate: false,
  },
  fern: {
    name: "Brass fern",
    price: 60,
    level: 1,
    w: 1,
    h: 1,
    description: "A leafy fern in a brass pot. Water it to see it bloom.",
    collection: "Greenhouse",
    rotate: false,
  },
  bench: {
    name: "Reading bench",
    price: 80,
    level: 1,
    w: 2,
    h: 1,
    description:
      "Turn the oak bench to fit your favorite corner and take a seat.",
    collection: "Cabin",
    rotate: true,
  },
  aquarium: {
    name: "Memory aquarium",
    price: 150,
    level: 1,
    w: 3,
    h: 1,
    description:
      "Watch the fish swim. Toggle their night light for a softer glow.",
    collection: "Night Lab",
    rotate: false,
  },
  nook: {
    name: "Reading nook",
    price: 300,
    level: 3,
    w: 2,
    h: 2,
    description:
      "A new 4 × 4 room with a bay window and flower box. Enter through the cottage’s left wall.",
    collection: "Cabin",
    rotate: false,
  },
};
export const placement = z.strictObject({
  id: z.enum(products),
  room: z.enum(["inside", "nook"]),
  x: z.int().min(0).max(7),
  y: z.int().min(0).max(5),
  active: z.boolean(),
  rotated: z.boolean(),
});
export type Placement = z.infer<typeof placement>;
export function size(p: Placement) {
  const { w, h } = catalog[p.id];
  return p.rotated ? { w: h, h: w } : { w, h };
}
