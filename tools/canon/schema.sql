-- The canon index. Design: docs/canon-index/DESIGN.md. Harvest map §6 items 89-97.
-- The canon: entry, property, link. The record: change, history, source. Also: asset,
-- question, citation and uses (derived from the code by CI), notice (docs/engineering/NOTICES-DESIGN.md), and guard
-- (keeps concurrent folds safe). At the end, apart from all of these, the store for the tests of AI models. Changes to a live database go in migrations/, additive only.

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
  ops         TEXT NOT NULL,                -- the fold as submitted (JSON), and once applied its `notices`: whom it told, whom it asked nothing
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

-- The tests of AI models (docs/engineering/ai-tests.md; harvest map §6 item 1123): tables of their own, which no canon
-- entry reads or writes. Papers, words and whole answers are files in R2, under ai-tests/<sha256 of the file>.
-- Money is counted in billionths of a dollar.

CREATE TABLE IF NOT EXISTS ai_job (          -- the jobs of the map (docs/engineering/ai-map.md)
  job    INTEGER PRIMARY KEY,
  stage  TEXT NOT NULL, name TEXT NOT NULL, what TEXT NOT NULL, part TEXT NOT NULL, covers TEXT NOT NULL, tested TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_judged (       -- a verdict that figures alone don't give
  job INTEGER NOT NULL, model TEXT NOT NULL, verdict TEXT NOT NULL, why TEXT NOT NULL,
  PRIMARY KEY (job, model)
);
CREATE TABLE IF NOT EXISTS ai_model (name TEXT PRIMARY KEY, provider TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS ai_test (
  name         TEXT NOT NULL,
  version      INTEGER NOT NULL,             -- the highest is the present one; the others' answers no longer count
  job          INTEGER NOT NULL,
  digest       TEXT NOT NULL DEFAULT '',     -- of the file with its words and scoring; '' for one imported without
  state        TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'confirmed', 'retired')),
  written_by   TEXT NOT NULL,
  written_at   TEXT NOT NULL,
  confirmed_by TEXT,
  confirmed_at TEXT,
  notes        TEXT NOT NULL DEFAULT '',
  to_read      INTEGER NOT NULL DEFAULT 0,    -- 1 where the AI writes sentences that code can't judge, so that every answer is read
  PRIMARY KEY (name, version),
  CHECK (confirmed_by IS NULL OR confirmed_by <> written_by),
  CHECK (state <> 'confirmed' OR (confirmed_by IS NOT NULL AND digest <> ''))
);
CREATE TRIGGER IF NOT EXISTS ai_test_words BEFORE UPDATE OF name, version, digest, written_by ON ai_test WHEN OLD.digest <> ''
BEGIN SELECT RAISE(ABORT, 'the words of a test are never changed'); END;
CREATE VIEW IF NOT EXISTS ai_present AS
  SELECT t.* FROM ai_test t WHERE t.version = (SELECT MAX(x.version) FROM ai_test x WHERE x.name = t.name);

CREATE TABLE IF NOT EXISTS ai_material (
  id     TEXT PRIMARY KEY,                   -- m and eight characters
  digest TEXT NOT NULL UNIQUE,
  r2_key TEXT NOT NULL,
  what   TEXT NOT NULL,                      -- what it is for
  by     TEXT NOT NULL,
  at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_protocol (     -- a way of asking; "plain", which adds nothing, has no row
  name    TEXT NOT NULL,
  version INTEGER NOT NULL,
  words   TEXT NOT NULL DEFAULT '',          -- its words and settings; '' for one imported without
  by      TEXT NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (name, version)
);

CREATE TABLE IF NOT EXISTS ai_task (
  id            TEXT PRIMARY KEY,            -- k and eight characters
  kind          TEXT NOT NULL CHECK (kind IN ('ask', 'read', 'write', 'confirm', 'protocol')),
  test          TEXT NOT NULL DEFAULT '',
  version       INTEGER NOT NULL DEFAULT 0,
  model         TEXT NOT NULL DEFAULT '',
  provider      TEXT NOT NULL DEFAULT '',    -- the model's
  protocol      TEXT NOT NULL DEFAULT '',    -- "plain", or <name>@<version>
  subject       TEXT NOT NULL DEFAULT '',    -- in words, where the fields above don't say it
  priority      INTEGER NOT NULL DEFAULT 5,  -- 1 is first
  state         TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'done', 'set_aside', 'dropped')),
  note          TEXT NOT NULL DEFAULT '',
  by            TEXT NOT NULL,
  at            TEXT NOT NULL,
  claimed_by    TEXT,
  claimed_until TEXT,
  attempts      INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS ai_task_open ON ai_task(kind, test, version, model, protocol, subject) WHERE state = 'open';

CREATE TABLE IF NOT EXISTS ai_answer (
  id       TEXT PRIMARY KEY,                 -- a and eight characters
  test     TEXT NOT NULL,
  version  INTEGER NOT NULL,
  model    TEXT NOT NULL,
  protocol TEXT NOT NULL,
  item     TEXT NOT NULL,
  run      TEXT NOT NULL,
  failed   TEXT NOT NULL,                    -- JSON array: the checks it failed
  cost     INTEGER CHECK (cost >= 0),        -- NULL where the provider stated none
  ms       INTEGER NOT NULL,
  r2_key   TEXT NOT NULL,                    -- the whole answer
  by       TEXT NOT NULL,                    -- who asked
  at       TEXT NOT NULL,
  UNIQUE (run, item)
);
CREATE INDEX IF NOT EXISTS ai_answer_test ON ai_answer(test, version, model, protocol, item, at, id);
CREATE TRIGGER IF NOT EXISTS ai_answer_kept BEFORE UPDATE ON ai_answer BEGIN SELECT RAISE(ABORT, 'an answer is never changed'); END;
CREATE TRIGGER IF NOT EXISTS ai_answer_stays BEFORE DELETE ON ai_answer BEGIN SELECT RAISE(ABORT, 'an answer is never removed'); END;

CREATE TABLE IF NOT EXISTS ai_reading (      -- several may stand; the latest by a second reader governs, else the latest
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  answer  TEXT NOT NULL,
  verdict TEXT NOT NULL CHECK (verdict IN ('misled', 'missed', 'form', 'none', 'key')),  -- key: the test's fault
  why     TEXT NOT NULL,
  by      TEXT NOT NULL,
  second  INTEGER NOT NULL,                  -- 1 where the reader isn't who asked
  at      TEXT NOT NULL,
  spanish INTEGER NOT NULL DEFAULT 0,        -- 1 where the reader said that they know Spanish
  no_rule INTEGER NOT NULL DEFAULT 0         -- 1 where the reader said that no rule was broken
);
CREATE INDEX IF NOT EXISTS ai_reading_answer ON ai_reading(answer, second, id);
CREATE TRIGGER IF NOT EXISTS ai_reading_kept BEFORE UPDATE ON ai_reading BEGIN SELECT RAISE(ABORT, 'a reading is never changed'); END;
CREATE TRIGGER IF NOT EXISTS ai_reading_stays BEFORE DELETE ON ai_reading BEGIN SELECT RAISE(ABORT, 'a reading is never removed'); END;

CREATE TABLE IF NOT EXISTS ai_history (      -- counts from before the store, imported, with no whole answers
  test     TEXT NOT NULL, model TEXT NOT NULL, protocol TEXT NOT NULL,
  flawless INTEGER NOT NULL, items INTEGER NOT NULL, misled INTEGER NOT NULL, missed INTEGER NOT NULL, form INTEGER NOT NULL,
  basis    TEXT NOT NULL, gate TEXT NOT NULL, cost INTEGER, ms INTEGER, file TEXT NOT NULL,
  version  INTEGER,                          -- the test's version they count for (--as-counted); NULL where for none
  by       TEXT NOT NULL,
  at       TEXT NOT NULL,
  cleared_counted INTEGER,                   -- how many of the flawless a reader had cleared; NULL where it isn't told
  PRIMARY KEY (test, model, protocol)
);
CREATE VIEW IF NOT EXISTS ai_count AS        -- how many items have an answer, by test, version, model and protocol
  SELECT test, version, model, protocol, SUM(n) AS n FROM (
    SELECT test, version, model, protocol, COUNT(DISTINCT item) AS n FROM ai_answer GROUP BY test, version, model, protocol
    UNION ALL SELECT test, version, model, protocol, items FROM ai_history WHERE version IS NOT NULL)
  GROUP BY test, version, model, protocol;

CREATE TABLE IF NOT EXISTS ai_provider (     -- set with Bob's token alone
  name    TEXT PRIMARY KEY,
  most    INTEGER NOT NULL CHECK (most >= 0),-- the limit over all accounts
  at_once INTEGER NOT NULL,                  -- how many claims to ask may stand at a time
  at      TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_money (        -- append only
  id       TEXT PRIMARY KEY,                 -- h (hold) or s (spend) and eight characters
  provider TEXT NOT NULL,
  kind     TEXT NOT NULL CHECK (kind IN ('hold', 'spend')),
  amount   INTEGER NOT NULL CHECK (amount >= 0),
  hold     TEXT UNIQUE,                      -- the hold a spend settles, once; NULL for one that was never held
  what     TEXT NOT NULL,
  by       TEXT NOT NULL,
  at       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ai_money_provider ON ai_money(provider);
CREATE TRIGGER IF NOT EXISTS ai_money_kept BEFORE UPDATE ON ai_money BEGIN SELECT RAISE(ABORT, 'money is only added to'); END;
CREATE TRIGGER IF NOT EXISTS ai_money_stays BEFORE DELETE ON ai_money BEGIN SELECT RAISE(ABORT, 'money is only added to'); END;
CREATE VIEW IF NOT EXISTS ai_left AS         -- a hold that isn't settled counts as spent
  SELECT provider, most, at_once, spent, held, most - spent - held AS remains FROM (
    SELECT p.name AS provider, p.most, p.at_once,
      (SELECT COALESCE(SUM(amount), 0) FROM ai_money WHERE provider = p.name AND kind = 'spend') AS spent,
      (SELECT COALESCE(SUM(h.amount), 0) FROM ai_money h WHERE h.provider = p.name AND h.kind = 'hold'
        AND NOT EXISTS (SELECT 1 FROM ai_money s WHERE s.hold = h.id)) AS held
    FROM ai_provider p);
