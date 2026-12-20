import type { Memory } from "./coach";

export function resolveChoice(input: string, memory: Memory) {
  const reply = input.replace(/[.?!]+$/, "");
  if (
    memory.pickConcept &&
    /^(?:variables?|loops?|functions?|apis?|python|javascript|sql|git|recursion|json)$/.test(
      reply,
    )
  )
    return "explain " + reply;
  if (memory.retry) {
    if (/^(?:my |the |study )?(?:plan|goal|schedule)$/.test(reply))
      return "show my plan";
    if (/^(?:the |this |your )?app$|^something in the app$/.test(reply))
      return "what is bytebound";
    if (/^(?:a )?(?:coding )?concept$/.test(reply))
      return "which coding concept";
  }
  if (memory.helpLanguage) {
    if (/^(?:an? |show me |show me an? )?(?:short )?example$/.test(reply))
      return memory.helpLanguage.startsWith("api")
        ? "show an API example"
        : "show a " + memory.helpLanguage + " example";
    if (/^(?:an? |help with an? )?error$/.test(reply))
      return "why is my code wrong";
    if (/^(?:explain )?(?:a )?concept$/.test(reply))
      return "explain " + memory.helpLanguage;
  }
  return input;
}
