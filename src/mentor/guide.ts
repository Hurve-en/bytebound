import type { Memory, Reply } from "./coach";
import { promptFor, type Turn } from "./conversation";
import type { Draft } from "./profile";
import { productHelp } from "./productHelp";
import { offTopic } from "./intent";

export function clarify(memory: Memory, field?: Turn): Reply {
  const again = memory.retry;
  return {
    mood: "curious",
    memory: { retry: true },
    message: again
      ? "Try a short request like “Explain loops” or “Show my plan”. You can also open Courses to practice directly."
      : "I’m not sure which part you mean. Are you asking about " +
        (field ? "your study goal" : "your plan") +
        ", a coding concept, or something in the app?",
  };
}
export function guide(
  s: string,
  draft: Draft,
  field: Turn | undefined,
  memory: Memory,
  name: string,
): Reply | undefined {
  const say = (message: string, mood: Reply["mood"] = "nod"): Reply => ({
    message,
    mood,
  });
  const plain = s.replace(/[!.?]+$/, "");
  if (plain === "which coding concept")
    return {
      mood: "curious",
      message:
        "Which concept would you like to explore? Try variables, loops, functions or APIs.",
      memory: { pickConcept: true },
    };
  if (
    /^i (?:solved|finished|completed|fixed) (?:it|that|this|the (?:problem|exercise|task))(?: in .+)?$/.test(
      plain,
    )
  )
    return say(
      "Nice work! To check what stuck, try the same idea with a different input and predict the output before you run it.",
      "cheer",
    );
  if (
    /^(?:my|the) (?:code|loop|function) (?:runs|prints|repeats) \d+ times/.test(
      plain,
    )
  )
    return say(
      "How many times did you expect it to run? Send the loop and its stopping condition so we can compare them.",
      "curious",
    );
  if (/^(?:resume|continue|back to (?:my |the )?plan)$/.test(plain) && !field)
    return say(
      "Open My Plan to resume your next exercise. To check it here, ask “What should I practice today?”",
    );
  const product = productHelp(s, name);
  if (product) return product;
  if (
    /^why (?:is python (?:so )?popular|(?:should i )?(?:learn |use )?python)$/.test(
      plain,
    )
  )
    return say(
      "Python reads close to plain English and has libraries for web servers, automation and data analysis. You can start with a short script and reuse those skills in a larger project.",
    );
  if (
    /^(?:what is the difference between |compare )?(?:python (?:and|or|vs\.?|versus) (?:javascript|js)|(?:javascript|js) (?:and|or|vs\.?|versus) python)$/.test(
      plain,
    )
  )
    return say(
      "JavaScript runs directly in a browser and handles clicks and page updates. Python is a good starting point for automation, data and servers. For a full-stack project, you can use both.",
    );
  if (
    /^(?:why is my code wrong|what.s wrong with my code|why (?:won.t|doesn.t) (?:it|my code) (?:work|run)|fixing an error)$/.test(
      plain,
    )
  )
    return say(
      "Which line fails? Share the language, a short snippet and the exact error. Remove passwords and keys first.",
      "curious",
    );
  if (
    /^(?:i need help (?:with|in)|help me (?:with|in)) (?:python|javascript|sql|apis?)$/.test(
      plain,
    )
  )
    return {
      message:
        "What kind of help do you need? I can explain a concept, show a short example or help with an error.",
      mood: "curious",
      memory: { helpLanguage: plain.split(" ").at(-1) },
    };
  if (/^(?:understanding the question|writing the code)$/.test(plain))
    return say(
      "Start with one input and the output you expect. What does the exercise ask you to return or print?",
      "curious",
    );
  if (offTopic(s))
    return say(
      "I’m here for coding and study planning. I can help you build a small program or explain a concept. What are you learning?",
      "curious",
    );
  if (
    /^(?:hi|hey|hello|yo|good (?:morning|afternoon|evening)|kumusta|kamusta)(?:[, ]+byte)?$/.test(
      plain,
    )
  )
    return say(
      "Hey! I’m " +
        name +
        ". " +
        (field
          ? promptFor(draft, field)
          : "Want to revisit your plan or talk through a coding problem?"),
      "wave",
    );
  if (
    /^(?:resume|continue|back to (?:my |the )?plan|continue (?:my |the )?plan|what were you asking)$/.test(
      plain,
    ) &&
    field
  )
    return say(promptFor(draft, field));
  if (
    /^(?:thanks|thank you|ty|salamat)(?: (?:so much|po|byte|a lot))?$/.test(
      plain,
    )
  )
    return {
      message: "You’re welcome! We can keep going whenever you’re ready.",
      mood: "cheer",
      memory,
    };
  if (
    /^(?:di ko (?:gets|maintindihan)|hindi ko (?:gets|maintindihan)|nalilito ako|i(?:'m| am)? (?:lost|confused|stuck|overwhelmed)|i (?:don't|do not) (?:get it|understand)|this is (?:too )?hard)$/.test(
      plain,
    )
  ) {
    if (memory.topic || memory.concept !== undefined) return;
    return say(
      "Let’s slow down. Is the hard part understanding the question, writing the code, or fixing an error?",
      "curious",
    );
  }
  if (
    /^(?:how (?:do|can|should) i |where (?:do|can|should) i )?(?:start|begin|get started)(?: here| coding)?$/.test(
      plain,
    ) &&
    field
  )
    return say(
      "Open Courses to practice immediately, or build a plan with me. " +
        promptFor(draft, field),
    );
  if (
    field &&
    /^(?:my (?:plan|goal|schedule)|what is my (?:plan|goal|schedule)|what is next|next|show (?:me )?my plan|where do i start)$/.test(
      plain,
    )
  ) {
    return say(
      (draft.priority
        ? "Your current focus is " + draft.priority + ". "
        : "We haven’t finished your plan yet. ") + promptFor(draft, field),
    );
  }
}
