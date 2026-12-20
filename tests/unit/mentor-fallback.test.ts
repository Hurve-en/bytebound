import { test, expect, vi, afterEach } from "vitest";
import { interpret } from "../../src/mentor/interpret";
const invoke = vi.hoisted(() => vi.fn());
vi.mock("../../src/cloud/client", () => ({ cloud: { functions: { invoke } } }));
afterEach(() => {
  vi.unstubAllGlobals();
  invoke.mockReset();
});
test("opt-out and offline never transmit answers", async () => {
  vi.stubGlobal("navigator", { onLine: true });
  await interpret("Python", "goals", false);
  vi.stubGlobal("navigator", { onLine: false });
  await interpret("Python", "goals", true);
  expect(invoke).not.toHaveBeenCalled();
});
test("reject unsafe outputs and recover from errors", async () => {
  vi.stubGlobal("navigator", { onLine: true });
  invoke
    .mockResolvedValueOnce({ data: { mode: "llm", facts: { xp: 1000 } } })
    .mockRejectedValueOnce(Error("timeout"));
  for (let i = 0; i < 2; i++) {
    const r = await interpret("Python", "goals", true);
    expect(r.data).toEqual({ goals: ["Python"] });
    expect(r.note).toMatch(/unavailable/);
  }
});
test("only the current field and reply cross the boundary", async () => {
  vi.stubGlobal("navigator", { onLine: true });
  invoke.mockResolvedValueOnce({
    data: { mode: "llm", facts: { goals: ["AI engineering"], days: 4 } },
  });
  const text = "Train models four days per week";
  expect((await interpret(text, "goals", true)).data.days).toBe(4);
  expect(invoke.mock.calls[0][1].body).toEqual({ text, field: "goals" });
});

import { askCoach } from "../../src/mentor/askCoach";
test("No history or plan is sent to the optional tutor, and invalid output never reaches chat", async () => {
  vi.stubGlobal("navigator", { onLine: false });
  expect(await askCoach("What is recursion?")).toBeUndefined();
  expect(invoke).not.toHaveBeenCalled();
  vi.stubGlobal("navigator", { onLine: true });
  invoke
    .mockResolvedValueOnce({
      data: { mode: "coach", message: "Try a smaller input." },
    })
    .mockResolvedValueOnce({
      data: { mode: "coach", message: "Untrusted", xp: 200 },
    })
    .mockResolvedValueOnce({ error: new Error("rate limited") });
  expect((await askCoach("What is recursion?"))?.message).toBe(
    "Try a smaller input.",
  );
  expect(invoke.mock.calls[0][1].body).toEqual({
    field: "coach",
    text: "What is recursion?",
  });
  expect(await askCoach("explain")).toBeUndefined();
  expect(await askCoach("again")).toBeUndefined();
});
