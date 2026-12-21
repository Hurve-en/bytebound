import { courseProgress, type CoreTrack, type Track } from "../labs/challenges";
import { languages } from "../labs/content";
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
export type Launch = (target: number | Track, exercise?: string) => void;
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
    ...(["Python", "API Engineering"] as CoreTrack[]).map((name, i) => ({
      name,
      target:
        state.labs.active === name || state.labs.positions?.[name]
          ? name
          : state.pos[i],
      badge: i ? "{ }" : "Py",
      ...courseProgress(name, state),
      recommended: suggested === i,
      topic: i
        ? "12 topics + 50 API challenges"
        : "16 topics + 50 Python challenges",
    })),
    ...languages.map((name) => ({
      name,
      target: name,
      badge: name === "JavaScript" ? "JS" : "SQL",
      ...courseProgress(name, state),
      recommended: suggested === name,
      topic:
        name === "JavaScript"
          ? "20 topics · Basics to async and browser APIs"
          : "18 topics · Queries, design and transactions",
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
