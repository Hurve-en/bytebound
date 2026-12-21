import { test, expect } from "vitest";
import { respond } from "../../src/mentor/dialogue";
import type { Player } from "../../src/mentor/Courses";
import type { Draft } from "../../src/mentor/profile";
import type { Memory } from "../../src/mentor/coach";
const state: Player = {
  done: {},
  records: {},
  pos: [0, 160],
  labs: { done: {}, drafts: {} },
  game: { mascot: "Byte", scenery: true, learning: { recent: [] } },
};
const saved: Draft = {
  goals: ["Python"],
  priority: "Python",
  known: [],
  gaps: [],
  level: "New",
  project: "Task tracker",
  minutes: 15,
  days: 3,
};
const ask = (text: string, draft: Draft = {}, memory: Memory = {}) =>
  respond(text, draft, state, false, memory);
test.each([
  ["what is bytebound", "coding coach"],
  ["what classes do you offer", "Courses"],
  ["can i learn javascript here", "JavaScript"],
  ["ano ba ang phyton", "programming language"],
  ["how do i join a course", "Courses"],
  ["how do i earn xp", "first clears"],
  ["what is the weather today", "coding and study"],
  ["will you teach me rust", "dedicated course"],
  ["why is my code wrong", "Which line"],
  ["how do i earn coins", "parcel"],
  ["where is my wallet", "header"],
  ["why did i get 0 xp", "Replays"],
  ["do you provide a certificate", "doesn’t issue"],
  ["how long will it take to learn Python", "finish date"],
  ["explain recursion", "base case"],
  ["what is a while loop", "condition"],
  ["what is a sql join", "matching pairs"],
  ["what is a JSON response", "double-quoted"],
  ["what is HTTP 404", "wasn’t found"],
  ["what is full stack", "front end"],
  ["how do i level up", "200 XP"],
  ["is it free", "guest"],
  ["di ko gets", "slow down"],
  ["I need help with Python", "kind of help"],
  ["what is Python generators", "not sure"],
])("read-only question across planning stages: %s", async (input, phrase) => {
  for (const draft of [
    {},
    { goals: saved.goals, priority: saved.priority },
    saved,
  ]) {
    const result = await ask(input, draft);
    expect(result.next).toBeUndefined();
    expect(result.message).toContain(phrase);
  }
});
test.each([
  "I solved it in 15 minutes",
  "I slept 2 hours",
  "my code runs 3 times",
  "please do not change my schedule to 2 hours",
  "I have only been learning for 3 days",
])("preserve schedule for %s", async (text) => {
  expect((await ask(text, saved)).next).toBeUndefined();
  const { minutes, ...partial } = saved;
  expect((await ask(text, partial)).next).toBeUndefined();
});
test("honor actual schedule requests and distinguish study questions", async () => {
  expect((await ask("Change to 20 minutes", saved)).next?.minutes).toBe(20);
  expect((await ask("what should i practice today?", saved)).message).toContain(
    "15-minute",
  );
  expect((await ask("what is my schedule?", saved)).message).toContain(
    "15 minutes",
  );
  expect((await ask("Gusto kong matuto ng Python")).next?.priority).toBe(
    "Python",
  );
  expect(
    (await ask("I'm not a beginner", { goals: ["Python"], priority: "Python" }))
      .next,
  ).toBeUndefined();
});
test("a clarification, a teaching example and a topic change keep their own context", async () => {
  const initial = await ask("xyz", saved);
  const repair = await ask("xyz", saved, initial.memory);
  expect(repair.message).toContain("Try a short request");
  const lesson = await ask("What is recursion?", saved);
  const example = await ask("yes", saved, lesson.memory);
  expect(example.message).toContain("countdown");
  expect((await ask("zero", saved, example.memory)).mood).toBe("cheer");
  expect(
    (await ask("show me the weather", saved, example.memory)).message,
  ).toContain("coding and study");
});

test("clarifying replies resolve locally in their own conversation", async () => {
  const question = await ask("I need help with Python");
  const snippet = await ask("an example", {}, question.memory);
  expect(snippet.code).toContain("print");
  const uncertain = await ask("huh?", saved);
  expect((await ask("the app", saved, uncertain.memory)).message).toContain(
    "coding coach",
  );
  expect((await ask("my plan", saved, uncertain.memory)).message).toContain(
    "15 minutes",
  );
  expect((await ask("why is Python popular?", saved)).message).toContain(
    "automation",
  );
  expect((await ask("Python vs JavaScript?", saved)).message).toContain(
    "browser",
  );
});
test("a goal and time together can switch courses without changing the prior plan", async () => {
  const next = await ask(
    "I want to learn JavaScript for 20 minutes daily",
    saved,
  );
  expect(next.next?.subjects).toEqual(["JavaScript"]);
  expect(next.next?.minutes).toBe(20);
  expect(saved.minutes).toBe(15);
});
test("a clarification can lead to a subject without selecting it as a new goal", async () => {
  const unknown = await ask("huh?");
  const clarification = await ask("coding concept", {}, unknown.memory);
  const answer = await ask("APIs", {}, clarification.memory);
  expect(answer.message).toContain("programs communicate");
  expect(answer.next).toBeUndefined();
  expect((await ask("I solved it in 15 minutes", saved)).message).toContain(
    "Nice work",
  );
});

test("an explanation during a code exercise does not turn the next answer into session length", async () => {
  const { minutes, ...draft } = saved;
  const loop = await ask("show a Python loop", draft);
  const explanation = await ask("explain that code", draft, loop.memory);
  const result = await ask("5", draft, explanation.memory);
  expect(result.mood).toBe("cheer");
  expect(result.next).toBeUndefined();
});
test("explicit preservation wins when a learner only mentions another goal", async () => {
  const result = await ask(
    "I want to learn SQL but don't change my plan",
    saved,
  );
  expect(result.next).toBeUndefined();
  expect(result.message).toContain("leave your plan");
});
