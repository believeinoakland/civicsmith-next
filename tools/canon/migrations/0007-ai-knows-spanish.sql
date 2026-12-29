-- Whether a reader said that they know Spanish, without which none clears an answer to a test with Spanish in it
-- (docs/engineering/ai-tests.md). One column; no reading is changed, and nothing of the canon's is touched.
-- Apply once, BEFORE deploying the Worker that uses it:
--   npx wrangler d1 execute civicsmith-canon --remote --file migrations/0007-ai-knows-spanish.sql

ALTER TABLE ai_reading ADD COLUMN spanish INTEGER NOT NULL DEFAULT 0;
