import { parseLocal } from "./parse";
import { features } from "./features";
import weights from "./goalWeights.json";
const model = new Map(Object.entries(weights));
export function asksAboutFit(input: string) {
  const tokens = features(input);
  const score = tokens.reduce((total, t) => total + (model.get(t) ?? 0), 0);
  return (
    score > 0.9 &&
    tokens.some((t) =>
      /^(reach|closer|enough|useful|worth|guarantee|hired|ready|help|makakatulong|career|prepare|lead|become|learn|work|better|improve|right)$/.test(
        t,
      ),
    )
  );
}

import type { Reply } from "./coach";
import type { Player } from "./Courses";
import type { Draft, Plan } from "./profile";
import { sequence } from "./sequence";

const bridges = {
  "Full-stack":
    "You can practice JavaScript, Python, SQL and APIs here. To put them together, build a task tracker with a browser interface, a real server and a database.",
  Backend:
    "You can practice Python, queries and simulated APIs here. For real backend experience, build a service, test it and deploy it.",
  "AI engineering":
    "You can practice Python and handling data here. You’ll also need statistics and hands-on experience training and evaluating models.",
  Cybersecurity:
    "You can practice Python and understand API requests here. You’ll also need networking, operating systems and authorized security labs.",
  Python:
    "You can practice Python here and get feedback on mistakes. Then try writing a small program from scratch without looking at a solution.",
  "API engineering":
    "You can practice requests and responses using simulated APIs. To go further, build and test a real endpoint.",
  Other:
    "We don’t have a dedicated track for that goal yet. We can still work on shared coding skills.",
  Explore:
    "You can practice short coding problems here. Try applying the same idea in a project without a guide.",
};
export function fitReply(
  input: string,
  draft: Draft,
  plan: Plan | undefined,
  state: Player,
): Reply {
  const career = /job|hir(ed|ing)|guarantee|employment/.test(input);
  const intro = career
    ? "No app can guarantee a job."
    : "Yes, it can help, but practice here is only part of the work.";
  const named = parseLocal(input, "goals").goals;
  const target = draft.priority ?? (named?.length === 1 ? named[0] : undefined);
  const memory = { fit: true };
  if (!target)
    return {
      mood: "curious",
      memory,
      message:
        intro +
        " I can help you practice coding and learn from mistakes. What goal are you aiming for?",
    };
  if (target === "Other")
    return { mood: "nod", memory, message: bridges.Other };
  const detail =
    target === "Explore" && draft.subjects?.length
      ? "You can practice " +
        draft.subjects.join(" and ") +
        " here. Try applying it to your own project too."
      : bridges[target];
  if (!plan) return { mood: "nod", memory, message: intro + " " + detail };
  const path = sequence(plan, state);
  const title =
    path.task?.title ??
    path.next.items[path.next.index - path.next.start].title;
  return {
    mood: "nod",
    memory,
    message:
      intro +
      " " +
      detail +
      (path.complete
        ? " Try rebuilding one solution from memory."
        : " Start with “" + title + "”."),
  };
}
