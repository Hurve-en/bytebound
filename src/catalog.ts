import legacy from "../content/legacy-v3.json";
import challenges from "../content/bosses.json";
import { z } from "zod";
const lesson = z
  .object({
    title: z.string(),
    answer: z.string(),
    brief: z.array(z.tuple([z.string(), z.string()])),
    prompt: z.string(),
    out: z.string(),
    why: z.string(),
    valueType: z.enum(["str", "int", "float", "bool", "NoneType"]).optional(),
    instanceClass: z.literal("Task").optional(),
    rule: z.string(),
    cases: z.array(z.tuple([z.string(), z.json()])).optional(),
    numericResult: z.boolean().optional(),
    lambdaCases: z
      .array(z.object({ args: z.array(z.json()), expected: z.json() }))
      .min(2)
      .optional(),
  })
  .passthrough();
const topic = z.object({
  id: z.string(),
  version: z.number().int(),
  name: z.string(),
  items: z
    .array(lesson.extend({ id: z.string(), variation: lesson.optional() }))
    .length(10),
});
const files = import.meta.glob("../content/{python,api}/*.json", {
  eager: true,
  import: "default",
});
const ordered = Object.values(files)
  .map((t) => topic.parse(t))
  .sort(
    (a, b) => legacy.indexOf(a.items[0].id) - legacy.indexOf(b.items[0].id),
  );
const ids = ordered.flatMap((t) => t.items.map((q) => q.id));
if (
  new Set(ids).size !== ids.length ||
  ids.length !== legacy.length ||
  ids.some((id, i) => legacy[i] !== id)
)
  throw new Error("Exercise IDs do not match the save compatibility map.");
export const topics = ordered;
export const bosses = z.array(lesson).length(2).parse(challenges);
export type Lesson = z.infer<typeof lesson>;
