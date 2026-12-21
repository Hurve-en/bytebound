import { z } from "zod";
import { challenges as courses, type Track } from "./challenges";
const languages = Object.keys(courses) as Track[];
const id = z.enum(languages.flatMap((l) => courses[l].map((q) => q.id)));
export const labsSchema = z.strictObject({
  done: z.partialRecord(id, z.literal(true)),
  guided: z.partialRecord(id, z.literal(true)).optional(),
  drafts: z.partialRecord(id, z.string().max(5000)),
  active: z.enum(languages).optional(),
  last: id.optional(),
  positions: z.partialRecord(z.enum(languages), id).optional(),
});
export type Labs = z.infer<typeof labsSchema>;
export const emptyLabs = (): Labs => ({ done: {}, drafts: {} });
