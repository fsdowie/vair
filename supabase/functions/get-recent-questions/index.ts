import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { hashClientIp } from '../_shared/guest.ts';
import { SUBBUTEO } from '../_shared/subbuteo.ts';
import { detectRuleset, RULESETS } from '../_shared/rulesets.ts';
import { finishAnswer } from '../_shared/answers.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const TRENDING_COUNT = 10;
// How far back (in asked questions) to look for trending candidates.
const CANDIDATE_POOL = 500;
// Every open counts, so cap how many clicks one IP can add per hour; past
// this the click is quietly ignored (the answer still opens).
const CLICKS_PER_IP_PER_HOUR = 60;

// Same question asked with different casing/spacing counts as one.
const questionKey = (q: string) => q.trim().toLowerCase().replace(/\s+/g, ' ');

// "How long is a half?" has one answer per ruleset, so each is its own
// trending question with its own count. When the text itself says which
// ruleset it is, the key is just the question, as it was before rulesets.
const trendingKey = (q: string, ruleset: string) =>
  detectRuleset(q) === ruleset ? questionKey(q) : `[${ruleset}] ${questionKey(q)}`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

// Trending questions for the AI Referee landing page.
//   GET / POST { offset?, ruleset? }  → { questions: [{ question, answer, clicks, ruleset }], has_more, rulesets }
//     ruleset filters the list by tag; rulesets lists the tags that have
//     questions, with how many: [{ id, count }].
//     Up to 10 distinct recent questions, most-clicked first (ties: most
//     recent first). offset pages further down the same list ("Show older
//     questions" on the landing page). answer is the ruling VAiR gave last time, so the page
//     can show it without asking the AI again (null if none was saved).
//   POST { action: "click", question, ruleset } → { ok: true }
//     Records that someone opened a trending question. Every open counts,
//     repeat opens by the same person and visitors with no account included.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Anyone may read the list, signed in or not (visitors on the landing page
    // see it before signing up). It only ever returns question and answer text
    // (no user_id/email), so there is nothing here to protect. Anyone may also
    // record a click; the user is attached when there is one.
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

    if (body.action === 'click') {
      const q = typeof body.question === 'string' ? body.question : '';
      const known = RULESETS.some((r) => r.id === body.ruleset);
      const key = trendingKey(q, known ? body.ruleset : detectRuleset(q)).slice(0, 2000);
      if (!q.trim()) return json({ error: 'Missing question' }, 400);
      // The token may be a user's session or just the public anon key
      // (visitor with no session yet): either way the click counts.
      const { data: { user } } = token
        ? await supabaseAdmin.auth.getUser(token).catch(() => ({ data: { user: null } }))
        : { data: { user: null } };
      const ipHash = await hashClientIp(req);
      if (ipHash) {
        const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        const { count } = await supabaseAdmin
          .from('trending_question_clicks')
          .select('id', { count: 'exact', head: true })
          .eq('ip_hash', ipHash)
          .gte('clicked_at', since);
        if ((count ?? 0) >= CLICKS_PER_IP_PER_HOUR) return json({ ok: true, counted: false });
      }
      const { error } = await supabaseAdmin
        .from('trending_question_clicks')
        .insert({ question_key: key, user_id: user?.id ?? null, ip_hash: ipHash });
      if (error) {
        console.error('Error recording trending click:', error);
        return json({ error: 'Failed to record click' }, 500);
      }
      return json({ ok: true });
    }

    const { data: logs, error: logsError } = await supabaseAdmin
      .from('questions_log')
      .select('question, answer, created_at, ruleset')
      .eq('is_followup', false)
      .order('created_at', { ascending: false })
      .limit(CANDIDATE_POOL);
    if (logsError) {
      console.error('Error fetching recent questions:', logsError);
      return json({ error: 'Failed to fetch recent questions' }, 500);
    }

    // Distinct questions, newest first; keep the most recent saved answer.
    const candidates = new Map<string, { question: string; answer: string | null; ruleset: string; order: number }>();
    for (const log of logs ?? []) {
      const q = (log.question ?? '').trim();
      const ruleset = log.ruleset ?? detectRuleset(q);
      const key = trendingKey(q, ruleset);
      // Subbuteo questions are answered and logged, but never trend.
      if (!q || ruleset === 'subbuteo' || SUBBUTEO.test(q)) continue;
      const existing = candidates.get(key);
      if (!existing) {
        candidates.set(key, { question: q, answer: log.answer ?? null, ruleset, order: candidates.size });
      } else if (!existing.answer && log.answer) {
        existing.answer = log.answer;
      }
    }

    const { data: clickRows, error: clicksError } = await supabaseAdmin
      .from('trending_question_click_counts')
      .select('question_key, clicks')
      .limit(50000);
    if (clicksError) console.error('Error fetching trending clicks:', clicksError);
    const clicks = new Map<string, number>();
    for (const row of clickRows ?? []) clicks.set(row.question_key, row.clicks);

    const offset = Math.max(0, Math.min(Number.isInteger(body.offset) ? body.offset : 0, CANDIDATE_POOL));
    const rulesets = RULESETS
      .map(({ id }) => ({ id, count: [...candidates.values()].filter((c) => c.ruleset === id).length }))
      .filter((r) => r.count > 0);
    const filter = RULESETS.some((r) => r.id === body.ruleset) ? body.ruleset : null;
    const ranked = [...candidates.entries()]
      .filter(([, c]) => !filter || c.ruleset === filter)
      .map(([key, c]) => ({ ...c, clicks: clicks.get(key) ?? 0 }))
      .sort((a, b) => b.clicks - a.clicks || a.order - b.order);
    const questions = ranked
      .slice(offset, offset + TRENDING_COUNT)
      // Answers saved before links were added by code may be cut off or have
      // dead links; finishAnswer cleans those up and leaves the rest as is.
      .map(({ question, answer, clicks, ruleset }) => (
        { question, answer: answer && finishAnswer(answer, ruleset), clicks, ruleset }
      ));

    return json({ questions, has_more: ranked.length > offset + TRENDING_COUNT, rulesets });
  } catch (error) {
    console.error('get-recent-questions error:', error);
    return json({ error: 'Internal server error' }, 500);
  }
});
