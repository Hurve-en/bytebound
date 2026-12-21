import { test, expect } from "vitest";
import { emptyLabs } from "../../src/labs/state";
import { courses } from "../../src/labs/content";
import { sequence } from "../../src/mentor/sequence";
import type { Plan } from "../../src/mentor/profile";
import type { Progress } from "../../src/mentor/path";

const profile: Plan = {
  version: 1,
  priority: "Full-stack",
  goals: ["Full-stack"],
  known: [],
  gaps: [],
  minutes: 20,
  days: 4,
  project: "Explore first",
  level: "New",
  subjects: ["JavaScript"],
};
function saved() {
  const state: Progress = {
    done: {},
    records: {},
    game: { learning: { recent: [] } },
  };
  return { ...state, labs: emptyLabs() };
}

test("explicit courses start immediately but inferred courses require prerequisites", () => {
  const s = saved();
  expect(sequence(profile, s).language).toBe("JavaScript");
  for (const q of courses.JavaScript) s.labs.done[q.id] = true;
  const plan = sequence(profile, s);
  expect(plan.language).toBeUndefined();
  expect(plan.solved).toBe(courses.JavaScript.length);
  expect(plan.complete).toBe(false);
  expect(sequence({ ...profile, level: "Comfortable" }, s).language).toBe(
    "SQL",
  );
});
test("priority retries outrank additional languages, never override a language-only plan", () => {
  const s = saved();
  s.game.learning.recent = [
    [1, "runtime"],
    [1, "output"],
  ];
  expect(sequence(profile, s).language).toBeUndefined();
  const single: Plan = {
    ...profile,
    priority: "Explore",
    goals: ["Explore"],
    project: "Data dashboard",
  };
  const plan = sequence(single, s);
  expect(plan.language).toBe("JavaScript");
  expect(plan.total).toBe(courses.JavaScript.length);
  for (const q of courses.JavaScript) s.labs.done[q.id] = true;
  expect(sequence(single, s).complete).toBe(true);
});
test("readiness and placement do not count as solved exercises", () => {
  const s = saved();
  const plan = sequence(
    { ...profile, level: "Comfortable", checks: ["pass", "pass", "pass"] },
    s,
  );
  expect(plan.solved).toBe(0);
  expect(plan.rows.filter((r) => r.note === "Familiar").length).toBeGreaterThan(
    0,
  );
});
