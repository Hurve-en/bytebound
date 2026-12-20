import { test, expect, vi } from "vitest";
import { classify, extract } from "../../supabase/functions/interpret/model.ts";
import cases from "../fixtures/mentor-goals.json";
import holdout from "../fixtures/mentor-holdout.json";

test("out-of-domain examples decline before vector matching", async () => {
  const embed = vi.fn();
  for (const [text, label] of [...cases, ...holdout]) {
    if (label === null) expect(await classify(text, embed)).toEqual({});
  }
  expect(embed).not.toHaveBeenCalled();
});
test("ambiguous technical goals do not break ties arbitrarily", async () => {
  expect(await classify("software", async () => [1])).toEqual({});
});
test("the LLM receives a separate untrusted reply, strict schema and no conversation history", async () => {
  const text = "I can study 30 minutes per day";
  const content = JSON.stringify({
    goals: [],
    known: [],
    gaps: [],
    level: null,
    project: null,
    minutes: 30,
    days: 7,
  });
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({ choices: [{ message: { content } }] }),
    );
  try {
    expect(await extract("fake-key", "minutes", text)).toEqual({
      minutes: 30,
      days: 7,
    });
    const payload = JSON.parse(request.mock.calls[0][1].body);
    expect(payload.store).toBe(false);
    expect(payload.messages).toHaveLength(2);
    expect(payload.messages[1]).toEqual({ role: "user", content: text });
    expect(payload.response_format.json_schema.strict).toBe(true);
  } finally {
    request.mockRestore();
  }
});
