-- The store for the tests of AI models (harvest map §6 item 1123). New tables only; nothing of the canon's is touched.
-- Apply once, BEFORE deploying the Worker that uses it:
--   npx wrangler d1 execute civicsmith-canon --remote --file migrations/0004-ai-tests.sql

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
CREATE INDEX IF NOT EXISTS ai_answer_test ON ai_answer(test, version, model, protocol);
CREATE TRIGGER IF NOT EXISTS ai_answer_kept BEFORE UPDATE ON ai_answer BEGIN SELECT RAISE(ABORT, 'an answer is never changed'); END;
CREATE TRIGGER IF NOT EXISTS ai_answer_stays BEFORE DELETE ON ai_answer BEGIN SELECT RAISE(ABORT, 'an answer is never removed'); END;

CREATE TABLE IF NOT EXISTS ai_reading (      -- several may stand; the latest by a second reader governs, else the latest
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  answer  TEXT NOT NULL,
  verdict TEXT NOT NULL CHECK (verdict IN ('misled', 'missed', 'form', 'none', 'key')),  -- key: the test's fault
  why     TEXT NOT NULL,
  by      TEXT NOT NULL,
  second  INTEGER NOT NULL,                  -- 1 where the reader isn't who asked
  at      TEXT NOT NULL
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
  PRIMARY KEY (test, model, protocol)
);
CREATE VIEW IF NOT EXISTS ai_count AS        -- how many answers count, by test, version, model and protocol
  SELECT test, version, model, protocol, SUM(n) AS n FROM (
    SELECT test, version, model, protocol, COUNT(*) AS n FROM ai_answer GROUP BY test, version, model, protocol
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
