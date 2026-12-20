import { expect, test } from "vitest";
import { parseLocal } from "../../src/mentor/parse";
import { turn } from "../../src/mentor/conversation";
import { requestedCourses } from "../../src/mentor/route";

test("Byte separates experience, exclusions and course order", async () => {
  expect(
    parseLocal(
      "I know Python but want to be a backend engineer, not AI",
      "goals",
    ).goals,
  ).toEqual(["Backend"]);
  expect(requestedCourses("SQL and JS instead of Python")).toEqual([
    "SQL",
    "JavaScript",
  ]);
  expect(
    requestedCourses("I already know JavaScript and want to study SQL"),
  ).toEqual(["SQL"]);
  expect(
    (await turn("I don't want SQL", "goals", {}, false)).next,
  ).toBeUndefined();
  expect(parseLocal("Practice Python", "goals")).toEqual({ goals: ["Python"] });
  expect(parseLocal("I am not comfortable with Python", "level")).toMatchObject(
    { level: "Unsure", gaps: ["Python"] },
  );
});

test("Byte asks for one unambiguous goal and accepts an ordinal", async () => {
  const draft = {
    goals: ["Backend", "AI engineering"] as ["Backend", "AI engineering"],
  };
  expect(
    (await turn("AI and backend", "priority", draft, false)).next,
  ).toBeUndefined();
  expect(
    (await turn("the second one", "priority", draft, false)).next?.priority,
  ).toBe("AI engineering");
});

test("Byte recognizes time phrases without truncating invalid numbers", async () => {
  expect(parseLocal("half an hour on weekdays", "minutes")).toEqual({
    minutes: 30,
    days: 5,
  });
  expect(parseLocal("an hour twice a week", "minutes")).toEqual({
    minutes: 60,
    days: 2,
  });
  for (const invalid of [
    "-5 min",
    "1.5 hours",
    "0",
    "241",
    "20 to 40 minutes",
    "10 minuteslater",
  ])
    expect((await turn(invalid, "minutes", {}, false)).next).toBeUndefined();
  for (const invalid of ["-2 days", "0 days", "8 days", "11 days", "2.5 days"])
    expect((await turn(invalid, "days", {}, false)).next).toBeUndefined();
  expect((await turn("Flexible", "days", {}, false)).next?.days).toBe(0);
});
