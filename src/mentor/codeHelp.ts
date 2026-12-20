import { examples } from "./codeExamples";
import { codeReferences } from "./codeReferences";
import { codeIssue } from "./codeIssues";

type Help = { message: string; code?: string; topic?: string };
export function codeHelp(text: string, previous?: string): Help | undefined {
  const issue = codeIssue(text);
  if (issue)
    return {
      ...issue,
      code: issue.topic ? examples[issue.topic]?.[0] : undefined,
    };
  const {
    s,
    named,
    language: lang,
    change,
    replay,
    explain,
    unsupported,
  } = codeReferences(text);
  if (
    /\b(?:career|goal|goals|my plan|my schedule|roadmap|progress|study plan|become|want to learn|want to study)\b/.test(
      s,
    )
  )
    return;
  const last =
    previous && Object.hasOwn(examples, previous) ? previous : undefined;
  if (last && explain) {
    const [code, , message] = examples[last];
    return { message, code, topic: last };
  }
  if (
    /\b(?:syntaxerror|debug|fix (?:this|my code)|error in my code|not working)\b/.test(
      s,
    )
  )
    return {
      message:
        "Which line fails? Share the language, the smallest relevant snippet and the exact error. Leave out private values.",
    };
  const requested =
    /\b(?:show|give|write|example|sample|snippet|syntax|code|how (?:do|can|to|would)|demonstrate|implement)\b/.test(
      s,
    );
  if (
    unsupported &&
    (requested ||
      (last &&
        /^(?:now |and |what about |how about |in |using |convert |translate |rewrite )/.test(
          s,
        )))
  )
    return {
      message:
        "My built-in examples cover Python, JavaScript and SQL. Try “Show a Python loop” or “Show a JavaScript function”.",
    };
  if (!requested && !(last && (change || replay))) return;
  const category =
    named ??
    (lang === "sql" && /\bcount\b/.test(s) ? "group" : undefined) ??
    (last && (change || replay) ? last.split(":")[1] : undefined);
  const sql = category && ["join", "group", "filter"].includes(category);
  const previousLanguage = last?.split(":")[0];
  const language =
    lang ?? (sql ? "sql" : previousLanguage === "js" ? "js" : "python");
  const kind =
    category ??
    (lang === "sql" &&
    /\b(?:select|filter|example|sample|snippet|query)\b/.test(s)
      ? "filter"
      : lang &&
          /^(?:show me |give me |show |give )?(?:an? )?(?:(?:simple|basic|short) )?(?:(?:python|javascript|py|js) (?:code )?(?:sample|example|snippet)|(?:sample|example|snippet) in (?:python|javascript|py|js))$/.test(
            s,
          )
        ? "output"
        : undefined);
  if (
    !kind ||
    /\b(?:while|nested|recursive|recursion|sort|fibonacci|factorial|binary search|window function|union|update|insert|delete from)\b/.test(
      s,
    )
  )
    return;
  const topic = language + ":" + kind;
  const item = examples[topic];
  if (!item) {
    if (last && change)
      return {
        message:
          language === "sql"
            ? "I can’t translate that example directly into SQL. Try “Show me a SQL join” or “Show me a SQL filter”."
            : "That example uses a SQL query. I can walk through the query or show a Python or JavaScript example on another topic.",
        topic: last,
      };
    return;
  }
  return { message: item[1], code: item[0], topic };
}
