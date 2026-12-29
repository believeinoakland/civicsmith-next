// The tables of the use of accounts, all in the head. Each holds one kind of row, so that whether its rows may leave the
// team is one answer for the table. No row says what the work was, nor holds a key, a token or any part of one.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

// None is cleared by a purge: what each says a member used is theirs still, and the upkeep takes a purged project's name
// out of the rest.
const table = (
  name: string,
  statements: Migration["statements"],
  exportClass: ExportClass = "never",
  later: readonly Migration["statements"][] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "exempt",
      exportClass,
      derivedFrom: [],
      bundleColumn: null,
      migrations: [statements, ...later].map((each, at) => ({ step: at + 1, statements: each })),
    }),
    `the table ${name}`,
  );

/** The team's own settings here, each by name with its JSON value, who set it, when. */
export const TEAM_SETTING = table(
  "team_setting",
  (t) => [
    sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL, set_by TEXT NOT NULL, set_at TEXT NOT NULL)`,
  ],
  "administrators_only",
);

/** What the upkeep last did: one text by its name. */
export const MARK = table("mark", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`]);

/** The name each member goes by with each provider, drawn at random. */
export const END_USER = table("end_user", (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, provider TEXT NOT NULL, name TEXT NOT NULL UNIQUE, PRIMARY KEY (member, provider))`,
]);

/** What each member marked seen. */
export const SEEN = table("seen", (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, item TEXT NOT NULL, seen_at TEXT NOT NULL, PRIMARY KEY (member, item))`,
]);

/** Each step's room on an account: whose work, the AI with the names it answers under and the prices then, the adapter
 *  and the door it was given to ask it by, whether it was chosen with nobody there, by which each call under it is judged
 *  again, and the room held. `whose` is the member a look through limited documents is for, which is counted as
 *  nobody's: it is read to judge the step again, and told to none. `told_looks` is 1 once a
 *  statement that tells of those looks was handed out under the hold, and `NULL` for one handed out by a release before
 *  there were any. Kept after it ends, so that a late call is still counted to it. `owner` is `NULL` once it was a project that is purged. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export const USE_HOLD = table(
  "use_hold",
  (t) => [
    sql`CREATE TABLE ${t} (hold TEXT PRIMARY KEY, account TEXT NOT NULL, owner TEXT, member TEXT, made_by TEXT NOT NULL, act TEXT NOT NULL, part TEXT NOT NULL, use TEXT NOT NULL, project TEXT, ai TEXT NOT NULL, plan TEXT NOT NULL, names TEXT NOT NULL, prices TEXT, asked_by TEXT NOT NULL, unattended INTEGER NOT NULL, made_ms INTEGER NOT NULL, lapses_ms INTEGER NOT NULL, tokens INTEGER NOT NULL, calls INTEGER NOT NULL, money TEXT, currency TEXT, ended_at TEXT)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, made_ms)`,
    sql`CREATE INDEX ${t}_by_account ON ${t} (account, lapses_ms)`,
    sql`CREATE INDEX ${t}_by_work ON ${t} (part, ai, plan, made_ms)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project) WHERE project IS NOT NULL`,
    // A plan's free amount goes by the steps' own plan, and a purged project is found by the steps its account paid for.
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, lapses_ms)`,
    sql`CREATE INDEX ${t}_by_owner ON ${t} (owner)`,
  ],
  "never",
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN whose TEXT`, sql`ALTER TABLE ${t} ADD COLUMN told_looks INTEGER`]],
);

/** Each call made. `tokens` and `cost` are `NULL` where nobody has said; `cost_by` says whether the cost was stated or
 *  worked out from the prices. It says nothing of what the work was or of the project it was in. `whose` is the member a
 *  look through limited documents was for: read for that member's own use alone, and never for whoever pays. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export const AI_CALL = table(
  "ai_call",
  (t) => [
    sql`CREATE TABLE ${t} (hold TEXT NOT NULL, call TEXT NOT NULL, account TEXT NOT NULL, member TEXT, act TEXT NOT NULL, use TEXT NOT NULL, ai TEXT NOT NULL, ms INTEGER NOT NULL, metered TEXT NOT NULL, tokens INTEGER, cost TEXT, currency TEXT, cost_by TEXT, answered_by TEXT, other_model INTEGER NOT NULL, ended TEXT NOT NULL, charged TEXT NOT NULL, PRIMARY KEY (hold, call))`,
    sql`CREATE INDEX ${t}_by_account ON ${t} (account, ms)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, ms)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
    sql`CREATE INDEX ${t}_by_time ON ${t} (ms)`,
    sql`CREATE INDEX ${t}_by_other ON ${t} (ai, answered_by, ms) WHERE other_model = 1`,
  ],
  "never",
  [
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN whose TEXT`,
      sql`CREATE INDEX ${t}_by_whose ON ${t} (whose, ms) WHERE whose IS NOT NULL`,
    ],
  ],
);

/** The one question put before an account's owners each day, and when, what it would cost, the answer, and the act it
 *  paid for. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const EXPLORE_ASK = table(
  "explore_ask",
  (t) => [
    sql`CREATE TABLE ${t} (account TEXT NOT NULL, day TEXT NOT NULL, question TEXT NOT NULL, project TEXT, estimate TEXT NOT NULL, answer INTEGER, act TEXT, PRIMARY KEY (account, day))`,
  ],
  "never",
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN asked_at TEXT`]],
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  TEAM_SETTING,
  END_USER,
  SEEN,
  USE_HOLD,
  AI_CALL,
  EXPLORE_ASK,
  MARK,
]);
