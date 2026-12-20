const corrections: Record<string, string> = {
  pyhton: "python",
  pythn: "python",
  phyton: "python",
  javscript: "javascript",
  javasript: "javascript",
  javascritp: "javascript",
  sqltite: "sqlite",
  varibles: "variables",
  funtions: "functions",
  dont: "don't",
  whats: "what's",
  im: "i'm",
  idk: "not sure",
};
export function phrasing(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replaceAll("’", "'")
    .replace(/\s+/g, " ")
    .replace(/\b[a-z]+\b/g, (w) =>
      Object.hasOwn(corrections, w) ? corrections[w] : w,
    )
    .replace(/^(?:(?:hello|hi|hey)[,! ]+)?byte\b[,!: ]+(?=\w)/, "")
    .replace(/^(?:please |pls |plz )/, "")
    .replace(/^can (?:you|u) (?:please )?explain /, "explain ")
    .replace(
      /\bgusto ko(?:ng)? (?:matuto (?:ng |mag)|aralin (?:ang )?)/,
      "i want to learn ",
    )
    .replace(/^gusto ko(?:ng)? maging /, "i want to become ")
    .replace(
      /^(?:ano (?:ba )?(?:ang |yung |ibig sabihin ng )?|what's )/,
      "what is ",
    )
    .replace(/^paano (?:ba )?(?:ko )?/, "how do i ");
}
export const asking = (s: string) =>
  /^(how|why|who|where|when|what|which|can|could|should|would|will|does|do you|are|is|did|tell me|explain|show me|give me|quiz me|teach me|help me|i need help|i need advice|i have a question|i'm stuck|i'm confused|i feel|i'm struggling|i'm overwhelmed|i don't understand|bakit|pwede|puwede)\b|\?$/.test(
    s,
  );
export const changeGoal = (s: string) =>
  /^(?:actually,? )?(?:new goal|start over|switch to|change (?:my )?goal|i (?:want|would like) to (?:be|become|learn|study|focus|practice)|my goal is)\b/.test(
    s,
  );

const duration =
  /\b(?:min|mins|minutes?|hours?|hrs?|days?|times?|weekends?|weekdays?|daily|every day|once a week|twice a week)\b|\d(?:h|m|x|mins?|minutes?|hrs?)\b/;
export function scheduleRequest(s: string) {
  if (!duration.test(s)) return false;
  return (
    /^(?:(?:please )?(?:change|set|update|adjust|switch|make) (?:it |my (?:study )?(?:plan|schedule|sessions?) |to )|i (?:can|could|want to|will) (?:study|practice|spend|commit|learn|code)\b|i (?:only )?have .*(?:free|available|to study|to practice)|i'm (?:free|available)\b)/.test(
      s,
    ) ||
    /^(?:\d|one|two|three|four|five|six|seven|ten|fifteen|twenty|thirty|forty|sixty|half|an?|hours?|mins?|minutes?|days?|times?|per|each|for|session|sessions|daily|every|day|night|weekly|week|weekends?|weekdays?|once|twice|and|on|x|h|hrs?|[ ,.!])+$/u.test(
      s,
    )
  );
}
export const offTopic = (s: string) =>
  /\b(weather|forecast|horoscope|lottery|football|basketball|movies?|pizza|recipes?|stock price|sports scores?|capital of|president of|tell me a joke)\b/.test(
    s,
  ) &&
  !/\b(code|build|app|script|api|program|query|database|dataset|project|python|javascript|sql)\b/.test(
    s,
  );
