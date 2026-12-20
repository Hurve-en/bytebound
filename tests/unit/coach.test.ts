import { test, expect, vi } from "vitest";
import { respond } from "../../src/mentor/dialogue";
import type { Player } from "../../src/mentor/Courses";
import { explain } from "../../supabase/functions/interpret/coach";
const state: Player = {
  done: {},
  records: {},
  pos: [0, 160],
  labs: { done: {}, drafts: {} },
  game: { mascot: "Mint", scenery: true, learning: { recent: [] } },
};
test("Coaching stays read-only and answers questions during planning", async () => {
  const before = JSON.stringify(state);
  const draft = (await respond("Python", {}, state, false, {})).next!;
  const a = await respond("Explain loops", draft, state, false, {});
  expect(a.next).toBeUndefined();
  const b = await respond("yes", draft, state, false, a.memory!);
  expect(b.message).toContain("three names");
  expect((await respond("3", draft, state, false, b.memory!)).mood).toBe(
    "cheer",
  );
  expect(JSON.stringify(state)).toBe(before);
});
test("Questions about another course don’t replace the goal", async () => {
  const draft = (
    await respond("SQL, 15 minutes, 3 days a week", {}, state, false, {})
  ).next!;
  expect(
    (await respond("What is Python?", draft, state, false, {})).next,
  ).toBeUndefined();
  expect(
    (await respond("Change to 900 minutes", draft, state, false, {})).next,
  ).toBeUndefined();
  expect(
    (await respond("Switch to JavaScript", draft, state, false, {})).next
      ?.subjects,
  ).toEqual(["JavaScript"]);
  expect(draft.subjects).toEqual(["SQL"]);
});
test("Optional tutor sends a single message and rejects unusable replies", async () => {
  const answer = (content: string) =>
    Response.json({ choices: [{ message: { content } }] });
  const mock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(answer("Try a small example."))
    .mockResolvedValueOnce(answer("https://example.com"));
  try {
    expect(await explain("fake", "Explain recursion")).toBe(
      "Try a small example.",
    );
    const payload = JSON.parse(String(mock.mock.calls[0][1]?.body));
    expect(payload.store).toBe(false);
    expect(payload.messages.map((m: { role: string }) => m.role)).toEqual([
      "system",
      "user",
    ]);
    await expect(explain("fake", "Hi")).rejects.toThrow();
  } finally {
    mock.mockRestore();
  }
});

test("Plan questions use real misses and distinguish days from counts", async () => {
  const draft = (
    await respond(
      "Python. I am new to Python. Task tracker, 20 minutes 4 days a week",
      {},
      state,
      false,
      {},
    )
  ).next!;
  const activity: Player = {
    ...state,
    game: {
      ...state.game,
      learning: {
        recent: [
          [0, "error"],
          [1, "error"],
        ],
      },
    },
  };
  expect(
    (await respond("How many days a week?", draft, activity, false, {}))
      .message,
  ).toContain("4 days");
  expect(
    (await respond("What should I review?", draft, activity, false, {}))
      .message,
  ).toContain("two recent attempts");
  expect(
    (await respond("How is my progress?", draft, activity, false, {})).message,
  ).toContain("solved 0");
});
import { checkExample } from "../../src/mentor/lessons";
test("Coach practice does not turn a decimal into a different integer", () => {
  expect(checkExample("14.", 1)).toBe(true);
  expect(checkExample("1.4", 1)).not.toBe(true);
});
