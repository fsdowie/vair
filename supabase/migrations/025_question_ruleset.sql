-- Which ruleset each question was answered under (ids in
-- supabase/functions/_shared/rulesets.ts): the tag and filter on Trending
-- Questions. NULL on older rows: get-recent-questions works it out from the
-- question's text, defaulting to IFAB.
ALTER TABLE questions_log ADD COLUMN IF NOT EXISTS ruleset TEXT;
