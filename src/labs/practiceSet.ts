import type { Difficulty, Lesson } from "./content";
import { pythonLiteral } from "./pythonLiteral";
type Row = [string, string, string, string, string, ...[unknown, unknown][]];

export function practiceSet(
  prefix: "py" | "api",
  difficulty: Difficulty,
  rows: Row[],
): Lesson[] {
  return rows.map(([name, title, prompt, body, why, ...cases]) => ({
    id: prefix + "_" + name,
    difficulty,
    title,
    why,
    cases,
    prompt:
      "Define " +
      name +
      "(x). " +
      prompt +
      " Return the result without printing." +
      (cases.some(([, v]) => Array.isArray(v))
        ? " Use lists for bracketed results."
        : ""),
    example: cases
      .slice(0, 2)
      .map(
        ([input, output]) =>
          name + "(" + pythonLiteral(input) + ") → " + pythonLiteral(output),
      )
      .join("\n"),
    answer:
      "def " + name + "(x):\n    " + body.trim().replaceAll("\n", "\n    "),
  }));
}
