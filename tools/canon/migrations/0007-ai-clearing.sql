-- What a reader says who clears a failed answer (docs/engineering/ai-tests.md): that they know Spanish, and that no rule was
-- broken; and how many of the flawless were cleared in what is imported. Three columns; no row is changed, and nothing of the
-- canon's is touched.
-- Apply once, BEFORE deploying the Worker that uses it:
--   npx wrangler d1 execute civicsmith-canon --remote --file migrations/0007-ai-clearing.sql

ALTER TABLE ai_reading ADD COLUMN spanish INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_reading ADD COLUMN no_rule INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_history ADD COLUMN cleared_counted INTEGER;
