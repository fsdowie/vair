import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  APP_URL, EMAIL_RE, accountEmail, corsHeaders, createInvitation, escapeHtml, findUserByEmail, isEnded, json,
  renderActionEmail, sendEmail,
} from "../_shared/email.ts";

// Public endpoint (no user session) behind the "Sign up" form. Sign-up is
// instant: the person gets the "create your password" email straight away
// (a personal invitation link, see migration 018 and accept-invite), so
// clicking it proves they own the address. No admin approval needed.
//
// Requests are held for admin approval instead, as before (Admin panel →
// Access Requests), when sending is unsafe or fails: more than
// SIGNUP_EMAILS_PER_HOUR sign-up emails in the last hour (a script signing
// up other people's addresses), or Resend failing.
//   POST { first_name, last_name, email, website? }  — website is a honeypot
//   → { status: "sent" | "requested" | "pending" | "exists" | "ended" }
//     sent: check your email; requested/pending: held for approval.
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const NOTIFY_EMAIL = Deno.env.get("ACCESS_REQUEST_NOTIFY_EMAIL") ?? "vaireferee@gmail.com";
const SIGNUP_EMAILS_PER_HOUR = 30;
// Asking again within this window doesn't send another email, so the form
// can't be used to flood someone's inbox.
const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const firstName = clean(body.first_name, 60);
    const lastName = clean(body.last_name, 60);
    const email = clean(body.email, 254).toLowerCase();

    // Bots fill every field; people never see this one. Pretend it worked.
    if (clean(body.website, 200)) return json({ status: "sent" });

    if (!firstName || !lastName) throw new Error("First and last name are required");
    if (!EMAIL_RE.test(email)) throw new Error("Please enter a valid email address");

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const existingUser = await findUserByEmail(supabaseAdmin, email);
    if (existingUser) return json({ status: isEnded(existingUser) ? "ended" : "exists" });

    const { data: existing, error: lookupErr } = await supabaseAdmin
      .from("access_requests")
      .select("id, status, last_emailed_at, email_count")
      .eq("email", email)
      .maybeSingle();
    if (lookupErr) throw new Error(lookupErr.message);

    const fullName = `${firstName} ${lastName}`;
    const now = new Date();

    // Emailed a link a few minutes ago: don't send another one.
    if (existing?.last_emailed_at && now.getTime() - new Date(existing.last_emailed_at).getTime() < RESEND_COOLDOWN_MS) {
      return json({ status: "sent" });
    }

    // Save (or reset) the request first: the invitation links to it.
    const row = { first_name: firstName, last_name: lastName, email, status: "pending", created_at: now.toISOString() };
    let requestId = existing?.id as string | undefined;
    if (existing) {
      const { error } = await supabaseAdmin.from("access_requests").update(row).eq("id", existing.id);
      if (error) throw new Error(error.message);
    } else {
      const { data, error } = await supabaseAdmin.from("access_requests").insert(row).select("id").single();
      if (error) throw new Error(error.message);
      requestId = data.id;
    }

    const { count: recentEmails } = await supabaseAdmin
      .from("access_requests")
      .select("id", { count: "exact", head: true })
      .gte("last_emailed_at", new Date(now.getTime() - 60 * 60 * 1000).toISOString());

    let sendError: string | null = null;
    if ((recentEmails ?? 0) >= SIGNUP_EMAILS_PER_HOUR) {
      sendError = `More than ${SIGNUP_EMAILS_PER_HOUR} sign-ups in the last hour`;
    } else {
      try {
        const link = await createInvitation(supabaseAdmin, {
          email,
          kind: "access_request",
          first_name: firstName,
          last_name: lastName,
          access_request_id: requestId,
          invited_by: null,
        });
        const sent = await sendEmail(email, accountEmail(firstName, link, "signup"));
        await supabaseAdmin.from("outreach_emails").insert({
          kind: "access_invite",
          email,
          recipient_name: fullName,
          sent_by: null,
          status: sent.ok ? "sent" : "failed",
          error: sent.error,
        });
        if (!sent.ok) sendError = sent.error;
      } catch (err) {
        sendError = err instanceof Error ? err.message : String(err);
      }
    }

    if (!sendError) {
      await supabaseAdmin.from("access_requests").update({
        status: "activated",
        activated_at: now.toISOString(),
        last_emailed_at: now.toISOString(),
        email_count: (existing?.email_count ?? 0) + 1,
      }).eq("id", requestId);

      // FYI only: nothing for the admin to do.
      const fyi = renderActionEmail({
        subject: `[VAiR] New sign-up: ${fullName}`,
        greeting: "New sign-up",
        headline: `${escapeHtml(fullName)} signed up for VAiR.`,
        body: `<strong style="color:#ffffff;">Name:</strong> ${escapeHtml(fullName)}<br>
               <strong style="color:#ffffff;">Email:</strong> ${escapeHtml(email)}<br><br>
               They were emailed a link to create their password. Nothing to do: the
               <strong style="color:#ffffff;">Access Requests</strong> tab shows whether they've connected.`,
        bodyText: `Name: ${fullName}\nEmail: ${email}\n\nThey were emailed a link to create their password. Nothing to do.`,
        ctaLabel: "Open VAiR Admin →",
        ctaUrl: APP_URL,
        footnote: "Reply to this email to write to them directly.",
      });
      const notified = await sendEmail(NOTIFY_EMAIL, fyi, email);
      if (!notified.ok) console.error("Sign-up notification failed:", notified.error);
      return json({ status: "sent" });
    }

    // Couldn't send: hold the request for an admin, as before.
    console.error("Sign-up email not sent, held for approval:", sendError);
    const notification = renderActionEmail({
      subject: `[VAiR] Sign-up waiting for approval: ${fullName}`,
      greeting: "Sign-up waiting for approval",
      headline: `${escapeHtml(fullName)} would like to use VAiR.`,
      body: `<strong style="color:#ffffff;">Name:</strong> ${escapeHtml(fullName)}<br>
             <strong style="color:#ffffff;">Email:</strong> ${escapeHtml(email)}<br><br>
             Their sign-up email wasn't sent automatically (${escapeHtml(sendError)}).
             Open the <strong style="color:#ffffff;">Access Requests</strong> tab in the VAiR Admin panel to activate
             the account — they'll get an email with a link to create their password.`,
      bodyText: `Name: ${fullName}\nEmail: ${email}\n\nTheir sign-up email wasn't sent automatically (${sendError}). Open the Access Requests tab in the VAiR Admin panel to activate the account.`,
      ctaLabel: "Open VAiR Admin →",
      ctaUrl: APP_URL,
      footnote: "Reply to this email to write to the requester directly.",
    });
    const sent = await sendEmail(NOTIFY_EMAIL, notification, email);
    if (!sent.ok) console.error("Access request notification failed:", sent.error);

    return json({ status: existing?.status === "pending" ? "pending" : "requested" });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 400);
  }
});
