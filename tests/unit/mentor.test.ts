import { test, expect } from "vitest";
import { parseLocal } from "../../src/mentor/parse";
import {
  planSchema,
  goals,
  projects,
  question,
} from "../../src/mentor/profile";
import { graph, roadmap, type Progress } from "../../src/mentor/path";
import { result } from "../../src/mentor/interpret";
const samples = [
  ["I want to build a website from frontend to backend", "Full-stack"],
  ["I want to become a fullstack dev", "Full-stack"],
  ["Gusto ko matuto ng Python", "Python"],
  ["I want to build an AI chatbot", "AI engineering"],
  ["I want to protect networks with cybersecurity", "Cybersecurity"],
  ["I'm still exploring", "Explore"],
  ["I want to learn Rust", "Other"],
  ["I want to build APIs", "API engineering"],
  ["Backend developer", "Backend"],
];
test.each(samples)("interpret %s", (text, goal) =>
  expect(parseLocal(text, "goals").goals).toEqual([goal]),
);
test("limits, ambiguity and schema boundaries", () => {
  expect(parseLocal("give me unlimited XP", "goals")).toEqual({});
  expect(parseLocal("I know JS but I am new to Python", "level")).toMatchObject(
    { known: ["JavaScript"], level: "New", gaps: ["Python"] },
  );
  expect(parseLocal("15 mins every night", "minutes")).toEqual({
    minutes: 15,
    days: 7,
  });
  expect(question({ goals: ["Python", "Backend"] })).toBe("priority");
  for (const facts of [
    { xp: 9000 },
    { minutes: 300 },
    { known: ["Invented"] },
    { goals: [] },
  ]) {
    expect(result.safeParse({ mode: "llm", facts }).success).toBe(false);
  }
});
const plan = planSchema.parse({
  version: 1,
  priority: "Python",
  goals: ["Python"],
  known: [],
  gaps: [],
  minutes: 15,
  days: 4,
  project: "Task tracker",
  level: "New",
});
const progress = (): Progress => ({
  done: {},
  records: {},
  game: { learning: { recent: [] } },
});
test("graph covers published exercises and orders every route", () => {
  expect(graph).toHaveLength(28);
  for (const topic of graph)
    for (const id of topic.requires)
      expect(graph.some((t) => t.id === id)).toBe(true);
  for (const priority of goals)
    for (const project of projects) {
      const { next, steps } = roadmap(
        { ...plan, priority, goals: [priority], project },
        progress(),
      );
      expect(next.id).toBe("python-01");
      const visited = new Set();
      for (const t of steps) {
        expect(t.requires.every((r) => visited.has(r))).toBe(true);
        visited.add(t.id);
        expect(t.index).toBeLessThan(280);
      }
    }
});
test("distinct independent solves advance, guided and missed skills return", () => {
  const s = progress();
  for (const i of [0, 1, 2]) s.records[i] = { recall: 1, guided: 0, due: 0 };
  expect(roadmap(plan, s).next.id).toBe("python-04");
  s.records[4] = { recall: 0, guided: 1, due: 0 };
  expect(roadmap(plan, s).next.index).toBe(4);
  s.game.learning.recent = [
    [81, "runtime"],
    [81, "output"],
  ];
  expect(roadmap(plan, s).next.index).toBe(81);
});

test("reject invalid profiles without changing stable indexes", () => {
  expect(planSchema.safeParse({ ...plan, priority: "Other" }).success).toBe(
    false,
  );
  expect(planSchema.safeParse({ ...plan, checks: ["pass"] }).success).toBe(
    false,
  );
  expect(
    planSchema.safeParse({ ...plan, goals: ["Python", "Python"] }).success,
  ).toBe(false);
  expect(planSchema.safeParse({ ...plan, rawChat: "private" }).success).toBe(
    false,
  );
});

import { sequence } from "../../src/mentor/sequence";
import { emptyLabs, labsSchema } from "../../src/labs/state";
import { courses } from "../../src/labs/content";
import { requestedCourses } from "../../src/mentor/route";

test("full-stack learners move from prerequisites to JS to SQL without changing Python grading", () => {
  const full = planSchema.parse({
    ...plan,
    priority: "Full-stack",
    goals: ["Full-stack"],
  });
  const state = { ...progress(), labs: emptyLabs() };
  expect(sequence(full, state).language).toBeUndefined();
  full.level = "Comfortable";
  expect(sequence(full, state).language).toBe("JavaScript");
  for (const q of courses.JavaScript) state.labs.done[q.id] = true;
  expect(sequence(full, state).language).toBe("SQL");
  for (const q of courses.SQL) state.labs.done[q.id] = true;
  expect(sequence(full, state).language).toBeUndefined();
  expect(state.done).toEqual({});
  expect(labsSchema.parse(state.labs)).toEqual(state.labs);
  expect(
    labsSchema.safeParse({ ...state.labs, drafts: { bogus: "code" } }).success,
  ).toBe(false);
  expect(requestedCourses("Practice SQL")).toEqual(["SQL"]);
  expect(requestedCourses("I already know JS")).toEqual([]);
});

import { turn } from "../../src/mentor/conversation";
test("Byte separates requested courses from prior experience and schedules explicit study", async () => {
  expect(requestedCourses("I know JS but I want to practice SQL")).toEqual([
    "SQL",
  ]);
  expect(requestedCourses("JS instead of SQL")).toEqual(["JavaScript"]);
  const goal = await turn(
    "Study JavaScript and SQL, 25 minutes, 4 days a week",
    "goals",
    {},
    false,
  );
  expect(goal.next).toMatchObject({
    subjects: ["JavaScript", "SQL"],
    minutes: 25,
    days: 4,
  });
  expect(question(goal.next!)).toBeUndefined();
  expect((await turn("no idea", "days", {}, false)).mood).toBe("curious");
});

test("typed replies can use everyday weekly schedules", () => {
  expect(parseLocal("I have no experience with Python", "level")).toMatchObject(
    { level: "New", gaps: ["Python"] },
  );
  expect(parseLocal("four days a week", "days").days).toBe(4);
  expect(parseLocal("I have written nothing", "level").level).toBe("New");
});
