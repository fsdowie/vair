-- Trending questions: count every time a question is opened, not once per
-- person, and count visitors who haven't signed in (no user yet).
--
-- Before: one row per (question, person), primary key (question_key, user_id).
-- After:  one row per click. user_id is null for visitors with no session;
-- ip_hash (salted SHA-256, never the raw IP) lets get-recent-questions cap
-- how many clicks one address can add, so the counter can't be pumped up.

ALTER TABLE trending_question_clicks DROP CONSTRAINT IF EXISTS trending_question_clicks_pkey;
ALTER TABLE trending_question_clicks ADD COLUMN IF NOT EXISTS id BIGSERIAL PRIMARY KEY;
ALTER TABLE trending_question_clicks ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE trending_question_clicks ADD COLUMN IF NOT EXISTS ip_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_trending_clicks_key ON trending_question_clicks(question_key);
CREATE INDEX IF NOT EXISTS idx_trending_clicks_ip ON trending_question_clicks(ip_hash, clicked_at DESC)
  WHERE ip_hash IS NOT NULL;

-- Click totals per question, so the function doesn't have to pull every row.
-- security_invoker: callers see it with their own rights; only the service
-- role can read the table underneath (RLS on, no policies).
CREATE OR REPLACE VIEW trending_question_click_counts
  WITH (security_invoker = true) AS
  SELECT question_key, count(*)::int AS clicks
  FROM trending_question_clicks
  GROUP BY question_key;
