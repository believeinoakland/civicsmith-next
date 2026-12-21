-- Update notices, part 2 (docs/engineering/NOTICES-DESIGN.md): citations carry their title as written and the
-- declaration they attach to, and the uses index records which package uses which contract item.
-- Apply once: npx wrangler d1 execute civicsmith-canon --remote --file migrations/0002-citations-uses.sql
ALTER TABLE citation ADD COLUMN title TEXT;
ALTER TABLE citation ADD COLUMN declaration TEXT;

CREATE TABLE IF NOT EXISTS uses (
  package     TEXT NOT NULL,                -- the user package's entry
  provider    TEXT NOT NULL,                -- the provider package's entry
  item        TEXT NOT NULL,                -- the contract item's exported name
  path        TEXT NOT NULL,
  declaration TEXT NOT NULL                 -- the user's declaration; "(import)" if imported and unused
);
CREATE INDEX IF NOT EXISTS uses_provider ON uses(provider, item);
CREATE INDEX IF NOT EXISTS uses_package ON uses(package);
