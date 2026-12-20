import { question, prompts, type Draft, type Field } from "./profile";
import { interpret } from "./interpret";
import { parseLocal } from "./parse";
import { requestedCourses } from "./route";
export type Turn = Field | "priority";
export type Mood = "wave" | "think" | "curious" | "cheer" | "nod";
const tips = {
  goals:
    "I’m unsure which skill to plan for. What would you like to build or study?",
  priority: "Which goal should come first? Type its name or number.",
  level:
    "How familiar are you with Python? You can say “new”, “some practice” or “comfortable”.",
  project:
    "What kind of project? Try a task tracker, chatbot, dashboard or web service. You can also say “skip”.",
  minutes: "How many minutes per session? Enter 1 to 240 or say “flexible”.",
  days: "How many days per week? Enter 1 to 7 or say “flexible”.",
};
export function promptFor(d: Draft, k: Turn) {
  if (k === "priority")
    return (
      "I found a few goals. Which should we focus on first? " +
      d.goals?.map((g, i) => i + 1 + ". " + g).join(" · ")
    );
  if (k === "level") {
    const intro = {
      "Full-stack":
        "Let’s connect the browser to a server. We’ll use Python for the server.",
      Backend: "We can work toward a web service in Python.",
      "AI engineering": "We can start with Python and working with data.",
      Cybersecurity: "We can practice Python and simulated APIs here.",
      Python: "Let’s find a comfortable starting point.",
      "API engineering": "We’ll practice requests and responses using Python.",
      Explore: "Let’s find a starting point.",
      Other:
        "That course isn’t available yet. I can help with shared foundations.",
    };
    return intro[d.priority ?? "Explore"] + " " + prompts.level;
  }
  if (k === "project")
    return (
      (d.level === "New" ? "We can start small. " : "") +
      "What would you like to build first? You can say “skip” if you’re exploring."
    );
  if (k === "minutes" && d.project && d.project !== "Explore first")
    return (
      "We can build toward a " +
      d.project.toLowerCase() +
      " one skill at a time. " +
      prompts.minutes
    );
  if (k === "days")
    return (
      (d.minutes ? d.minutes + " minutes per session. " : "") + prompts.days
    );
  return prompts[k];
}
export async function turn(text: string, k: Turn, d: Draft, ai: boolean) {
  const input = text
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, "");
  const skip = /^(skip|unsure|i don.t know|flexible|not sure)$/.test(input);
  if (k === "goals" && /^(hello|hi|hey|yo)( byte)?[!. ]*$/i.test(input))
    return {
      message:
        "Hey! I can organize your study plan. What are you working toward?",
      mood: "wave" as const,
    };
  const { data, note } =
    k === "priority"
      ? { data: {} as Draft, note: "" }
      : await interpret(text, k, ai);
  if (k === "priority") {
    const options = d.goals ?? [];
    const matches =
      parseLocal(input, "goals").goals?.filter((goal) =>
        options.includes(goal),
      ) ?? [];
    const ordinal = /^(?:the )?(first|second|third|fourth)(?: one)?$/.exec(
      input,
    );
    const index = ordinal
      ? ["first", "second", "third", "fourth"].indexOf(ordinal[1])
      : /^\d+$/.test(input)
        ? Number(input) - 1
        : -1;
    data.priority =
      options[index] ??
      options.find(
        (g) =>
          (matches.length === 1 && g === matches[0]) ||
          g.toLowerCase() === input,
      );
  }
  if (k === "goals") {
    const subjects = requestedCourses(input);
    // A classifier can mistake a named exclusion or previous skill for the goal.
    if (
      ai &&
      (subjects.length ||
        /\b(not|don.t|avoid|instead of|rather than|already|know|without)\b/.test(
          input,
        ))
    )
      data.goals = parseLocal(text, "goals").goals;
    if (subjects.length) {
      data.subjects = subjects;
      if (!data.goals || data.goals[0] === "Other") data.goals = ["Explore"];
    }
    if (input === "other") data.goals = ["Other"];
    if (skip) data.goals = ["Explore"];
  }
  if ((k === "minutes" || k === "days") && ai && !skip && /\d/.test(input))
    data[k] = parseLocal(input, k)[k];
  if (k === "level" && skip) data.level = "Unsure";
  if (k === "project" && skip) data.project = "Explore first";
  if (k === "minutes" && skip) data.minutes = 0;
  if (k === "days" && skip) data.days = 0;
  if (data[k] === undefined)
    return { message: tips[k], mood: "curious" as const };
  const next: Draft = { ...data, ...d, [k]: data[k] };
  next.known = [...new Set([...(d.known ?? []), ...(data.known ?? [])])].filter(
    (s) => !data.gaps?.includes(s),
  );
  next.gaps = [...new Set([...(d.gaps ?? []), ...(data.gaps ?? [])])].filter(
    (s) => !next.known?.includes(s),
  );
  if (k === "goals") {
    next.subjects = data.subjects;
    next.priority = data.goals?.length === 1 ? data.goals[0] : undefined;
    if (next.priority === "Explore" && next.subjects) {
      next.level ??= "Unsure";
      next.project ??= "Explore first";
    }
  }
  const field = question(next);
  const prefix = /unavailable|Offline/.test(note)
    ? "I’m using offline rules. "
    : k === "goals" && next.subjects
      ? "I’ll include " + next.subjects.join(" and ") + ". "
      : "";
  return {
    next,
    message:
      prefix +
      (field
        ? promptFor(next, field)
        : "I’ve organized your plan. You can review it now or ask me about the first exercise."),
    mood: field ? ("nod" as const) : ("cheer" as const),
  };
}
