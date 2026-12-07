-- Guardrails for the AI Referee (supabase/functions/ask-referee/moderation.ts).
--
-- moderation_events: every question that was stopped before reaching the AI
-- Referee. off_topic and abusive are strikes; harmless (greetings, unclear
-- text) is kept only to rate-limit it. cleared_at is set when an admin
-- reactivates the account, so the count starts again from zero.
CREATE TABLE IF NOT EXISTS moderation_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('off_topic', 'abusive', 'harmless')),
  ip_hash TEXT, -- guests only, salted hash (see _shared/guest.ts)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  cleared_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_moderation_events_user ON moderation_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_events_ip ON moderation_events(ip_hash, created_at DESC)
  WHERE ip_hash IS NOT NULL;

-- red_cards: one row per automatic ban. The unique index allows one active
-- card per user, so simultaneous third strikes ban and email only once.
CREATE TABLE IF NOT EXISTS red_cards (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  email_sent BOOLEAN NOT NULL DEFAULT false,
  lifted_at TIMESTAMPTZ,
  lifted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_red_cards_active ON red_cards(user_id) WHERE lifted_at IS NULL;

-- No policies: only the edge functions (service role) read or write these.
ALTER TABLE moderation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE red_cards ENABLE ROW LEVEL SECURITY;
