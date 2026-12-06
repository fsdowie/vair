// Guest (anonymous sign-in) helpers shared by the edge functions.
//
// Anonymous users hold a real JWT and pass supabase.auth.getUser() like any
// registered user, so every function that is not meant for guests must reject
// them explicitly with guestForbidden().
import type { User } from "https://esm.sh/@supabase/supabase-js@2";

// Questions a guest may ask in total before they must register. Each new
// conversation counts once; answering VAiR's clarifying questions is free.
export const GUEST_QUESTION_LIMIT = 2;
// Hard ceiling on all guest messages, follow-ups included. Follow-up status
// comes from the history the browser sends, so this stops a guest faking
// "follow-ups" to dodge GUEST_QUESTION_LIMIT.
export const GUEST_MESSAGE_LIMIT = 8;
// Guest questions per IP in a rolling 24h. High enough for a whole referee
// clinic or stadium on one shared IP; low enough to stop scripts.
export const GUEST_IP_DAILY_LIMIT = 20;

export const isGuest = (user: User | null | undefined) =>
  (user as { is_anonymous?: boolean } | null)?.is_anonymous === true;

export function guestForbidden(corsHeaders: Record<string, string>) {
  return new Response(
    JSON.stringify({ error: "Please register to use this feature.", guest: true }),
    { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}

// Salted SHA-256 of the caller's IP: the raw IP is never stored.
export async function hashClientIp(req: Request): Promise<string | null> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim()
    || req.headers.get("x-real-ip")
    || req.headers.get("cf-connecting-ip");
  if (!ip) return null;
  const salt = Deno.env.get("IP_HASH_SALT") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
