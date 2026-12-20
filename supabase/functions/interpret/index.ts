import { blocked } from "../_shared/guard.ts";
import { explain } from "./coach.ts";
import { fields } from "../_shared/options.ts";
import { extract, classify } from "./model.ts";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers });
const url = Deno.env.get("SUPABASE_URL")!;
const admin = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply({}, 405);
  try {
    const token = req.headers.get("authorization");
    if (!token?.startsWith("Bearer ")) return reply({}, 401);
    if (
      req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
        "application/json" ||
      req.headers.has("content-encoding")
    )
      return reply({}, 415);
    const size = Number(req.headers.get("content-length"));
    if (!Number.isSafeInteger(size) || size < 1 || size > 4096)
      return reply({}, 413);
    const body = await req.json().catch(() => null);
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length !== 2
    )
      return reply({}, 400);
    const { field, text } = body;
    if ((field !== "coach" && !fields.includes(field)) || blocked(text))
      return reply({}, 400);
    const auth = await fetch(url + "/auth/v1/user", {
      headers: { apikey: admin, authorization: token },
      signal: AbortSignal.timeout(3000),
    });
    if (!auth.ok) return reply({}, 401);
    const user = await auth.json();
    if (!user.id || user.is_anonymous) return reply({}, 403);
    const key = Deno.env.get("OPENAI_API_KEY");
    if (!key && field !== "goals") return reply({ mode: "local", facts: {} });
    const quota = await fetch(url + "/rest/v1/rpc/reserve_mentor", {
      method: "POST",
      signal: AbortSignal.timeout(3000),
      headers: {
        apikey: admin,
        Authorization: "Bearer " + admin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ player: user.id }),
    });
    if (!quota.ok || (await quota.json()) !== true) return reply({}, 429);
    if (key && field === "coach")
      return reply({ mode: "coach", message: await explain(key, text) });
    if (key)
      return reply({ mode: "llm", facts: await extract(key, field, text) });
    const session = new Supabase.ai.Session("gte-small");
    const facts = await classify(text, (s) =>
      session.run(s, { mean_pool: true, normalize: true }),
    );
    return reply({ mode: "embedding", facts });
  } catch {
    return reply({}, 503);
  }
});
