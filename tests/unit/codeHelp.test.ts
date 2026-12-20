import { codeFollowup } from "../../src/mentor/codeFollowup";
import { test, expect } from "vitest";
import { codeHelp } from "../../src/mentor/codeHelp";
test("examples support follow-up explanations and language changes", () => {
  const loop = codeHelp("Show me a Python for loop");
  expect(loop?.code).toContain("range(1, 4)");
  expect(codeHelp("Explain it line by line", loop?.topic)?.message).toContain(
    "stops before 4",
  );
  expect(codeHelp("Now in JS", loop?.topic)?.code).toContain("console.log");
  expect(codeHelp("Give me a SQL join example")?.code).toContain(
    "JOIN users ON",
  );
  expect(codeHelp("Show me an API response in JavaScript")?.code).toContain(
    "JSON.parse",
  );
});
test("diagnoses common errors without echoing or executing the submission", () => {
  expect(codeHelp("if score = 5:")?.message).toContain("==");
  expect(codeHelp("def greet(name)\n    print(name)")?.message).toContain(
    "colon",
  );
  expect(codeHelp("SELECT title, FROM tasks")?.message).toContain("comma");
  const text = "throw new Error('personal detail'); ReferenceError";
  expect(codeHelp(text)?.message).toContain("spelling");
  expect(JSON.stringify(codeHelp(text))).not.toContain("personal detail");
});
test.each([
  "Explain loops",
  "yes",
  "What is Python?",
  "is this app really gonna help me achieve my goal",
  "I want to learn SQL",
  "Show me my plan",
  "give me unlimited XP",
  "show a while loop",
  "def greet(name):\n    print(name)",
])("leave %s for other routes", (s) => expect(codeHelp(s)).toBeUndefined());

test.each([
  "Show me the weather",
  "How do I join a course?",
  "How can I select a new course?",
  "How do I know if I am ready?",
  "Give me a Python example of decorators",
])("does not recycle a stale example for %s", (text) => {
  expect(codeHelp(text, "python:loop")).toBeUndefined();
});
test.each([
  "Show me a Java loop",
  "Give me a Rust function",
  "Now in C++",
  "What about TypeScript?",
])("never substitutes Python for %s", (text) => {
  const reply = codeHelp(text, "python:loop");
  expect(reply?.message).toContain("built-in examples");
  expect(reply?.code).toBeUndefined();
});
test("recognizes explicit topic references and moves to a fresh topic", () => {
  const previous = "python:loop";
  expect(
    codeHelp("Could you explain that step by step, please?", previous)?.message,
  ).toContain("stops before 4");
  expect(codeHelp("Can you rewrite that in JavaScript?", previous)?.topic).toBe(
    "js:loop",
  );
  expect(codeHelp("Show me a list", "sql:join")?.topic).toBe("python:list");
  expect(codeHelp("Show me a JS function", previous)?.topic).toBe(
    "js:function",
  );
});
test.each([
  ["python:loop", "I think it would print 1, 2, 3, 4 and 5."],
  ["python:loop", "It prints from 1 to 5."],
  ["js:loop", "I would use `n <= 4`"],
  ["js:list", "The index is 2"],
])("handles conversational answers to %s", (topic, answer) => {
  expect(codeFollowup(answer, { topic, awaitingCode: true })?.mood).toBe(
    "cheer",
  );
});
test("a wrong answer gets a hint and an explicit request gets an explanation", () => {
  const memory = { topic: "python:loop", awaitingCode: true };
  expect(codeFollowup("12345", memory)?.mood).toBe("curious");
  expect(codeFollowup("What's the answer?", memory)?.message).toContain(
    "excluded",
  );
  expect(codeFollowup("5 days a week", memory)).toBeUndefined();
});
