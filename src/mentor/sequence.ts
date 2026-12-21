import { courses, type Language } from "../labs/content";
import type { Labs } from "../labs/state";
import { roadmap, type Progress } from "./path";
import type { Plan } from "./profile";

function courseOrder(plan: Plan, focused: boolean) {
  const names = new Set<Language>(plan.subjects);
  if (!focused) {
    if (plan.priority === "Full-stack") names.add("JavaScript");
    if (
      ["Full-stack", "Backend", "AI engineering"].includes(plan.priority) ||
      plan.project === "Data dashboard"
    )
      names.add("SQL");
  }
  return [...names];
}

export function sequence(plan: Plan, state: Progress & { labs: Labs }) {
  const path = roadmap(plan, state);
  const focused = plan.priority === "Explore" && !!plan.subjects?.length;
  const related = courseOrder(plan, focused);
  const milestones = focused ? [] : path.steps;
  const boundary = milestones.findIndex((t) => t.id === "python-10") + 1;
  const rows = milestones.map((t) => ({
    name: t.name,
    course: t.id.startsWith("api-") ? "API Engineering" : "Python",
    target: t.index as number | Language,
    exercise: undefined as string | undefined,
    solved: t.items.filter((_, i) => state.done[t.start + i]).length,
    total: t.items.length,
    note: t.support
      ? "Retry"
      : t.guided !== undefined
        ? "Recall"
        : t.ready && t.earned < 3
          ? "Familiar"
          : t.difficulty,
  }));
  // Only named subjects may jump the prerequisite queue. Keep inferred
  // courses (e.g. SQL on a full-stack plan) after Python functions.
  const labs = related.map((name) => ({
    name,
    course: "Practice",
    target: name,
    exercise: courses[name].find((q) => !state.labs.done[q.id])?.id,
    solved: courses[name].filter((q) => state.labs.done[q.id]).length,
    total: courses[name].length,
    note: name === "SQL" ? "SQLite" : "JavaScript",
  }));
  const explicit = new Set(plan.subjects);
  rows.splice(boundary, 0, ...labs.filter((l) => !explicit.has(l.target)));
  rows.unshift(...labs.filter((l) => explicit.has(l.target)));
  const unlocked =
    boundary > 0 && milestones.slice(0, boundary).every((t) => t.ready);
  const retry = path.next.support || path.next.guided !== undefined;
  const language =
    focused || !retry
      ? labs.find((l) => l.exercise && (explicit.has(l.target) || unlocked))
          ?.target
      : undefined;
  const task =
    language && courses[language].find((q) => !state.labs.done[q.id]);
  const solved = rows.reduce((n, r) => n + r.solved, 0);
  const total = rows.reduce((n, r) => n + r.total, 0);
  return {
    ...path,
    related,
    language,
    task,
    rows,
    focused,
    solved,
    total,
    complete: total > 0 && solved === total,
  };
}
