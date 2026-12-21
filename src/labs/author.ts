import type { Difficulty, Lesson } from "./content";

export type JSRow = [
  string,
  Difficulty,
  string,
  string,
  string,
  string,
  ...[unknown, unknown][],
];
export type SQLRow = [
  string,
  Difficulty,
  string,
  string,
  string,
  string,
  unknown[][],
];

export function jsTopic(topic: string, rows: JSRow[]): Lesson[] {
  return rows.map(([name, difficulty, title, prompt, fn, why, ...cases]) => {
    const asynchronous = fn.trimStart().startsWith("async");
    return {
      id: "js-" + name,
      topic,
      difficulty,
      title,
      why,
      cases,
      asynchronous,
      answer: "const " + name + " = " + fn + ";",
      prompt:
        "Define " +
        name +
        " with one argument. " +
        (asynchronous ? "Return a Promise. " : "") +
        prompt,
      example: cases
        .slice(0, 2)
        .map(
          ([input, output]) =>
            (asynchronous ? "await " : "") +
            name +
            "(" +
            JSON.stringify(input) +
            ") → " +
            JSON.stringify(output),
        )
        .join("\n"),
    };
  });
}

export function sqlTopic(topic: string, rows: SQLRow[]): Lesson[] {
  return rows.map(
    ([key, difficulty, title, prompt, answer, why, expected]) => ({
      id: "sql-" + key,
      topic,
      difficulty,
      title,
      prompt,
      answer,
      why,
      relational: true,
      example: "Expected rows → " + JSON.stringify(expected),
    }),
  );
}
