-- Update notices (docs/engineering/NOTICES-DESIGN.md, part 1), for the live database, which already has data.
-- Apply once: npx wrangler d1 execute civicsmith-canon --remote --file migrations/0001-notices.sql
ALTER TABLE citation ADD COLUMN package TEXT;
CREATE INDEX IF NOT EXISTS citation_package ON citation(package);

-- An update notice: work a package's builder owes because its requirements or a contract changed.
CREATE TABLE IF NOT EXISTS notice (
  id       TEXT PRIMARY KEY,                -- n and eight characters
  package  TEXT NOT NULL,                   -- the package entry's key
  kind     TEXT NOT NULL,                   -- requirement | contract | flaw
  subject  TEXT NOT NULL,                   -- the entry key, or the contract item's name
  since    TEXT NOT NULL,                   -- the change (or report) that raised it
  sources  TEXT NOT NULL,                   -- JSON array: every change or report since, in order
  detail   TEXT NOT NULL DEFAULT '',        -- a flaw's evidence, a contract item's before and after
  state    TEXT NOT NULL DEFAULT 'open',    -- open | taken | done
  at       TEXT NOT NULL,
  taken_by TEXT,
  taken_at TEXT,
  pr       TEXT,                            -- the pull request that closed it
  done_at  TEXT
);
CREATE INDEX IF NOT EXISTS notice_package ON notice(package, state);
-- One open notice per package and subject; a further change is added to its sources.
CREATE UNIQUE INDEX IF NOT EXISTS notice_open ON notice(package, subject) WHERE state = 'open';
