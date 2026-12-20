import { sequence } from "./sequence";
import type { Plan } from "./profile";
import type { Launch, Player } from "./Courses";
import "./plan.css";

type Props = {
  launch: Launch;
  plan: Plan;
  progress: Player;
  play: (i: number) => void;
  edit: () => void;
  remove: () => void;
  chat: () => void;
};

export function MapView({
  launch,
  plan,
  progress,
  play,
  edit,
  remove,
  chat,
}: Props) {
  const {
    next,
    reason,
    language,
    task,
    rows,
    focused,
    solved,
    total,
    complete,
  } = sequence(plan, progress);
  const focus = focused
    ? plan.subjects!.join(" + ")
    : plan.priority === "Other"
      ? "Shared foundations"
      : plan.priority;
  const current = language ?? next.index;
  const title = task?.title ?? next.items[next.index - next.start].title;
  const course =
    language ?? (next.id.startsWith("api-") ? "API Engineering" : "Python");
  const repeat =
    complete && (focused || (next.ready && next.review === undefined));
  return (
    <div className="studyMap">
      <div className="planTop">
        <div>
          <strong>{focus}</strong>
          <p>
            {plan.minutes
              ? plan.minutes + " min per session"
              : "Flexible sessions"}{" "}
            ·{" "}
            {plan.days
              ? plan.days + (plan.days === 1 ? " day" : " days") + "/week"
              : "Flexible week"}
          </p>
        </div>
        <button onClick={edit}>Edit plan</button>
      </div>
      <div className="nextMission">
        <small>{repeat ? "PATH COMPLETE" : "NEXT UP · " + course}</small>
        <h2>{repeat ? focus + " complete" : (language ?? next.name)}</h2>
        {!repeat && <b>{title}</b>}
        <p>
          {repeat
            ? "Every exercise on this path is solved. Pick a topic below to practice again."
            : language
              ? "Solve this exercise, then compare your approach with the explanation."
              : reason}
        </p>
        <div className="planActions">
          {!repeat && (
            <button
              className="go"
              onClick={() =>
                language ? launch(language, task?.id) : play(next.index)
              }
            >
              Start practice <span className="forwardArrow">→</span>
            </button>
          )}
          <button onClick={chat}>Ask Byte</button>
        </div>
      </div>
      {plan.priority === "Cybersecurity" && (
        <p>
          This path covers Python and simulated APIs. A dedicated cybersecurity
          course isn’t available yet.
        </p>
      )}
      {plan.priority === "Other" && (
        <p>
          Your target course isn’t available yet. These are shared foundations.
        </p>
      )}
      <div className="planTop">
        <h3>
          {focused || plan.project === "Explore first"
            ? "Your path"
            : "Build a " + plan.project.toLowerCase()}
        </h3>
        <small>
          {solved} / {total} solved
        </small>
      </div>
      <progress
        aria-label="Exercises solved on this path"
        value={solved}
        max={total}
      />
      {!focused && (
        <p>
          Three independent solves can unlock the next topic. Familiar topics
          stay available. Only solved exercises fill the bar.
        </p>
      )}
      <ol className="routeList">
        {rows.map((row, i) => {
          const active = !repeat && current === row.target;
          return (
            <li key={row.target}>
              <button
                aria-current={active ? "step" : undefined}
                onClick={() => launch(row.target, row.exercise)}
              >
                <b aria-hidden="true">
                  {row.solved === row.total
                    ? "✓"
                    : String(i + 1).padStart(2, "0")}
                </b>
                <span>
                  {row.name}
                  <small>
                    {row.course} · {row.note}
                  </small>
                </span>
                <span>
                  {row.solved}/{row.total}
                  {active && <small>Up next</small>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <button className="erase" onClick={remove}>
        Delete plan
      </button>
    </div>
  );
}
