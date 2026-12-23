import { placement } from "./catalog";
import { layoutError } from "./placement";
import { z } from "zod";
import type { Place } from "./grid";

export const homeSchema = z.strictObject({
  layout: z
    .array(placement)
    .max(4)
    .refine((p) => !layoutError(p))
    .optional(),
  palette: z.int().min(0).max(2),
  light: z.boolean(),
  porch: z.boolean(),
  asleep: z.boolean(),
  watered: z.boolean(),
});
export type House = z.infer<typeof homeSchema>;
export function starterHouse(): House {
  return { palette: 0, light: true, porch: true, asleep: true, watered: false };
}
export type Scene = House & {
  place: Place;
  time: number;
  motion: boolean;
  x: number;
  y: number;
  walking: boolean;
  left: boolean;
  seated: boolean;
  resting: boolean;
};
