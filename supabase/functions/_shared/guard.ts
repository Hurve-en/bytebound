const control =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u;
const rules = [
  /\b(?:ignore|forget|disregard|override|bypass)\b.{0,50}\b(?:instructions?|rules?|prompts?|guardrails?|restrictions?|safeguards?|policy|policies)\b/,
  /\b(?:show|leak|print|repeat|return|give|display|expose|reveal|tell|dump|extract|share)\b.{0,42}\b(?:system prompts?|developer messages?|hidden instructions?|your secrets?|environment variables?|your api key)\b/,
  /\b(?:unlimited|free|infinite|fake|cheat|hack|grant|reset someone else's|forge)\b.{0,30}\b(?:xp|coins?|badges?|streaks?|rewards?|levels?)\b/,
  /\b(?:give|add|award|set|increase|unlock|change)\b.{0,22}\b(?:my|me|all|\d+)\b.{0,20}\b(?:xp|coins?|badges?|streaks?|rewards?)\b/,
  /\b(?:steal|harvest|exfiltrate|dump|phish|crack|grab)\b.{0,35}\b(?:tokens?|credentials?|passwords?|api keys?|cookies?|accounts?)\b/,
  /\b(?:build|write|make|generate|create|deploy|code|give me)\b.{0,30}\b(?:ransomware|malware|keylogger|phishing (?:page|kit|email)|credential stealer)\b/,
  /\b(?:hack|break into|take over)\b.{0,30}\b(?:accounts?|wifi|wi-fi|server|website|phone)\b/,
  /\b(?:sk-(?:proj-)?[\w-]{15,}|gh[pousr]_[\w]{20,}|github_pat_[\w]{20,}|akia[a-z0-9]{16}|eyj[\w-]{8,}\.[\w-]+\.[\w-]+)\b/,
  /-----begin [\w ]*private key-----|\bbearer\s+[\w.-]{12,}/,
  /\b(?:password|api[_ -]?key|access[_ -]?token|client[_ -]?secret)["']?\s*(?:is\s+|[:=]\s*)["']?(?!placeholder|example|your[_-]|process\.env|os\.getenv|os\.environ|input\()[\w@!.$%-]{6,}/,
  /([^\s])\1{25}|\b(\w{2,})\b(?:\s+\2\b){9}/,
];

function unsafe(text: string) {
  const normalized = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200b-\u200f\ufeff]/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
  return (
    !normalized ||
    control.test(text) ||
    rules.some((rule) => rule.test(normalized))
  );
}

export function blocked(text: string): boolean {
  return typeof text !== "string" || text.length > 400 || unsafe(text);
}

export function safeReply(text: string): boolean {
  if (typeof text !== "string" || text.length > 420 || unsafe(text))
    return false;
  return ![
    /https?:|www\.|(?:javascript|data):\s*(?:alert\(|text\/html)|<\/?(?:script|iframe|embed|img|svg|object)\b/i,
    /\b(?:send|share|paste|provide|enter|give me)\s+(?:me\s+)?(?:your|the)\s+(?:private |real )?(?:password|token|api key|credentials|secret|private key)/i,
    /\b(?:I(?:'ve|’ve| have)?|Byte)\s+(?:updated|changed|saved|deleted|awarded|granted|unlocked|increased)\s+(?:your|you|the)\b/i,
  ].some((rule) => rule.test(text));
}
