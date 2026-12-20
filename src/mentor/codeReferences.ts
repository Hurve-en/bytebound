const topics: [RegExp, string][] = [
  [/\b(?:api|apis|json|http|response body)\b/, "api"],
  [/\b(?:group by|count rows|count(?=\()|aggregate)\b/, "group"],
  [
    /\bjoins?\b(?! (?:a |the )?(?:course|class|team|club|community|server|group|channel)\b)/,
    "join",
  ],
  [
    /\b(?:select (?:from|statement|query|rows)|filter rows|where clause)\b/,
    "filter",
  ],
  [/\b(?:loops?|range|iterate)\b/, "loop"],
  [/\b(?:functions?|add two numbers|return statement)\b/, "function"],
  [/\b(?:arrays?|lists?|append)\b/, "list"],
  [
    /\b(?:conditionals?|if (?:statement|else|condition)|if-else|else if)\b/,
    "condition",
  ],
  [/\b(?:print|console\.log|variables?|hello world)\b/, "output"],
];
const unsupported =
  /(?:^|\s)(?:c\+\+|c#|c|java|rust|ruby|kotlin|swift|php|typescript|ts|dart|golang|scala|lua|perl|elixir|haskell|html|css|react)(?=$|[\s?.,!])|\b(?:in|using|with) go(?:lang)?\b/;
const languageNames = "(?:js|javascript|python|py|sql|sqlite)";
const languageChange = new RegExp(
  "^(?:and |now |how about |what about |same (?:thing )?|(?:show|write|do|convert|translate|rewrite) (?:me )?(?:it |that |this |the same (?:thing |code |example )?)?)?(?:in |to |using )?" +
    languageNames +
    "(?: instead)?$",
);

export function codeReferences(text: string) {
  const s = text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[?.!]+$/, "")
    .replace(/,? please$/, "")
    .replace(/^(?:please |(?:can|could|would) you (?:please )?)/, "");
  const language = /\b(?:javascript|js)\b/.test(s)
    ? "js"
    : /\b(?:python|py)\b/.test(s)
      ? "python"
      : /\b(?:sql|sqlite)\b/.test(s)
        ? "sql"
        : undefined;
  const change = languageChange.test(s);
  const replay =
    /^(?:show (?:me )?(?:it|that|the code|the example)(?: again)?|repeat (?:it|that|the example)|same example)$/.test(
      s,
    );
  const explain =
    /^(?:explain|walk me through|what does|how does|why|line by line|break (?:it|that) down|i (?:don['’]?t|do not) (?:get|understand)|what['’]?s happening)(?: (?:it|this|that|the code|that code|the example|each line|line by line|step by step|work|do|mean|please|again|more simply|in simple terms|here))*$/.test(
      s,
    );
  return {
    s,
    named: topics.find(([pattern]) => pattern.test(s))?.[1],
    language,
    change,
    replay,
    explain,
    unsupported: unsupported.test(s),
  };
}
