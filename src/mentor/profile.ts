import { z } from "zod";
import {
  goals,
  levels,
  projects,
  skills,
  fields,
} from "../../supabase/functions/_shared/options";
export { goals, levels, projects, skills, fields };
export type Field = (typeof fields)[number];
export const facts = z.strictObject({
  goals: z
    .array(z.enum(goals))
    .min(1)
    .max(goals.length)
    .refine((v) => new Set(v).size === v.length),
  level: z.enum(levels),
  known: z.array(z.enum(skills)).max(skills.length),
  gaps: z.array(z.enum(skills)).max(skills.length),
  project: z.enum(projects),
  minutes: z.number().int().min(0).max(240),
  days: z.number().int().min(0).max(7),
});
export const planSchema = facts
  .extend({
    version: z.literal(1),
    subjects: z
      .array(z.enum(["JavaScript", "SQL"]))
      .min(1)
      .max(2)
      .optional(),
    priority: z.enum(goals),
    checks: z
      .array(z.enum(["pass", "miss", "skip"]))
      .length(3)
      .optional(),
  })
  .refine((p) => p.goals.includes(p.priority));
export type Plan = z.infer<typeof planSchema>;
export type Draft = Partial<Plan>;
export function question(d: Draft) {
  if (d.goals && d.goals.length > 1 && !d.priority) return "priority";
  return fields.find((k) => d[k] === undefined);
}
export function describe(d: Draft, k: Field | "priority") {
  const v = d[k];
  if (k === "goals" && d.subjects)
    return [
      ...(d.priority === "Explore" ? [] : (d.goals ?? [])),
      ...d.subjects,
    ].join(" + ");
  if (v === 0) return "Flexible";
  if (k === "minutes") return v + " min";
  if (k === "days") return v + " days/week";
  return Array.isArray(v) ? v.join(", ") : String(v);
}
export const prompts = {
  goals: "Tell me what you want to build or study.",
  priority: "Which goal should we focus on first?",
  level: "How much Python have you written?",
  project: "Which project would you like to work toward?",
  minutes: "How many minutes fit into one session?",
  days: "How many days a week would you like to practice?",
};
