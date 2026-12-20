import { topics } from "../catalog";
import type { Plan } from "./profile";
// Stable topic IDs keep the graph independent of exercise ordering.
const P = (n: number) => "python-" + String(n).padStart(2, "0");
const A = (n: number) => "api-" + String(n).padStart(2, "0");
const deps: Record<string, string[]> = {
  [P(1)]: [],
  [P(2)]: [P(1)],
  [P(3)]: [P(1)],
  [P(4)]: [P(1)],
  [P(5)]: [P(1)],
  [P(6)]: [P(5)],
  [P(7)]: [P(5)],
  [P(8)]: [P(5)],
  [P(9)]: [P(4), P(5)],
  [P(10)]: [P(9)],
  [P(11)]: [P(10)],
  [P(12)]: [P(10)],
  [P(13)]: [P(10)],
  [P(14)]: [P(13)],
  [P(15)]: [P(10)],
  [P(16)]: [P(9)],
  [A(1)]: [P(8), P(10)],
  [A(2)]: [A(1), P(11)],
  [A(3)]: [A(1)],
  [A(4)]: [A(1)],
  [A(5)]: [A(4)],
  [A(6)]: [A(1)],
  [A(7)]: [A(2), A(6)],
  [A(8)]: [A(2), A(3)],
  [A(9)]: [A(7), P(15)],
  [A(10)]: [A(4), A(2)],
  [A(11)]: [A(10)],
  [A(12)]: [A(11), A(6)],
};
export const graph = topics.map((t, i) => ({
  ...t,
  start: i * 10,
  requires: deps[t.id],
  language: "Python",
  minutes: i < 4 ? 5 : 10,
  difficulty: i < 4 ? "Intro" : i < 16 ? "Core" : "Applied",
  published: true,
}));
export const probes = [P(1), P(9), P(10)].map((id) =>
  graph.find((t) => t.id === id)!,
);
export type Progress = {
  records: Record<number, { recall: number; guided: number; due: number }>;
  done: Record<number, boolean>;
  game: { learning: { recent: [number, string][] } };
};
const career = {
  "Full-stack": A(8),
  Backend: A(12),
  "AI engineering": P(16),
  Cybersecurity: A(5),
  Python: P(12),
  "API engineering": A(12),
  Explore: P(10),
  Other: P(10),
};
const project = {
  "Task tracker": A(8),
  Chatbot: A(7),
  "Data dashboard": P(16),
  "Web service": A(10),
  "Explore first": "",
};
export function roadmap(plan: Plan, state: Progress) {
  const route = new Set<string>();
  function visit(id: string) {
    if (!id || route.has(id)) return;
    deps[id].forEach(visit);
    route.add(id);
  }
  visit(P(10));
  visit(project[plan.project]);
  visit(career[plan.priority]);
  const known = new Set<string>();
  if (plan.level === "Comfortable")
    [1, 4, 5, 9, 10].forEach((n) => known.add(P(n)));
  (
    ["Variables", "Conditions", "Lists", "Loops", "Functions", "APIs"] as const
  ).forEach((tag, i) => {
    const id = [P(1), P(4), P(5), P(9), P(10), A(1)][i];
    if (plan.known.includes(tag)) known.add(id);
    if (plan.gaps.includes(tag)) known.delete(id);
  });
  plan.checks?.forEach((v, i) => {
    if (v === "pass") known.add(probes[i].id);
    if (v === "miss") known.delete(probes[i].id);
  });
  const steps = [...route].map((id) => {
    const t = graph.find((t) => t.id === id)!;
    const ids = t.items.map((_, i) => t.start + i);
    const earned = ids.filter((i) => state.records[i]?.recall).length;
    const misses = state.game.learning.recent.filter(([i]) => ids.includes(i));
    const guided = ids.find(
      (i) => state.records[i]?.guided && !state.records[i]?.recall,
    );
    const review = ids.find(
      (i) => state.records[i]?.due > 0 && state.records[i].due <= Date.now(),
    );
    const support = misses.length >= 2;
    const ready =
      !support && guided === undefined && (earned >= 3 || known.has(id));
    const index = support
      ? misses[0][0]
      : (guided ??
        review ??
        ids.find((i) => !state.done[i]) ??
        ids.find((i) => !state.records[i]?.recall) ??
        t.start);
    return { ...t, index, ready, earned, support, guided, review };
  });
  const next =
    steps.find((s) => s.support) ??
    steps.find((s) => s.guided !== undefined) ??
    steps.find((s) => !s.ready) ??
    steps.find((s) => s.review !== undefined) ??
    steps.at(-1)!;
  const reason = next.support
    ? "Two recent misses here. Retry a missed exercise, or choose an earlier topic."
    : next.guided !== undefined
      ? "You used a guide here. Try retrieving the answer independently."
      : next.review !== undefined
        ? "This topic is due for a refresher."
        : next.ready
          ? "Your milestones are covered. Try another application for practice."
          : "This is the first skill on your path that still needs independent practice.";
  return { steps, next, reason };
}
