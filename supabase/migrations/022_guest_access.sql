-- Guest (anonymous sign-in) access to the AI Referee.
--
-- Guests are Supabase anonymous users (auth.users.is_anonymous = true), so
-- their questions are logged in questions_log like anyone else's and the
-- per-user limit works unchanged. ip_hash is a salted SHA-256 of the caller's
-- IP (never the raw IP), set on guest questions only, backing a per-IP daily
-- ceiling that stops one machine from minting guest after guest.
ALTER TABLE questions_log
  ADD COLUMN IF NOT EXISTS ip_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_questions_log_ip_hash_created
  ON questions_log(ip_hash, created_at DESC)
  WHERE ip_hash IS NOT NULL;

-- Guests count as `authenticated` in RLS, so every "own rows" / "any signed-in
-- user" policy below would let them in. A RESTRICTIVE policy is ANDed with the
-- existing permissive ones, keeping guests out of everything except the AI
-- Referee itself (which goes through the ask-referee edge function).
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'games', 'website_credentials', 'referee_profiles', 'referee_profile_requests',
    'misconduct_reports', 'answer_reports', 'profiles', 'questions_log'
  ] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS "No guest access" ON public.%I', t);
      EXECUTE format(
        'CREATE POLICY "No guest access" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated
           USING (coalesce((auth.jwt() ->> ''is_anonymous'')::boolean, false) = false)
           WITH CHECK (coalesce((auth.jwt() ->> ''is_anonymous'')::boolean, false) = false)', t);
    END IF;
  END LOOP;
END $$;
