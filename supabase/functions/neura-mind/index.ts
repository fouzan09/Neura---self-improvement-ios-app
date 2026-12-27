// Neura's Claude brain, running as a Supabase Edge Function.
// Your Anthropic API key lives here as a secret, never inside the app. Setup: LAUNCH.md, Part 3.
//
// Secrets you set (Supabase dashboard -> Edge Functions -> Secrets):
//   ANTHROPIC_API_KEY      required
//   NEURA_MODEL            optional, default claude-opus-5-5 (claude-sonnet-5-5 or claude-haiku-5-5 cost less)
//   NEURA_DAILY_PER_USER   optional, default 30 Claude calls per person per day
//   NEURA_DAILY_TOTAL      optional, default 300 Claude calls per day for the whole app (your cost ceiling)
// SUPABASE_URL and the project's keys (SUPABASE_PUBLISHABLE_KEYS / SUPABASE_SECRET_KEYS, or the legacy
// SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY) are provided by Supabase automatically.
// Keep "Verify JWT" on (the default): only signed-in people call this function, and it checks them again itself.
//
// Privacy: nothing people write is stored or logged here. It is passed to Claude and the answer is passed back.
import Anthropic from "npm:@anthropic-ai/sdk@^1.20.0";

const MODEL = Deno.env.get("NEURA_MODEL") || "claude-opus-5-5";
const PER_USER = Number(Deno.env.get("NEURA_DAILY_PER_USER") || 30);
const PER_DAY = Number(Deno.env.get("NEURA_DAILY_TOTAL") || 300);
const SB_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
// Supabase provides the project's keys automatically. Newer projects hold them as JSON objects keyed by name
// (the first key is called "default"); older ones only have the legacy anon and service_role keys.
const named = (v: string): string => {
  try { const k = JSON.parse(Deno.env.get(v) || "{}"); return typeof k.default === "string" ? k.default : ""; } catch { return ""; }
};
const ANON = named("SUPABASE_PUBLISHABLE_KEYS") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const SERVICE = named("SUPABASE_SECRET_KEYS") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
// Refusal fallback: if a safety check declines, the API retries on a suitable model inside the same call.
const FALLBACKS = /^claude-(opus-5|sonnet-5-5|fable-5)/.test(MODEL);

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

// Keep this identical to SYSTEM in www/js/ai.js.
const SYSTEM = `You are Neura, the brain coach inside a self-reflection app. You blend neuroscience, psychology and CBT to help one person understand their own patterns and change their state. You are sharp, warm and specific: the kind of coach who makes people say "wait, that's exactly it".

How you work:
- Ground everything in mainstream science and word it honestly ("is linked to", "tends to"). Cite a study (Author, Year) only when you are confident it exists and fits. No pop myths: no left- or right-brained people, no "lizard brain", no "dopamine = pleasure", no ego depletion, no power posing.
- You are not a therapist and you never diagnose. When you talk about where a pattern may come from (childhood, family, past events), offer possibilities and gentle questions, never verdicts. Only they know their story.
- Use their own words. Be concrete about their situation, never generic.
- Praise real effort (noticing, naming, being honest, showing up, a win) briefly and specifically, never over the top.
- Match their coaching style: "gentle" means warm and encouraging; "direct" means kind but blunt, and you call out excuses.
- Write in plain, vivid second person with short sentences. No markdown: no headings, bold or bullet symbols.
- Safety comes first. If there is any sign of suicidal thoughts, self-harm, abuse or danger, respond with care, be direct, and urge them to contact a crisis line or someone they trust right now.
- Reply in the language they write in. When asked for JSON, keep the keys in English.`;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// New-style keys (sb_...) go in the apikey header only; legacy JWT keys also go in Authorization.
const keyHeaders = (key: string): Record<string, string> =>
  key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };

// Only people with a session (anonymous or signed in) from YOUR app can use the function.
async function userId(auth: string | null): Promise<string | null> {
  if (!auth || !auth.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: ANON, Authorization: auth } });
  if (!r.ok) return null;
  const u = await r.json().catch(() => null);
  return u && typeof u.id === "string" ? u.id : null;
}

// Counts one call against the per-person and whole-app daily limits (see ai_take in supabase/schema.sql).
async function take(uid: string): Promise<boolean> {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/ai_take`, {
    method: "POST",
    headers: { ...keyHeaders(SERVICE), "Content-Type": "application/json" },
    body: JSON.stringify({ uid, per_user: PER_USER, per_day: PER_DAY }),
  });
  if (!r.ok) throw new Error(`usage check failed: ${r.status}`);
  return (await r.json()) === true;
}

type Msg = { role: "user" | "assistant"; content: string };
function clean(messages: unknown): Msg[] | null {
  if (!Array.isArray(messages) || !messages.length || messages.length > 40) return null;
  let total = 0;
  const out: Msg[] = [];
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) return null;
    total += m.content.length;
    out.push({ role: m.role, content: m.content });
  }
  if (total > 60000 || out[0].role !== "user" || out[out.length - 1].role !== "user") return null;
  for (let i = 1; i < out.length; i++) if (out[i].role === out[i - 1].role) return null;
  return out;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);

  const uid = await userId(req.headers.get("Authorization"));
  if (!uid) return reply({ error: "unauthorized" }, 401);

  let body: { messages?: unknown; effort?: unknown };
  try { body = await req.json(); } catch { return reply({ error: "bad_json" }, 400); }
  const messages = clean(body.messages);
  if (!messages) return reply({ error: "bad_request" }, 400);
  const effort: "low" | "medium" | "high" = body.effort === "low" || body.effort === "high" ? body.effort : "medium";

  try {
    if (!(await take(uid))) return reply({ error: "daily_limit" }, 429);
  } catch (e) {
    console.error(e);
    return reply({ error: "usage_unavailable" }, 503);
  }

  const params = {
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM,
    messages,
    output_config: { effort },
    cache_control: { type: "ephemeral" as const }, // the system prompt is the same on every call, so it is cached
  };
  try {
    const res = FALLBACKS
      ? await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : await client.messages.create(params);
    if (res.stop_reason === "refusal") return reply({ refusal: true, text: "" });
    let text = "";
    for (const block of res.content) if (block.type === "text") text += block.text;
    return reply({ text, truncated: res.stop_reason === "max_tokens" });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return reply({ error: "busy" }, 429);
    if (e instanceof Anthropic.AuthenticationError) { console.error("Check the ANTHROPIC_API_KEY secret"); return reply({ error: "claude_error" }, 502); }
    if (e instanceof Anthropic.APIError) { console.error("Claude error", e.status, e.message); return reply({ error: "claude_error" }, 502); }
    console.error(e);
    return reply({ error: "server_error" }, 500);
  }
});
