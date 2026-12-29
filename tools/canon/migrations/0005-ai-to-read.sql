-- Whether every answer to a test is to be read, passed ones too (docs/engineering/ai-tests.md). One column; nothing of the canon's.
-- Apply once, BEFORE deploying the Worker that uses it:
--   npx wrangler d1 execute civicsmith-canon --remote --file migrations/0005-ai-to-read.sql

ALTER TABLE ai_test ADD COLUMN to_read INTEGER NOT NULL DEFAULT 0;
