import { describe, fields, skills, type Draft, type Field } from "./profile";
type Props = {
  draft: Draft;
  change: (d: Draft) => void;
  edit: (f: Field | "priority") => void;
  test: () => void;
  save: () => void;
};
export function Review({ draft, change, edit, test, save }: Props) {
  const focused = draft.subjects?.length && draft.priority === "Explore";
  return (
    <>
      <h2>Does this sound like you?</h2>
      <p>
        Check the details before saving your plan. Only these preferences and
        placement results go into your save.
      </p>
      <div className="details">
        {fields
          .filter((k) => !focused || !["level", "project"].includes(k))
          .map((k) => (
            <button key={k} onClick={() => edit(k)}>
              <small>{k === "level" ? "Python" : k}</small>
              {describe(draft, k)} ↗
            </button>
          ))}
        {(draft.goals?.length ?? 0) > 1 && (
          <button onClick={() => edit("priority")}>
            Focus · {draft.priority} ↗
          </button>
        )}
      </div>
      {!focused && (
        <>
          <details>
            <summary>
              Skills · {(draft.known ?? []).join(", ") || "Add what you know"} ·
              Needs work · {draft.gaps?.join(", ") || "Edit"}
            </summary>
            {skills.map((s) => (
              <label key={s}>
                {s}
                <select
                  aria-label={s + " experience"}
                  value={
                    draft.gaps?.includes(s)
                      ? "gaps"
                      : draft.known?.includes(s)
                        ? "known"
                        : ""
                  }
                  onChange={(e) => {
                    const known = (draft.known ?? []).filter((v) => v !== s),
                      gaps = (draft.gaps ?? []).filter((v) => v !== s);
                    if (e.target.value === "known") known.push(s);
                    if (e.target.value === "gaps") gaps.push(s);
                    change({ ...draft, known, gaps });
                  }}
                >
                  <option value="">Unsure</option>
                  <option value="known">Familiar</option>
                  <option value="gaps">Needs work</option>
                </select>
              </label>
            ))}
          </details>
          <p>
            {draft.checks
              ? "Placement · " + draft.checks.join(" / ")
              : "Want a better starting point? Try three optional Python problems. No XP or streak changes."}
          </p>
        </>
      )}
      <div className="replies">
        <button className="go" onClick={save}>
          Save my plan
        </button>
        {!focused && (
          <button onClick={test}>
            {draft.checks ? "Retry placement" : "Try placement"}
          </button>
        )}
      </div>
    </>
  );
}
