-- The canon index. Design: docs/canon-index/DESIGN.md. Harvest map §6 items 89-97.
-- The canon: entry, property, link. The record: change, history, source. Also: asset,
-- question, citation and uses (derived from the code by CI), notice (docs/engineering/NOTICES-DESIGN.md), and guard
-- (keeps concurrent folds safe). Changes to a live database go in migrations/, additive only.

CREATE TABLE IF NOT EXISTS entry (
  key      TEXT PRIMARY KEY,               -- six characters, permanent, never reused
  parent   TEXT,                           -- key of its group; NULL for a top branch
  pos      REAL NOT NULL DEFAULT 0,        -- order among siblings
  kind     TEXT NOT NULL,
  standing TEXT NOT NULL DEFAULT 'settled',-- settled | provisional | open
  title    TEXT NOT NULL,
  why      TEXT NOT NULL DEFAULT '',
  body     TEXT NOT NULL DEFAULT '',
  status   TEXT NOT NULL DEFAULT 'current' -- current | retired
);
CREATE INDEX IF NOT EXISTS entry_parent ON entry(parent);

CREATE TABLE IF NOT EXISTS property (
  key   TEXT NOT NULL,
  name  TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (key, name)
);

CREATE TABLE IF NOT EXISTS link (
  src TEXT NOT NULL,
  rel TEXT NOT NULL,
  dst TEXT NOT NULL,
  PRIMARY KEY (src, rel, dst)
);
CREATE INDEX IF NOT EXISTS link_dst ON link(dst, rel);

CREATE TABLE IF NOT EXISTS change (
  seq         INTEGER PRIMARY KEY AUTOINCREMENT,
  id          TEXT NOT NULL UNIQUE,
  at          TEXT NOT NULL,
  by          TEXT NOT NULL,                -- the session that made it
  role        TEXT NOT NULL,                -- architect | builder | bob
  authority   TEXT NOT NULL,                -- delegated | bob (bob only through Bob's own approval)
  reason      TEXT NOT NULL,
  source      TEXT NOT NULL DEFAULT '',
  state       TEXT NOT NULL,                -- applied | pending | rejected | backed_out
  ops         TEXT NOT NULL,                -- the fold as submitted (JSON)
  approved_at TEXT,
  backs_out   TEXT                          -- id of the change this one undoes
);

CREATE TABLE IF NOT EXISTS history (
  change TEXT NOT NULL,
  n      INTEGER NOT NULL,
  key    TEXT NOT NULL,                     -- the entry the row concerns
  target TEXT NOT NULL,                     -- entry | property | link | source | asset
  op     TEXT NOT NULL,
  before TEXT,                              -- JSON snapshot, NULL if it did not exist
  after  TEXT,                              -- JSON snapshot, NULL if it no longer exists
  PRIMARY KEY (change, n)
);
CREATE INDEX IF NOT EXISTS history_key ON history(key);

CREATE TABLE IF NOT EXISTS source (
  key      TEXT NOT NULL,
  document TEXT NOT NULL,                   -- a path in the old repository, or another document
  locator  TEXT NOT NULL DEFAULT '',        -- section, line, ruling id
  PRIMARY KEY (key, document, locator)
);

CREATE TABLE IF NOT EXISTS asset (
  id      TEXT PRIMARY KEY,
  key     TEXT NOT NULL,
  kind    TEXT NOT NULL,                    -- screen | mark | icon | font | style | sketch | ...
  caption TEXT NOT NULL DEFAULT '',
  object  TEXT NOT NULL                     -- the object's name in the R2 bucket
);
CREATE INDEX IF NOT EXISTS asset_key ON asset(key);

CREATE TABLE IF NOT EXISTS question (
  id          TEXT PRIMARY KEY,
  key         TEXT,                         -- the entry it is about; NULL for the canon as a whole
  kind        TEXT NOT NULL DEFAULT 'question', -- question | challenge | lapse
  text        TEXT NOT NULL,
  by          TEXT NOT NULL,
  at          TEXT NOT NULL,
  state       TEXT NOT NULL DEFAULT 'open', -- open | answered | folded
  answer      TEXT,
  answered_by TEXT,
  answered_at TEXT
);
CREATE INDEX IF NOT EXISTS question_state ON question(state);

-- The citation index (items 135, 138, 139, 190): each `// canon:key — Title` in a package, from the extraction.
CREATE TABLE IF NOT EXISTS citation (
  key         TEXT NOT NULL,
  path        TEXT NOT NULL,
  line        INTEGER NOT NULL,
  package     TEXT,                         -- the package entry the citing file belongs to; NULL outside packages/
  title       TEXT,                         -- the title as written beside the key, for `canon stale`
  declaration TEXT                          -- the declaration or test it attaches to; "package" in a CLAUDE.md
);
CREATE INDEX IF NOT EXISTS citation_key ON citation(key);
CREATE INDEX IF NOT EXISTS citation_package ON citation(package);

-- The uses index: each contract item one package imports from another, with the declaration that uses it.
CREATE TABLE IF NOT EXISTS uses (
  package     TEXT NOT NULL,                -- the user package's entry
  provider    TEXT NOT NULL,                -- the provider package's entry
  item        TEXT NOT NULL,                -- the contract item's exported name
  path        TEXT NOT NULL,
  declaration TEXT NOT NULL                 -- the user's declaration; "(import)" if imported and unused
);
CREATE INDEX IF NOT EXISTS uses_provider ON uses(provider, item);
CREATE INDEX IF NOT EXISTS uses_package ON uses(package);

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
  done_at  TEXT,
  sender   TEXT                             -- who raised it: the package that reported or changed a contract, or for a
                                            -- requirement the change; NULL where it is not known (migrations/0003)
);
CREATE INDEX IF NOT EXISTS notice_package ON notice(package, state);
CREATE INDEX IF NOT EXISTS notice_at ON notice(at);
CREATE INDEX IF NOT EXISTS notice_sender ON notice(sender);
-- One open notice per package and subject; a further change is added to its sources.
CREATE UNIQUE INDEX IF NOT EXISTS notice_open ON notice(package, subject) WHERE state = 'open';

CREATE VIRTUAL TABLE IF NOT EXISTS entry_fts USING fts5(key UNINDEXED, title, why, body);

CREATE TABLE IF NOT EXISTS guard (ok INTEGER NOT NULL CHECK (ok = 1));
