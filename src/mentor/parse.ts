import { targets } from "./route";
import { goals, projects, skills, type Draft, type Field } from "./profile";
const goalPatterns = [
  /\bfull[ -]?stack\b|both sides of (?:a )?web|websites?.*database/,
  /\b(?:back[ -]?end|server[ -]?side)\b/,
  /\bai\b|machine learning|artificial intelligence|neural networks?|train (?:a )?models?/,
  /\bcyber|\bsecurity\b|protect networks/,
  /\bpython\b/,
  /\bapis?\b|http requests?|rest endpoints?/,
  /explor|unsure|don't know|not sure/,
  /\brust\b|\bios\b|mobile|swift|front[ -]?end|game dev/,
];
const projectPatterns = [
  /task (manager|tracker|management)|to[ -]?do/,
  /chat[ -]?bot/,
  /dashboard|analy[sz]/,
  /web service|rest api/,
  /explore first|no project/,
];
const tags = [
  /html/,
  /css/,
  /\bjs\b|javascript/,
  /\bpython\b/,
  /variables?/,
  /condition|if statement/,
  /lists?/,
  /loops?/,
  /functions?/,
  /\bapis?\b/,
];
const numbers: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  ten: 10,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  sixty: 60,
};
function schedule(text: string, field: Field) {
  const s = text
    .replace(/\bhalf (?:an? )?hour\b/g, "30 min")
    .replace(/\ban hour\b/g, "60 min")
    .replace(/\b[a-z]+\b/g, (w) =>
      Object.hasOwn(numbers, w) ? String(numbers[w]) : w,
    )
    .replace(/\btwice a week\b/g, "2 days")
    .replace(/\bonce a week\b/g, "1 day");
  // Reject malformed values rather than extracting a plausible trailing digit.
  if (/[−-]\s*\d|\d[.:/]\d|\d\s+(or|to)\s+\d/.test(s)) return {};
  const m = s.match(/\b(\d+)\s*(min(?:ute)?s?|hours?|hrs?|h)\b/);
  const d = s.match(/\b(\d+)\s*(?:days?|times?|x(?: a week)?)\b/);
  const n = /^\d+[.!]?$/.test(s) ? parseInt(s, 10) : undefined;
  const minutes = m
    ? +m[1] * (m[2].startsWith("h") ? 60 : 1)
    : field === "minutes"
      ? n
      : undefined;
  const days = d
    ? +d[1]
    : /weekends?\b/.test(s)
      ? 2
      : /weekdays?\b/.test(s)
        ? 5
        : /daily|every (day|night)|a day/.test(s)
          ? 7
          : field === "days"
            ? n
            : undefined;
  return { minutes, days };
}
export function parseLocal(text: string, field: Field): Draft {
  const s = text.trim().toLowerCase().replaceAll("’", "'");
  const d: Draft = {};
  if (field === "goals") {
    const target = targets(s);
    const both = /front[ -]?end.*back[ -]?end|back[ -]?end.*front[ -]?end/.test(
      target,
    );
    const found = goals.filter((_, i) => goalPatterns[i].test(target));
    if (both) {
      if (!found.includes("Full-stack")) found.unshift("Full-stack");
      const backend = found.indexOf("Backend");
      if (backend >= 0) found.splice(backend, 1);
    }
    if (
      found.includes("Full-stack") ||
      found.includes("Backend") ||
      found.includes("API engineering")
    ) {
      const other = found.indexOf("Other");
      if (other >= 0) found.splice(other, 1);
    }
    const roles = found.filter(
      (g) => g !== "Python" && g !== "API engineering",
    );
    if (found.length) d.goals = roles.length ? roles : found;
  }
  const intent = targets(s);
  const project = /\bno project\b/.test(s)
    ? "Explore first"
    : projects.find((_, i) => projectPatterns[i].test(intent));
  if (project) {
    d.project = project;
    if (field === "goals" && !d.goals) d.goals = ["Explore"];
  }
  for (const part of s.split(
    /\bbut\b|[.!;]|,\s*i\b|\band (?=i\b|want|need|struggle|not|don't)/,
  )) {
    if (
      /\bnot (?:a |an )?(?:beginner|newbie|expert|advanced|intermediate)\b/.test(
        part,
      )
    )
      continue;
    const novice =
      /beginner|baguhan|wala (?:pa )?akong experience|\bnew\b|never|no experience|newbie|none|nothing|no knowledge|haven.t written|zero|don.t know/.test(
        part,
      );
    const weak =
      novice ||
      /not (?:comfortable|familiar|confident)|struggl|difficult|weak|don't know|new to|beginner|hard for/.test(
        part,
      );
    const strong =
      /know|comfortable|understand|familiar|experience|written|built|practiced/.test(
        part,
      );
    const list = skills.filter((_, i) => tags[i].test(part));
    if (list.length && (weak || strong)) {
      const key = weak ? "gaps" : "known";
      d[key] = [...new Set([...(d[key] ?? []), ...list])];
    }
    if (/python/.test(part) || (field === "level" && !list.length)) {
      if (/unsure|not sure/.test(part)) d.level = "Unsure";
      else if (novice) d.level = "New";
      else if (/not (comfortable|confident|familiar)/.test(part))
        d.level = "Unsure";
      else if (/comfortable|advanced|expert/.test(part))
        d.level = "Comfortable";
      else if (strong || /some practice|intermediate|basic/.test(part))
        d.level = "Some practice";
    }
  }
  if (d.gaps && d.known)
    d.known = d.known.filter((skill) => !d.gaps?.includes(skill));
  const { minutes, days } = schedule(s, field);
  if (minutes !== undefined && minutes > 0 && minutes <= 240)
    d.minutes = minutes;
  if (days !== undefined && days > 0 && days <= 7) d.days = days;
  return d;
}
