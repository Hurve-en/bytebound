import { z } from "zod";
import { languages, courses } from "./content";
const id = z.enum(languages.flatMap((l) => courses[l].map((q) => q.id)));
export const labsSchema = z.strictObject({
  done: z.partialRecord(id, z.literal(true)),
  drafts: z.partialRecord(id, z.string().max(5000)),
  active: z.enum(languages).optional(),
  last: id.optional(),
  positions: z.partialRecord(z.enum(languages), id).optional(),
});
export type Labs = z.infer<typeof labsSchema>;
export const emptyLabs = (): Labs => ({ done: {}, drafts: {} });
