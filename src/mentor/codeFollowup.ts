import type { Memory, Reply } from "./coach";
import { examples } from "./codeExamples";
const checks = {
  "python:loop": {
    guess:
      /^(?:\d+|one|two|three|four|five|six|\d+\s+(?:times|numbers)|1(?: \d+)+|1 to \d+)$/,
    valid: /^(?:5|five|5 times|5 numbers|1 to 5|1 2 3 4 5)$/,
    explanation:
      "The loop with range(1, 6) prints 1 through 5 because the stopping value is excluded.",
    hint: "The second number is where the loop stops. What comes just before 6?",
  },
  "js:loop": {
    guess: /^(?:n\s*)?(?:<|<=|===?)\s*\d+$/,
    valid: /^(?:n\s*)?(?:<=\s*4|<\s*5)$/,
    explanation:
      "Both n <= 4 and n < 5 include 4. The next value, 5, ends the loop.",
    hint: "Try a comparison that stays true when n is 4 but becomes false at 5.",
  },
  list: {
    guess: /^(?:index )?(?:\d+|one|two|three|scores\[\d+\])$/,
    valid: /^(?:index )?(?:2|two|scores\[2\])$/,
    explanation:
      "The three positions are 0, 1 and 2. That makes scores[2] equal to 9.",
    hint: "The first index is 0. Count two more positions to find the last one.",
  },
};
export function codeFollowup(input: string, memory: Memory): Reply | undefined {
  const { topic } = memory;
  if (!memory.awaitingCode || !topic || !Object.hasOwn(examples, topic)) return;
  const key = topic.endsWith(":list") ? "list" : topic;
  if (!Object.hasOwn(checks, key)) return;
  const check = checks[key as keyof typeof checks];
  const answer = input
    .trim()
    .toLowerCase()
    .replace(/^(?:i think|i guess|maybe|probably|i believe)[, ]+/, "")
    .replace(
      /^(?:it(?: will| would| should|’ll|'ll)? (?:prints?|outputs?|displays?)|the (?:answer|output|index) (?:is|will be)|use|i would use)[: ]+/,
      "",
    )
    .replace(/[.?!]+$/, "")
    .replace(/`/g, "")
    .replace(/,?\s+and /g, " ")
    .replace(/,\s*|\s+/g, " ")
    .replace(/\s*(?:through|to|–|-)\s*(?=\d+$)/, " to ")
    .replace(/^from /, "")
    .trim();
  const reveal =
    /^(?:i don[’']?t know|show (?:me )?(?:the )?answer|tell me(?: the answer)?|(?:i )?give up|what(?:[’']s| is) the answer|idk|no idea|i.m not sure)$/.test(
      answer,
    );
  if (!reveal && !check.guess.test(answer)) return;
  const right = check.valid.test(answer);
  return {
    mood: right ? "cheer" : reveal ? "nod" : "curious",
    message: right
      ? "Exactly! " + check.explanation
      : reveal
        ? check.explanation
        : check.hint,
    code: examples[topic][0],
    memory: { topic, awaitingCode: !right && !reveal },
  };
}
