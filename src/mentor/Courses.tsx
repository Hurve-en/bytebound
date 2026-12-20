import { courses, languages, type Language } from "../labs/content";
import type { Labs } from "../labs/state";
import type { Progress } from "./path";
import type { Plan } from "./profile";
import { sequence } from "./sequence";
export type Player = Progress & {
  plan?: Plan;
  labs: Labs;
  pos: number[];
  game: { mascot: string; scenery: boolean };
};
export type Launch = (target: number | Language, exercise?: string) => void;
export function Courses({
  state,
  launch,
  dismiss,
}: {
  state: Player;
  launch: Launch;
  dismiss: () => void;
}) {
  const route = state.plan && sequence(state.plan, state);
  const suggested =
    route && !route.complete
      ? (route.language ?? Number(route.next.index >= 160))
      : undefined;
  const items = [
    ...["Python", "API Engineering"].map((name, i) => ({
      name,
      target: state.pos[i],
      badge: i ? "{ }" : "Py",
      count: i ? 120 : 160,
      done: Object.keys(state.done).filter(
        (k) => Number(Number(k) >= 160) === i,
      ).length,
      recommended: suggested === i,
      topic: i
        ? "Requests, JSON and endpoints"
        : "Fundamentals through classes",
    })),
    ...languages.map((name) => ({
      name,
      target: name,
      badge: name === "JavaScript" ? "JS" : "SQL",
      count: courses[name].length,
      done: courses[name].filter((q) => state.labs.done[q.id]).length,
      recommended: suggested === name,
      topic:
        name === "JavaScript"
          ? "Functions, arrays and objects"
          : "SQLite queries and aggregation",
    })),
  ];
  return (
    <div className="catalogBody">
      <div className="catalogTitle">
        <h2>Courses</h2>
        <button className="plain" aria-label="Close courses" onClick={dismiss}>
          ✕
        </button>
      </div>
      <div className="courseGrid">
        {items.map((c, i) => (
          <button
            key={c.name}
            aria-label={"Practice " + c.name}
            onClick={() => launch(c.target)}
          >
            <b data-course={i}>{c.badge}</b>
            <span>
              {c.name}
              {c.recommended && <em>Up next</em>}
              <small>{c.topic}</small>
            </span>
            <strong>
              {c.done} / {c.count}
            </strong>
          </button>
        ))}
      </div>
    </div>
  );
}
