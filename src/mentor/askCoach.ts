import { blocked, safeReply } from "../../supabase/functions/_shared/guard";
import { z } from "zod";
import type { Reply } from "./coach";
const answer = z.strictObject({
  mode: z.literal("coach"),
  message: z.string().trim().min(1).max(420),
});
export async function askCoach(text: string): Promise<Reply | undefined> {
  if (blocked(text) || !navigator.onLine) return;
  try {
    const { cloud } = await import("../cloud/client");
    const { data, error } = await cloud.functions.invoke("interpret", {
      body: { field: "coach", text },
      signal: AbortSignal.timeout(9500),
    });
    if (error || data?.mode === "local") return;
    const { message } = answer.parse(data);
    if (!safeReply(message)) return;
    const parts = message.split("```");
    if (parts.length === 1) return { message, mood: "nod" };
    const match = /^(python|javascript|sql)\r?\n([\s\S]+)$/i.exec(parts[1]);
    if (!match || parts.length !== 3) return;
    return {
      message:
        [parts[0], parts[2]]
          .map((t) => t.trim())
          .filter(Boolean)
          .join(" ") || "Here’s an example.",
      code: match[2].trimEnd(),
      memory: { topic: match[1].toLowerCase() },
      mood: "nod",
    };
  } catch {
    return;
  }
}
