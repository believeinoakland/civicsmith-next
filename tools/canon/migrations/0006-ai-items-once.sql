-- An item that has several answers counts once (docs/engineering/ai-tests.md). A view and an index of the tests of AI models are
-- made anew; no answer is changed, and nothing of the canon's is touched.
-- Apply once, BEFORE deploying the Worker that uses it:
--   npx wrangler d1 execute civicsmith-canon --remote --file migrations/0006-ai-items-once.sql

DROP VIEW ai_count;
CREATE VIEW ai_count AS        -- how many items have an answer, by test, version, model and protocol
  SELECT test, version, model, protocol, SUM(n) AS n FROM (
    SELECT test, version, model, protocol, COUNT(DISTINCT item) AS n FROM ai_answer GROUP BY test, version, model, protocol
    UNION ALL SELECT test, version, model, protocol, items FROM ai_history WHERE version IS NOT NULL)
  GROUP BY test, version, model, protocol;
DROP INDEX ai_answer_test;
CREATE INDEX ai_answer_test ON ai_answer(test, version, model, protocol, item, at, id);
