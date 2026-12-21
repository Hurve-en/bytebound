import { topics } from "../catalog";
import { challenges, tiers, type CoreTrack } from "./challenges";
import type { Labs } from "./state";

type Picker = {
  track: CoreTrack;
  state: { done: Record<number, unknown>; labs: Labs; pos: number[] };
  core: (i: number) => void;
  pick: (id: string) => void;
  active?: string;
  disabled?: boolean;
};
export function practiceNav({
  track,
  state,
  core,
  pick,
  active,
  disabled = false,
}: Picker) {
  const course = track === "Python" ? 0 : 1;
  const bank = challenges[track];
  const selected = bank.find((q) => q.id === active);
  const levels = document.getElementById("practiceLevels")!;
  const select = document.getElementById("topic") as HTMLSelectElement;
  const steps = document.getElementById("steps")!;
  const button = (text: string, current: boolean, click: () => void) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.disabled = disabled;
    b.setAttribute("aria-pressed", String(current));
    b.onclick = click;
    levels.append(b);
    return b;
  };
  levels.replaceChildren();
  select.replaceChildren();
  select.disabled = disabled;
  const label = document.createElement("strong");
  label.textContent = "Challenges";
  levels.append(label);
  if (selected) button("Resume topic", false, () => core(state.pos[course]));
  const first = course ? 16 : 0;
  const group = document.createElement("optgroup");
  group.label = track + " topics";
  topics.slice(first, course ? 28 : 16).forEach((topic, i) => {
    const index = i + first;
    const count = topic.items.filter(
      (_, k) => state.done[index * 10 + k],
    ).length;
    group.append(
      new Option(
        i + 1 + ". " + topic.name + " · " + count + "/10",
        String(index),
      ),
    );
  });
  const extras = document.createElement("optgroup");
  extras.label = "Challenges";
  const links = new Map<string, () => void>();
  for (const level of tiers) {
    const list = bank.filter((q) => q.difficulty === level);
    const done = list.filter((q) => state.labs.done[q.id]).length;
    const navigate = () => {
      if (level === selected?.difficulty) return;
      const { positions, last, drafts, done } = state.labs;
      const saved =
        list.find(
          (q) => q.id === (positions?.[track] ?? last) && !done[q.id],
        ) ?? list.find((q) => drafts[q.id]?.trim() && !done[q.id]);
      pick((saved ?? list.find((q) => !state.labs.done[q.id]) ?? list[0]).id);
    };
    links.set(level, navigate);
    extras.append(
      new Option(level + " challenges · " + done + "/" + list.length, level),
    );
    const b = button(level, level === selected?.difficulty, navigate);
    b.title = done + " / " + list.length + " completed";
    const mark = document.createElement("span");
    mark.className = "tierMark";
    mark.dataset.tier = level;
    b.prepend(mark);
    if (level !== selected?.difficulty) continue;
    steps.replaceChildren();
    list.forEach((q, i) => {
      const step = document.createElement("button");
      step.textContent = String(i + 1);
      step.title = q.title;
      step.setAttribute("aria-label", q.title);
      step.classList.toggle("passed", !!state.labs.done[q.id]);
      step.classList.toggle("active", q.id === active);
      if (q.id === active) step.setAttribute("aria-current", "step");
      step.disabled = disabled;
      step.onclick = () => pick(q.id);
      steps.append(step);
    });
  }
  select.append(group, extras);
  select.value =
    selected?.difficulty ?? String(Math.floor(state.pos[course] / 10));
  select.onchange = () => {
    const navigate = links.get(select.value);
    if (navigate) navigate();
    else core(Number(select.value) * 10);
  };
}
