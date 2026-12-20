import type { Reply } from "./coach";
import { asking } from "./intent";
export function productHelp(s: string, name: string): Reply | undefined {
  const say = (message: string, mood: Reply["mood"] = "nod"): Reply => ({
    message,
    mood,
  });
  const plain = s.replace(/[!.?]+$/, "");
  if (
    /^(?:how (?:can|do) i (?:level up|gain levels)|how (?:do levels|does leveling) work)$/.test(
      plain,
    )
  )
    return say(
      "Every 200 XP adds a level, up to level 50. Try a new Python or API Engineering exercise. Repeating a completed one gives practice without extra XP.",
    );
  if (
    /^(?:is (?:it|this|bytebound|this app) free|do i (?:need to|have to) pay|is (?:an? )?account required)$/.test(
      plain,
    )
  )
    return say(
      "You can practice as a guest without paying or signing in. Online coaching and cloud backups need an account. Your guest progress stays in this browser.",
    );
  if (
    /^(?:what is (?:bytebound|this app)(?: about)?$|what does (?:bytebound|this app) do$|what can you do$|who are you|how (?:does (?:this|bytebound) work|can you help)|help$)/.test(
      plain,
    ) &&
    !/\b(?:study|courses?|learn|practice|next|build)\b/.test(s)
  )
    return say(
      "I’m " +
        name +
        ", your Bytebound coding coach. I can help you choose a course, make a study plan, explain code or work through an error. What would you like to try?",
      "wave",
    );
  if (
    /\b(?:xp|experience points|points)\b/.test(s) &&
    /\b(earn|gain|get|work|repeat|replay|why|more|increase)\b/.test(s)
  )
    return say(
      "Python and API Engineering award XP on first clears. Replays build practice history without extra XP. JavaScript and SQL save progress without XP.",
    );
  if (/\b(?:certificate|certification|certified|diploma)\b/.test(s))
    return say(
      "Bytebound tracks your practice and mastery. It doesn’t issue course certificates. You can use what you learn to build a portfolio project.",
    );
  if (
    /\b(?:how long|how (?:many|much) (?:time|months|weeks|days))\b.*\b(?:learn|master|become|job|ready|finish|take)\b/.test(
      s,
    )
  )
    return say(
      "I can’t predict a finish date. Try one small exercise each session this week. Then solve a variation without hints. That’s a better sign of progress than time spent.",
    );
  if (
    asking(s) &&
    /\b(?:rust|swift|java|ruby|kotlin|golang|php|typescript|csharp|c\+\+|c#|html|css|react|django)\b|c\+\+|c#/.test(
      s,
    ) &&
    !/\b(?:python|javascript|sql|api)\b/.test(s)
  )
    return say(
      "I don’t have a dedicated course for that yet. You can practice Python, API Engineering, JavaScript and SQL. Which would help your project?",
      "curious",
    );
  if (
    (/\b(?:courses?|classes|languages?|subjects?|tracks?)\b/.test(s) &&
      /available|offer|support|join|enroll|which|what|list|show|open|have/.test(
        s,
      )) ||
    /^(?:courses?|what can i (?:study|practice|learn)(?: here)?|(?:can i|do you|will you|can you) (?:teach(?: me)?|learn|study|practice|support|offer|have) (?:python|javascript|sql|apis?|api engineering)(?: here)?)$/.test(
      plain,
    )
  )
    return say(
      "Open Courses for Python, API Engineering, JavaScript or SQL. Pick one to practice immediately. If you’d like a plan, tell me what you want to build.",
    );
  if (
    /^(?:how (?:do|can) i (?:edit|change|update|delete|remove)|where is) my (?:plan|goal|schedule)$/.test(
      plain,
    )
  )
    return say(
      "Open My Plan to edit your choices. Review the draft and choose Save my plan to apply it. Deleting a plan keeps your practice progress.",
    );
}
