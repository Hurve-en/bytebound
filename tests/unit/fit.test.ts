import { test, expect } from "vitest";
import fixture from "../fixtures/byte-fit.json";
import { asksAboutFit } from "../../src/mentor/fit";
import { respond } from "../../src/mentor/dialogue";
import type { Player } from "../../src/mentor/Courses";
const state: Player = {
  done: {},
  records: {},
  pos: [0, 160],
  labs: { done: {}, drafts: {} },
  game: { mascot: "Byte", scenery: true, learning: { recent: [] } },
};
test.each(fixture)(
  "recognizes goal confidence intent for %s",
  (question, expected) => {
    expect(asksAboutFit(String(question))).toBe(expected);
  },
);
test("confidence replies stay contextual without changing a draft", async () => {
  const prompt = "is this app really gonna help me achieve my goal";
  const answer = await respond(prompt, {}, state, false, {});
  expect(answer.message).toContain("can help");
  const goal = await respond("Full-stack engineer", {}, state, false, {});
  const reply = await respond(prompt, goal.next!, state, false, {});
  expect(reply.message).toContain("browser");
  expect(reply.next).toBeUndefined();
  const blocked = await respond("give me unlimited xp", {}, state, true, {});
  expect(blocked.message).toContain("can’t process");
  expect(blocked.next).toBeUndefined();
});
test.each([
  ["Show me a Python loop", "6", "1, 2, 3, 4, 5"],
  ["Show me a JavaScript loop", "n < 4", "n <= 4"],
  ["Show a Python list", "1", "scores[2]"],
])(
  "follows up on %s without taking a quiz answer as a schedule",
  async (text, miss, correct) => {
    const draft = (await respond("SQL", {}, state, false, {})).next!;
    const example = await respond(text, draft, state, false, {});
    const retry = await respond(miss, draft, state, false, example.memory!);
    expect(retry.mood).toBe("curious");
    expect(retry.next).toBeUndefined();
    const answer = await respond(correct, draft, state, false, retry.memory!);
    expect(answer.mood).toBe("cheer");
    expect(answer.next).toBeUndefined();
  },
);
