import { courses, type Difficulty, type Lesson } from "./content";
import { pilots } from "./pilots";
import type { Labs } from "./state";

import { pythonPractice } from "./pythonPractice";
import { apiPractice } from "./apiPractice";

export type Track = keyof typeof challenges;
export const tiers = [
  "Easy",
  "Medium",
  "Hard",
  "Extreme",
  "Nightmare",
] as const;
export type CoreTrack = keyof typeof pilots;
function bank(track: CoreTrack, extra: Lesson[]) {
  const lessons = [...pilots[track], ...extra];
  return tiers.flatMap((level) =>
    lessons.filter((q) => q.difficulty === level),
  );
}
export const challenges = {
  Python: bank("Python", pythonPractice),
  "API Engineering": bank("API Engineering", apiPractice),
  ...courses,
};
export function courseProgress(
  track: Track,
  state: { done: Record<number, unknown>; labs: Labs },
) {
  const offset = track === "Python" ? 0 : 160;
  const regular =
    track === "Python" ? 160 : track === "API Engineering" ? 120 : 0;
  const list = challenges[track];
  return {
    count: regular + list.length,
    done:
      list.filter((q) => state.labs.done[q.id]).length +
      Object.keys(state.done).filter(
        (key) => +key >= offset && +key < offset + regular && state.done[+key],
      ).length,
  };
}
export const rewards: Record<Difficulty, number> = {
  Easy: 20,
  Medium: 40,
  Hard: 80,
  Extreme: 160,
  Nightmare: 320,
};
export function points(labs: Labs, lesson: Lesson) {
  if (labs.done[lesson.id]) return 0;
  return rewards[lesson.difficulty] / (labs.guided?.[lesson.id] ? 2 : 1);
}

export function complete(labs: Labs, lesson: Lesson, game: { xp: number }) {
  const xp = points(labs, lesson);
  labs.done[lesson.id] = true;
  game.xp += xp;
  return xp;
}
