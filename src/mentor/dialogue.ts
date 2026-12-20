import { asking, changeGoal, phrasing, scheduleRequest } from "./intent";
import { guide, clarify } from "./guide";
import { resolveChoice } from "./repair";
import { requestedCourses } from "./route";
import { concepts } from "./lessons";
import { codeFollowup } from "./codeFollowup";
import { blocked } from "../../supabase/functions/_shared/guard";
import { asksAboutFit, fitReply } from "./fit";
import { codeHelp } from "./codeHelp";
import { coach, type Memory, type Reply } from "./coach";
import { promptFor, turn, type Turn } from "./conversation";
import type { Player } from "./Courses";
import { parseLocal } from "./parse";
import { planSchema, question, type Draft } from "./profile";
import { askCoach } from "./askCoach";

export async function respond(
  text: string,
  draft: Draft,
  state: Player,
  ai: boolean,
  memory: Memory,
  editing?: Turn,
): Promise<Reply> {
  if (blocked(text))
    return {
      mood: "curious",
      memory,
      message:
        "I can’t process that request. Keep private keys and passwords out of chat. I can help with a coding question or your study plan.",
    };
  const field = editing ?? question(draft);
  const plan = planSchema.safeParse({ ...draft, version: 1 }).data;
  const input = resolveChoice(phrasing(text), memory);
  const schedule = scheduleRequest(input);
  const inquiry = asking(input);
  const chat = guide(input, draft, field, memory, state.game.mascot);
  if (chat) return chat;
  if (
    /\b(?:don't|do not|never|stop) (?:change|switch|set|update|edit|replace)\b/.test(
      input,
    )
  )
    return { message: "I’ll leave your plan as it is.", mood: "nod" };

  if (
    changeGoal(input) &&
    (!schedule ||
      requestedCourses(input).length ||
      parseLocal(input, "goals").goals) &&
    !editing &&
    draft.goals &&
    !input.endsWith("?")
  ) {
    const fresh = { known: [], gaps: [] };
    if (/^(new goal|start over)[.!]*$/.test(input))
      return {
        next: fresh,
        message: "What would you like to learn this time?",
        mood: "wave",
      };
    return turn(input, "goals", fresh, ai);
  }
  if (!schedule && !changeGoal(input) && asksAboutFit(input))
    return fitReply(input, draft, plan, state);
  if (
    memory.fit &&
    plan &&
    /^(how|how so|what now|where do i start|yes|tell me more)[?.! ]*$/.test(
      input,
    )
  )
    return coach("what should i practice next", plan, state, {})!;
  const followup = codeFollowup(text.trim().toLowerCase(), memory);
  if (followup) return followup;
  const snippet = codeHelp(
    memory.topic && /^(?:di ko gets|i.m confused|simpler)[!. ]*$/.test(input)
      ? "explain it"
      : /[\n{}=;]|\b(?:def|SELECT)\b/i.test(text)
        ? text
        : input,
    memory.topic,
  );
  if (snippet)
    return {
      mood: "nod",
      message: snippet.message,
      code: snippet.code,
      memory: {
        topic: snippet.topic,
        awaitingCode:
          snippet.message.endsWith("?") ||
          (memory.awaitingCode &&
            snippet.topic === memory.topic &&
            !!snippet.code),
      },
    };
  if (!field && !inquiry && schedule) {
    const { minutes, days } = parseLocal(text, "days");
    if (minutes === undefined && days === undefined)
      return {
        mood: "curious",
        message:
          "How much time works for you? Try “20 minutes, 3 days a week”.",
      };
    const next = {
      ...draft,
      ...(minutes !== undefined ? { minutes } : {}),
      ...(days !== undefined ? { days } : {}),
    };
    return {
      next,
      mood: "nod",
      message:
        "I’ve drafted a new schedule. Review it before saving, or keep chatting with me.",
    };
  }
  const subject = concepts.some(([pattern]) => pattern.test(input));
  const side =
    inquiry ||
    (memory.quiz && !schedule) ||
    (memory.concept !== undefined &&
      /^(yes|sure|please|example|try one|no|not now|later|skip|simpler)\b/.test(
        input,
      )) ||
    /^(?:thanks|thank you|stuck|confused|i am (?:stuck|confused)|di ko gets|i have a problem|good evening|help|can you help)\b/.test(
      input,
    ) ||
    (subject &&
      /^(?:loops?|variables?|functions?|dictionaries|arrays?|lists?|conditions?)$/.test(
        input,
      ));
  if (!field || side) {
    const answer = coach(input, plan, state, memory);
    if (answer) return answer;
    if (
      ai &&
      (subject ||
        /\b(?:programming|code|coding|debug|syntax|algorithm|recursion|class|git|data structure|software)\b/.test(
          input,
        ))
    ) {
      const remote = await askCoach(text);
      if (remote) return remote;
    }
    return clarify(memory, field);
  }
  if (
    (field === "minutes" || field === "days") &&
    /\d/.test(input) &&
    !schedule &&
    !/^\d+[.!]?$/.test(input)
  ) {
    return { mood: "curious", message: promptFor(draft, field) };
  }
  const result = await turn(input, field, draft, ai);
  if (result.next) return result;
  if (memory.retry && field === "goals") return clarify(memory, field);
  return { ...result, memory: { retry: true } };
}
