import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Courses, type Player, type Launch } from "./Courses";
import { Mentor } from "./Mentor";
import { Lab } from "../labs/Lab";
import { courses } from "../labs/content";
import "./navigation.css";
type Props = {
  state: Player;
  persist: () => Promise<boolean>;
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
  async function savePlan() {
    saving = true;
    try {
      return await persist();
    } catch {
      return false;
    } finally {
      saving = false;
    }
  }
  function page(screen: "chat" | "plan" | "game" | "lab") {
    version++;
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
        persist={savePlan}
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
      play(target);
      window.dispatchEvent(new Event("resize"));
      return;
    }
    leaveRound();
    page("lab");
    state.labs.active = target;
    if (exercise) (state.labs.positions ??= {})[target] = exercise;
    const save = () => {
      const list = courses[target];
      get("labTotal").textContent =
        list.filter((q) => state.labs.done[q.id]).length +
        " / " +
        list.length +
        " complete";
      persist();
    };
    save();
    surface.render(
      <Lab
        key={version}
        language={target}
        labs={state.labs}
        persist={save}
        home={choose}
      />,
    );
  };
  function choose() {
    if (!available()) return;
    flushSync(() =>
      menu.render(
        <Courses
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
}
