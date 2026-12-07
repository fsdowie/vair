import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { buildSystem, fullRulesLink } from './prompt.ts';
import {
  activeStrikes, classify, cleanMessages, DISABLED_MESSAGE, handleStopped, HARMLESS_DAILY_LIMIT,
  obviousAbuse, RED_CARD_MESSAGE, STRIKE_LIMIT,
} from './moderation.ts';
import { isEnded } from '../_shared/email.ts';
import { effectiveRuleset, rulesetById } from '../_shared/rulesets.ts';
import {
  GUEST_IP_DAILY_LIMIT, GUEST_MESSAGE_LIMIT, GUEST_QUESTION_LIMIT, hashClientIp, isGuest,
} from '../_shared/guest.ts';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ADMIN_EMAIL = 'fsdowie@yahoo.com';
const DAILY_LIMIT = 5;
const MODEL = 'claude-sonnet-5';

function numOrNull(value: string | null): number | null {
  if (value === null) return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client with service role
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    // Get user from token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body),
      { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const isAdmin = user.email === ADMIN_EMAIL;
    const guest = isGuest(user);

    // Disabled accounts: a token issued before the ban can still be valid for
    // up to an hour, so check here and not just at login. Guests have no
    // account to disable; their strikes block them.
    if (!isAdmin) {
      if ((await activeStrikes(supabase, user.id)).length >= STRIKE_LIMIT) {
        return reply({ error: RED_CARD_MESSAGE, redCard: true }, 403);
      }
      if (isEnded(user)) return reply({ error: DISABLED_MESSAGE, redCard: true }, 403);
    }

    // ruleset: the dropdown next to the question. Missing (mobile app) or
    // unknown means IFAB.
    const { messages: rawMessages, ruleset: requestedRuleset } = await req.json();
    const selected = rulesetById(requestedRuleset);
    if (!rawMessages || !Array.isArray(rawMessages)) return reply({ error: 'Invalid messages format' }, 400);
    const cleaned = cleanMessages(rawMessages);
    if ('error' in cleaned) return reply({ error: cleaned.error }, 400);
    const { messages } = cleaned;

    const isFollowup = messages.filter(m => m.role === 'user').length > 1;
    const ipHash = guest ? await hashClientIp(req) : null;

    // Guests (anonymous sign-in): GUEST_QUESTION_LIMIT new conversations in
    // total, a hard cap on all their messages, and a per-IP daily ceiling.
    if (guest) {
      const guestLimitResponse = (error: string) => new Response(
        JSON.stringify({ error, limitReached: true, guest: true, guestLimit: GUEST_QUESTION_LIMIT }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
      const registerMsg = `You've used your ${GUEST_QUESTION_LIMIT} free questions. Request an invite to keep asking!`;

      const [{ count: newCount, error: e1 }, { count: allCount, error: e2 }] = await Promise.all([
        supabase.from('questions_log').select('*', { count: 'exact', head: true })
          .eq('user_id', user.id).eq('is_followup', false),
        supabase.from('questions_log').select('*', { count: 'exact', head: true })
          .eq('user_id', user.id),
      ]);
      if (e1 || e2) {
        // Fail closed for guests: an open endpoint must not run unmetered.
        console.error('Error counting guest questions:', e1 ?? e2);
        return new Response(JSON.stringify({ error: 'Please try again in a moment.' }),
          { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      if ((allCount ?? 0) >= GUEST_MESSAGE_LIMIT) return guestLimitResponse(registerMsg);
      if (!isFollowup && (newCount ?? 0) >= GUEST_QUESTION_LIMIT) return guestLimitResponse(registerMsg);

      if (ipHash) {
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { count: ipCount, error: ipError } = await supabase
          .from('questions_log').select('*', { count: 'exact', head: true })
          .eq('ip_hash', ipHash).gte('created_at', since);
        // Stopped questions count too, so new guest sessions can't be used
        // to keep sending junk from one address.
        const { count: stoppedCount, error: stoppedError } = await supabase
          .from('moderation_events').select('*', { count: 'exact', head: true })
          .eq('ip_hash', ipHash).gte('created_at', since);
        if (stoppedError) console.error('Error counting stopped guest questions by IP:', stoppedError);
        if (ipError) console.error('Error counting guest questions by IP:', ipError);
        else if ((ipCount ?? 0) + (stoppedCount ?? 0) >= GUEST_IP_DAILY_LIMIT) {
          return guestLimitResponse('Too many guest questions from your network today. Request an invite to keep asking!');
        }
      }
    }

    // Check daily limit for registered non-admin users
    if (!isAdmin && !guest) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { count, error: countError } = await supabase
        .from('questions_log')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', today.toISOString());

      if (countError) {
        console.error('Error counting questions:', countError);
      } else if (count !== null && count >= DAILY_LIMIT) {
        return new Response(
          JSON.stringify({ 
            error: `Daily limit reached. You can ask ${DAILY_LIMIT} questions per day. Try again tomorrow!`,
            limitReached: true,
            questionsToday: count,
            dailyLimit: DAILY_LIMIT
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Get the last user message (the question)
    const userQuestion = messages.filter(m => m.role === 'user').pop()?.content || '';

    // Guardrails (see moderation.ts): anything that isn't a soccer rules
    // question stops here, before the rulebooks are sent to the AI. Stopped
    // questions aren't logged in questions_log, so they use up none of the
    // allowance and never trend.
    if (!isAdmin) {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: harmlessCount } = await supabase
        .from('moderation_events').select('*', { count: 'exact', head: true })
        .eq('user_id', user.id).eq('category', 'harmless').gte('created_at', since);
      if ((harmlessCount ?? 0) >= HARMLESS_DAILY_LIMIT) {
        return reply({ error: 'Too many messages that are not soccer rules questions. Please try again tomorrow.' }, 429);
      }
    }
    const verdict = obviousAbuse(messages) ? 'abusive' : await classify(messages, selected.label, ANTHROPIC_API_KEY);
    if (verdict && verdict !== 'rules') {
      let exempt = isAdmin;
      if (!exempt && !guest) {
        const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).maybeSingle();
        exempt = profile?.is_admin === true;
      }
      const { message, redCard } = await handleStopped(supabase, {
        user, token, question: userQuestion, category: verdict, ipHash, guest, exempt,
      });
      return redCard ? reply({ error: message, redCard: true }, 403) : reply({ content: message, moderated: true });
    }

    // Fetch active corrections from DB
    const { data: corrections } = await supabase
      .from('llm_corrections')
      .select('correction_text, version_label, notes')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        // Kept low to cap cost per question. Answers that hit it end with a
        // "(more)" link to the full rules (see fullRulesLink in prompt.ts).
        max_tokens: 300,
        // Cached in blocks (see prompt.ts): Laws 2026/27 always, other
        // rulebooks only when the conversation mentions them, corrections last.
        system: buildSystem(messages, corrections, selected.id),
        messages: messages,
        // Claude Sonnet 5 runs adaptive thinking by default when this is
        // omitted, which prepends a `thinking` content block before the
        // `text` block. This tool wants short, direct rulings, not extended
        // reasoning, so disable it explicitly — also avoids thinking tokens
        // competing with the answer for the token budget above.
        thinking: { type: 'disabled' },
      }),
    });

    if (!anthropicResponse.ok) {
      const errorText = await anthropicResponse.text();
      console.error('Anthropic API error:', errorText);
      return new Response(
        JSON.stringify({ error: 'AI service error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Snapshot Anthropic's rate-limit headers before consuming the body —
    // this is the only place we see the account's live capacity, so record
    // it on every call for the admin panel to read back.
    const rl = anthropicResponse.headers;
    const rateLimitSnapshot = {
      id: 1,
      requests_limit: numOrNull(rl.get('anthropic-ratelimit-requests-limit')),
      requests_remaining: numOrNull(rl.get('anthropic-ratelimit-requests-remaining')),
      requests_reset: rl.get('anthropic-ratelimit-requests-reset'),
      input_tokens_limit: numOrNull(rl.get('anthropic-ratelimit-input-tokens-limit')),
      input_tokens_remaining: numOrNull(rl.get('anthropic-ratelimit-input-tokens-remaining')),
      input_tokens_reset: rl.get('anthropic-ratelimit-input-tokens-reset'),
      output_tokens_limit: numOrNull(rl.get('anthropic-ratelimit-output-tokens-limit')),
      output_tokens_remaining: numOrNull(rl.get('anthropic-ratelimit-output-tokens-remaining')),
      output_tokens_reset: rl.get('anthropic-ratelimit-output-tokens-reset'),
      tokens_limit: numOrNull(rl.get('anthropic-ratelimit-tokens-limit')),
      tokens_remaining: numOrNull(rl.get('anthropic-ratelimit-tokens-remaining')),
      tokens_reset: rl.get('anthropic-ratelimit-tokens-reset'),
      updated_at: new Date().toISOString(),
    };
    const { error: rlError } = await supabase
      .from('api_rate_limit_status')
      .upsert(rateLimitSnapshot);
    if (rlError) {
      console.error('Error saving rate limit snapshot:', rlError);
    }

    const data = await anthropicResponse.json();
    // Find the text block by type rather than assuming index 0 — defensive
    // even with thinking disabled, in case other block types are ever added.
    let content = data.content.find((block) => block.type === 'text')?.text;
    // If the answer hit the ceiling, end it with a "(more)" link to the full
    // rules instead of stopping mid-word. The web and mobile chats show
    // "(more) <url>" as one "(more)" link.
    if (content && data.stop_reason === 'max_tokens') {
      console.warn('Answer hit max_tokens:', userQuestion);
      content = content.trimEnd() + '… (more) ' + fullRulesLink(messages, selected.id);
    }
    if (!content) {
      console.error('Anthropic response had no text block:', JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: 'AI service error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log the question along with the real token usage Anthropic billed for
    // this request, so usage can be broken down per VAIR user later.
    const usage = data.usage ?? {};
    const logRow = {
      user_id: user.id,
      question: userQuestion,
      input_tokens: usage.input_tokens ?? null,
      output_tokens: usage.output_tokens ?? null,
      cache_creation_input_tokens: usage.cache_creation_input_tokens ?? null,
      cache_read_input_tokens: usage.cache_read_input_tokens ?? null,
    };
    // The answer is kept so trending questions can replay it for free
    // (get-recent-questions); follow-ups are flagged so they're never
    // offered out of context.
    const answerRow = {
      ...logRow,
      answer: content,
      is_followup: isFollowup,
    };
    // Guest rows carry the hashed IP for the per-IP ceiling. Kept out of
    // logRow so the fallback inserts still work before migration 022.
    const guestCols = ipHash ? { ip_hash: ipHash } : {};
    const ruleset = effectiveRuleset(selected.id, userQuestion);
    // Still log the question (it backs the daily limit) if the columns from
    // migration 020 (model) or 019 (answer, is_followup) aren't there yet.
    let { error: logError } = await supabase
      .from('questions_log')
      .insert({ ...answerRow, ...guestCols, model: MODEL, ruleset });
    if (logError) {
      console.error('Error logging question with model, retrying without:', logError);
      ({ error: logError } = await supabase.from('questions_log').insert(answerRow));
    }
    if (logError) {
      console.error('Error logging question with answer, retrying without:', logError);
      ({ error: logError } = await supabase.from('questions_log').insert(logRow));
    }

    if (logError) {
      console.error('Error logging question:', logError);
    }

    // Get updated count for response
    if (guest) {
      const { count: used } = await supabase
        .from('questions_log')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_followup', false);
      return new Response(
        JSON.stringify({ content, guest: true, guestQuestionsUsed: used || 0, guestLimit: GUEST_QUESTION_LIMIT }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count } = await supabase
      .from('questions_log')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString());

    return new Response(
      JSON.stringify({ 
        content,
        questionsToday: count || 0,
        dailyLimit: isAdmin ? 'unlimited' : DAILY_LIMIT,
        isAdmin
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
