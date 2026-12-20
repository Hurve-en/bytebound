import { useState } from "react";
import { Chat } from "./Chat";
import { Placement } from "./Placement";
import { Review } from "./Review";
import { MapView } from "./Map";
import { planSchema, type Draft, type Field } from "./profile";
import type { Player, Launch } from "./Courses";
import "./mentor.css";
import "./home.css";
type Props = {
  initial: "chat" | "plan";
  open: (tab: "chat" | "plan") => void;
  state: Player;
  persist: () => Promise<boolean>;
  launch: Launch;
  sound: (kind: string) => void;
};
export function Mentor({
  state,
  initial,
  open,
  persist,
  launch,
  sound,
}: Props) {
  const [view, show] = useState<string>(initial);
  const [draft, change] = useState<Draft>(
    state.plan ?? { known: [], gaps: [] },
  );
  const [previous, restore] = useState<Draft>();
  const [edit, setEdit] = useState<Field | "priority">();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  async function commit(plan?: Player["plan"]) {
    const prior = state.plan;
    setFailed(false);
    setSaving(true);
    if (plan) state.plan = plan;
    else delete state.plan;
    const saved = await persist();
    setSaving(false);
    if (saved) return open("plan");
    if (prior) state.plan = prior;
    else delete state.plan;
    setFailed(true);
  }
  if (saving) return <p role="status">Saving your changes…</p>;
  function review() {
    setEdit(undefined);
    show("review");
    window.scrollTo(0, 0);
  }
  return (
    <div className="centerStage" data-view={view}>
      <section>
        {failed && (
          <p role="alert">
            Your changes weren’t saved. Check browser storage and other open
            Bytebound tabs before trying again.
          </p>
        )}
        {view === "chat" ? (
          <>
            <Chat
              game={state.game}
              state={state}
              sound={sound}
              draft={draft}
              change={change}
              edit={edit}
              done={review}
            />
            {edit && (
              <button
                onClick={() => {
                  if (previous) change(previous);
                  review();
                }}
              >
                Cancel edit
              </button>
            )}
          </>
        ) : (
          <h1>My Plan</h1>
        )}
        {view === "plan" &&
          (state.plan ? (
            <MapView
              progress={state}
              chat={() => open("chat")}
              plan={state.plan}
              launch={launch}
              play={launch}
              edit={review}
              remove={() => show("remove")}
            />
          ) : (
            <>
              <h2>Build your study plan</h2>
              <p>
                Tell {state.game.mascot} about your goal and schedule. Your
                courses will appear here once you save your plan.
              </p>
              <button className="go" onClick={() => open("chat")}>
                Talk to {state.game.mascot}
              </button>
            </>
          ))}
        {view === "review" && (
          <Review
            draft={draft}
            change={change}
            edit={(f) => {
              restore(draft);
              setEdit(f);
              show("chat");
            }}
            test={() => show("test")}
            save={() => commit(planSchema.parse({ ...draft, version: 1 }))}
          />
        )}
        {view === "test" && (
          <Placement
            finish={(checks) => {
              if (checks) change({ ...draft, checks });
              review();
            }}
          />
        )}
        {view === "remove" && (
          <>
            <h2>Delete your plan?</h2>
            <p>
              Your lessons, drafts, XP and rewards stay here. Earlier exports
              and backups keep their copies.
            </p>
            <div className="replies">
              <button onClick={() => show("plan")}>Cancel</button>
              <button onClick={() => commit()}>Confirm deletion</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
