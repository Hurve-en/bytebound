export function pythonLiteral(value: unknown): string {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (Array.isArray(value))
    return "[" + value.map(pythonLiteral).join(", ") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value).map(
      ([k, v]) => JSON.stringify(k) + ": " + pythonLiteral(v),
    );
    return "{" + entries.join(", ") + "}";
  }
  return JSON.stringify(value);
}
