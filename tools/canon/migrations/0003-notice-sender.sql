-- Notices in the viewer, grouped and filtered (21 December 2026): each notice records its sender, the package whose
-- report or contract change raised it, or for a requirement notice the canon change that raised it.
-- Apply once, BEFORE deploying the Worker that writes it:
--   npx wrangler d1 execute civicsmith-canon --remote --file migrations/0003-notice-sender.sql
ALTER TABLE notice ADD COLUMN sender TEXT;
CREATE INDEX IF NOT EXISTS notice_at ON notice(at);
CREATE INDEX IF NOT EXISTS notice_sender ON notice(sender);

-- Backfill what the existing rows show; the rest stay NULL, shown as "unknown".
-- A requirement notice: the change that raised it (since).
UPDATE notice SET sender = since WHERE sender IS NULL AND kind = 'requirement' AND since IN (SELECT id FROM change);
-- A flaw: a session raises it on its own package.
UPDATE notice SET sender = package WHERE sender IS NULL AND kind = 'flaw';
-- A contract notice: its detail begins "In the contract of <key>:" (raised by a session)
-- or "In the contract of <title>, " (raised by CI after a merge).
UPDATE notice SET sender = (SELECT e.key FROM entry e WHERE e.kind = 'package' AND (
    substr(notice.detail, 1, length(e.key) + 20) = 'In the contract of ' || e.key || ':'
    OR substr(notice.detail, 1, length(e.title) + 21) = 'In the contract of ' || e.title || ', ')
  ORDER BY e.status = 'current' DESC LIMIT 1)
  WHERE sender IS NULL AND kind = 'contract';
