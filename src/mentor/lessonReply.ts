import type { Memory, Reply } from "./coach";
import { concepts } from "./lessons";
const general = new Set<RegExp>(
  concepts
    .map(([pattern]) => pattern)
    .filter((pattern) =>
      ["python", "javascript", "sql", "api"].some((name) => pattern.test(name)),
    ),
);
export function lessonReply(
  s: string,
  memory: Memory,
  topic?: string,
): Reply | undefined {
  const example =
    /example|quiz me|test me|show me|try one|^(sure|please)|^yes\b/.test(s);
  const find = (t: string) => {
    const specific = concepts.findIndex(
      ([re]) => !general.has(re) && re.test(t),
    );
    return specific >= 0 ? specific : concepts.findIndex(([re]) => re.test(t));
  };
  const match = find(s);
  const index =
    match >= 0
      ? match
      : /^(?:explain(?: it| that| again)?|tell me more|(?:give|show) me (?:an |another )?example|example|yes|sure|please|try one|quiz me|test me)[?.! ]*$/.test(
            s,
          )
        ? (memory.concept ?? find(topic ?? ""))
        : -1;
  if (
    match >= 0 &&
    general.has(concepts[match][0]) &&
    /^(?:what is|what are|explain|tell me about) (?:javascript|python|sql|js|sqlite|http|api) (?:[a-z]+ )*[a-z]+[?.!]*$/.test(
      s,
    ) &&
    !/\b(?:loops?|lists?|variables?|functions?|arrays?|dictionaries|conditionals?|queries|endpoints?|programming|language)\b/.test(
      s,
    )
  )
    return;
  if (index >= 0 && (example || match >= 0 || /explain|tell me more/.test(s))) {
    const item = concepts[index];
    return {
      message: item[example ? 2 : 1] + (example ? "" : " Want an example?"),
      mood: example ? "curious" : "nod",
      memory: { concept: index, quiz: example },
    };
  }
}
