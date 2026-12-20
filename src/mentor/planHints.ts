import type { Player } from "./Courses";
import type { Reply } from "./coach";
import { describe, type Plan } from "./profile";
import { sequence } from "./sequence";

export function planHint(
  s: string,
  plan: Plan,
  state: Player,
): Reply | undefined {
  const path = sequence(plan, state);
  const topic = path.language ?? path.next.name;
  const title =
    path.task?.title ??
    path.next.items[path.next.index - path.next.start].title;
  const say = (message: string): Reply => ({ message, mood: "nod" });
  if (
    /my (goal|plan|schedule)\b|how often (?:do|should) i (?:practice|study)|how long (?:is|are) (?:my|each) (?:session|lesson)|what am i learning|how many (days|minutes)(?: a week| per session| do i study|[?.! ]*$)/.test(
      s,
    )
  ) {
    const minutes = plan.minutes
      ? plan.minutes +
        " minute" +
        (plan.minutes === 1 ? "" : "s") +
        " per session"
      : "Flexible sessions";
    const days = plan.days
      ? plan.days + " day" + (plan.days === 1 ? "" : "s") + " a week"
      : "whenever you have time";
    return say(
      "Your focus is " +
        describe(plan, "goals") +
        ". " +
        minutes +
        ", " +
        days +
        ".",
    );
  }
  if (/progress|how (far|many exercises|am i doing)|completed/.test(s)) {
    return {
      message:
        "You’ve solved " +
        path.solved +
        " of " +
        path.total +
        " exercises on this path. " +
        (path.complete ? "Want a refresher?" : "Next up is “" + title + "”."),
      mood: path.solved ? "cheer" : "nod",
    };
  }
  if (
    /\b(?:weak(?:ness(?:es)?)?|struggle|hardest|what (?:should|can) i (?:review|improve)|review my (?:mistakes|progress))\b/.test(
      s,
    )
  ) {
    const retry = path.rows.find(
      (r) => r.note === "Retry" || r.note === "Recall",
    );
    if (retry)
      return say(
        "Let’s revisit " +
          retry.name +
          ". " +
          (retry.note === "Retry"
            ? "You missed two recent attempts there."
            : "You used the guide last time.") +
          " Try a fresh attempt from memory.",
      );
    if (!path.focused && plan.gaps.length)
      return say(
        "You mentioned " +
          plan.gaps.join(" and ") +
          " felt tricky. Try explaining one example in your own words before you run it.",
      );
    return say(
      "I don’t see a clear pattern of missed attempts on this path yet. Which topic feels hardest?",
    );
  }
  if (
    /^(?:why|how come)(?: (?:this|that)(?: topic| lesson| exercise| first| one)?| (?:is )?.{1,32} (?:next|first)| did you recommend (?:this|that))?[?!. ]*$/.test(
      s,
    )
  ) {
    if (path.complete)
      return say(
        "You’ve solved every exercise on this path. Try a topic you haven’t seen in a while.",
      );
    return say(
      topic +
        " is next. " +
        (path.language
          ? "It’s the first open exercise in this part of your plan."
          : path.reason),
    );
  }
  if (
    /^(?:(?:what is |what.s |what comes )?next|(?:what (?:should|can|do) i (?:learn|study|do|practice|work on)|where (?:do|should|can) i (?:start|begin)|how do i (?:get started|start))(?: next| today| now)?|start now|start practice|today|recommend (?:an exercise|a lesson))[?!. ]*$|\b(?:first|next) (?:exercise|lesson|topic|problem)\b/.test(
      s,
    )
  ) {
    if (path.complete)
      return say(
        "Your path is complete! Try explaining a solution from memory.",
      );
    const approach = plan.minutes
      ? "For your " + plan.minutes + "-minute session, try"
      : "Try";
    return say(
      approach +
        " “" +
        title +
        "” in " +
        topic +
        ". Predict the result before running your code, then compare it with what you see.",
    );
  }
}
