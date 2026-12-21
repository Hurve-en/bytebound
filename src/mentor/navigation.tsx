import type { Solve } from "../wallet/model";
import type { Attempt } from "../storage/progress";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Courses, type Player, type Launch } from "./Courses";
import { Mentor } from "./Mentor";
import { Lab } from "../labs/Lab";
import { courseProgress } from "../labs/challenges";
import { practiceNav } from "../labs/practiceNav";
import "./navigation.css";
type Props = {
  state: Player & { game: { xp: number } };
  persist: (attempt?: Attempt, solve?: Omit<Solve, "day">) => Promise<boolean>;
  play: (i: number) => void;
  available: () => boolean;
  leaveRound: () => void;
  sound: (kind: string) => void;
};
export function mountMentor({
  state,
  persist,
  play,
  available: canNavigate,
  leaveRound,
  sound,
}: Props) {
  const get = (id: string) => document.getElementById(id)!;
  const host = document.createElement("div");
  host.id = "mentor";
  host.setAttribute("role", "main");
  const picker = document.createElement("dialog");
  picker.id = "catalog";
  picker.setAttribute("aria-label", "Choose a course");
  document.body.append(host, picker);
  const surface = createRoot(host),
    menu = createRoot(picker);
  let version = 0;
  let saving = false;
  const available = () => !saving && canNavigate();
  async function saveConfirmed(attempt?: Attempt, solve?: Omit<Solve, "day">) {
    saving = true;
    try {
      return await persist(attempt, solve);
    } catch {
      return false;
    } finally {
      saving = false;
    }
  }
  function page(screen: "chat" | "plan" | "game" | "lab") {
    version++;
    delete document.documentElement.dataset.corePractice;
    document.documentElement.dataset.screen = screen;
    host.hidden = screen === "game";
    get("root").style.visibility = "";
    window.scrollTo(0, 0);
    for (const [id, current] of [
      ["byteHome", "chat"],
      ["myPlan", "plan"],
      ["courses", "practice"],
    ]) {
      get(id).setAttribute(
        "aria-pressed",
        String(
          current ===
            (screen === "lab" || screen === "game" ? "practice" : screen),
        ),
      );
    }
  }
  function open(tab: "chat" | "plan") {
    if (!available()) return;
    leaveRound();
    page(tab);
    surface.render(
      <Mentor
        key={version}
        state={state}
        initial={tab}
        launch={launch}
        sound={sound}
        persist={saveConfirmed}
        open={open}
      />,
    );
  }
  const launch: Launch = (target, exercise) => {
    if (!available()) return;
    picker.close();
    if (typeof target === "number") {
      page("game");
      surface.render(null);
      delete state.labs.active;
      delete state.labs.positions?.[
        target < 160 ? "Python" : "API Engineering"
      ];
      play(target);
      window.dispatchEvent(new Event("resize"));
      return;
    }
    leaveRound();
    page("lab");
    const core =
      target === "Python" || target === "API Engineering" ? target : undefined;
    if (core) document.documentElement.dataset.corePractice = "true";
    state.labs.active = target;
    if (exercise) (state.labs.positions ??= {})[target] = exercise;
    const refresh = () => {
      const { done, count } = courseProgress(target, state);
      get("labTotal").textContent = done + " / " + count + " complete";
    };
    refresh();
    persist();
    surface.render(
      <Lab
        key={version}
        language={target}
        syncPractice={
          core
            ? (active, pick, disabled) =>
                practiceNav({
                  track: core,
                  state,
                  active,
                  pick,
                  disabled,
                  core: (i) => launch(i),
                })
            : undefined
        }
        resume={
          core ? () => launch(state.pos[core === "Python" ? 0 : 1]) : undefined
        }
        labs={state.labs}
        game={state.game}
        celebrate={() => {
          refresh();
          sound("correct");
        }}
        persist={persist}
        confirm={saveConfirmed}
        home={choose}
      />,
    );
  };
  function choose() {
    if (!available()) return;
    flushSync(() =>
      menu.render(
        <Courses
          key={version}
          state={state}
          launch={launch}
          dismiss={() => picker.close()}
        />,
      ),
    );
    picker.showModal();
    picker.scrollTop = 0;
  }
  get("courses").onclick = choose;
  get("byteHome").onclick = get("brandHome").onclick = () => open("chat");
  get("myPlan").onclick = () => open("plan");
  picker.onclick = (e) => {
    if (e.target === picker) picker.close();
  };
  window.addEventListener("bytebound:restored", () =>
    queueMicrotask(() => open("chat")),
  );
  open("chat");
  return launch;
}
