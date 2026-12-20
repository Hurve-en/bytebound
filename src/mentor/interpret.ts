import { blocked } from "../../supabase/functions/_shared/guard";
import { z } from "zod";
import { facts, type Field } from "./profile";
import { parseLocal } from "./parse";
export const result = z.strictObject({
  mode: z.enum(["llm", "embedding", "local"]),
  facts: facts.partial(),
});
export async function interpret(text: string, field: Field, online: boolean) {
  if (blocked(text))
    return { data: {} as import("./profile").Draft, note: "Invalid message" };
  const local = parseLocal(text, field);
  if (!online) return { data: local, note: "" };
  if (!navigator.onLine)
    return { data: local, note: "Offline · using guided mode" };
  try {
    const { cloud } = await import("../cloud/client");
    const { data, error } = await cloud.functions.invoke("interpret", {
      body: { field, text },
      signal: AbortSignal.timeout(9500),
    });
    if (error) throw error;
    const response = result.parse(data);
    const remote = response.facts;
    if (response.mode === "embedding" && local.goals) delete remote.goals;
    return {
      data: { ...local, ...remote },
      note:
        response.mode === "llm"
          ? "AI suggestion · check your details"
          : response.mode === "embedding"
            ? "AI goal match · check your details"
            : "Guided mode",
    };
  } catch {
    return { data: local, note: "AI unavailable · using guided mode" };
  }
}
