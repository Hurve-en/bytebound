import { lessonReply } from "./lessonReply";
import type { Player } from "./Courses";
import { planHint } from "./planHints";
import type { Draft, Plan } from "./profile";
import { sequence } from "./sequence";
import { concepts, checkExample } from "./lessons";
import type { Mood } from "./conversation";

export type Memory = {
  retry?: boolean;
  pickConcept?: boolean;
  helpLanguage?: string;
  concept?: number;
  quiz?: boolean;
  fit?: boolean;
  topic?: string;
  awaitingCode?: boolean;
};
export type Reply = {
  message: string;
  code?: string;
  mood: Mood;
  next?: Draft;
  memory?: Memory;
};
export function coach(
  text: string,
  plan: Plan | undefined,
  state: Player,
  memory: Memory,
): Reply | undefined {
  const say = (
    message: string,
    mood: Mood = "nod",
    memory?: Memory,
  ): Reply => ({ message, mood, memory });
  const s = text.trim().toLowerCase();
  if (/^(hello|hey|hi|yo|good morning)\b/.test(s) && s.split(" ").length <= 2)
    return say("Hey! What would you like to work on today?", "wave");
  if (/^(thanks|thank you|ty|great|cool|ok(ay)?)[!. ]*$/i.test(s))
    return say(
      "You’re welcome! I’m here if you want to try an example.",
      "cheer",
      memory,
    );
  if (/how are you/.test(s))
    return say(
      "Fully charged and ready to help! How’s studying going?",
      "wave",
    );
  if (/who are you|your name|what can you do/.test(s))
    return say(
      "I’m " +
        state.game.mascot +
        ". I can explain a concept, suggest your next exercise or help change your study schedule.",
      "wave",
    );
  if (
    memory.concept !== undefined &&
    /^(?:simpler|explain (?:it )?(?:again|simply)|di ko gets|i don.t (?:get it|understand)|i.m confused)[.!? ]*$/.test(
      s,
    )
  )
    return say(
      "Let’s use a concrete example. " + concepts[memory.concept][2],
      "curious",
      { concept: memory.concept, quiz: true },
    );
  const hint = plan && planHint(s, plan, state);
  if (hint) return hint;
  const path = plan && sequence(plan, state);
  const topic = path?.language ?? path?.next.name;
  const title =
    path?.task?.title ??
    (path && path.next.items[path.next.index - path.next.start].title);
  if (/stuck|confused|overwhelmed|too hard|struggling|frustrated/.test(s))
    return say(
      "Let’s take it one step at a time. " +
        (title
          ? "For “" +
            title +
            "”, write down one input and the result you expect. "
          : "") +
        "Which part feels unclear?",
      "curious",
      memory,
    );
  if (
    memory.concept !== undefined &&
    /^(no|not now|later|skip)[!. ]*$/.test(s) &&
    !memory.quiz
  )
    return say("Sure, we can leave that example for later.");
  if (memory.quiz && memory.concept !== undefined) {
    if (/^(?:skip|stop|cancel|back to my plan)[.! ]*$/.test(s))
      return say(
        "We can leave that question here. Say “continue” to return to planning.",
      );
    const correct = checkExample(s, memory.concept);
    if (correct !== undefined)
      return correct
        ? say(
            "Exactly! Try changing one value and predicting the result again.",
            "cheer",
            { concept: memory.concept },
          )
        : say(
            "Let’s try that again. " + concepts[memory.concept][1],
            "curious",
            memory,
          );
  }
  return lessonReply(s, memory, topic);
}
