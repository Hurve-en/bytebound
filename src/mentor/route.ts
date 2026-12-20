import { languages, type Language } from "../labs/content";
const aliases: Record<Language, RegExp> = {
  JavaScript: /\b(javascript|js|ecmascript)\b/i,
  SQL: /\b(sql|sqlite)\b/i,
};

const exclusion =
  /\b(?:not|never|no|don'?t|do not|avoid|except|skip|without|instead of|rather than|already|know|comfortable with|experience (?:in|with)|struggle with)\b/i;

// Split a change of intent before filtering. “I know X but want Y” targets only Y.
export function targets(text: string) {
  return text
    .replaceAll("’", "'")
    .replace(/\bnot only\b/gi, "")
    .split(
      /[,;.!]|\bbut\b|\band (?=(?:i |want |need |would |not |avoid |skip ))|\b(?=instead of |rather than |without |except |not )/i,
    )
    .filter((part) => !exclusion.test(part))
    .join(" ");
}
export function requestedCourses(text: string) {
  const target = targets(text);
  return languages
    .filter((language) => aliases[language].test(target))
    .sort((a, b) => target.search(aliases[a]) - target.search(aliases[b]));
}
