// The tables of the use of accounts, all in the head. Each holds one kind of row, so that whether its rows may leave the
// team is one answer for the table. No row says what the work was, nor holds a key, a token or any part of one.
import { sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { MARK, TEAM_SETTING, table } from "../table.ts";

/** Of the first, the setting `counts` alone is read and set here; of the second, `counts_ran` and `counts_through`. */
export { MARK, TEAM_SETTING };

/** The name each member goes by with each provider, drawn at random. */
export const END_USER = table("end_user", {}, (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, provider TEXT NOT NULL, name TEXT NOT NULL UNIQUE, PRIMARY KEY (member, provider))`,
]);

/** What each member marked seen. */
export const SEEN = table("seen", {}, (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, item TEXT NOT NULL, seen_at TEXT NOT NULL, PRIMARY KEY (member, item))`,
]);

/** Each step's room on an account: whose work, the AI with the names it answers under and the prices then, and the room
 *  held. Kept after it ends, so that a late call is still counted to it. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export const USE_HOLD = table(
  "use_hold",
  {},
  (t) => [
    sql`CREATE TABLE ${t} (hold TEXT PRIMARY KEY, account TEXT NOT NULL, generation INTEGER NOT NULL, owner TEXT NOT NULL, member TEXT, made_by TEXT NOT NULL, act TEXT NOT NULL, part TEXT NOT NULL, use TEXT NOT NULL, project TEXT, ai TEXT NOT NULL, plan TEXT NOT NULL, names TEXT NOT NULL, prices TEXT, made_ms INTEGER NOT NULL, lapses_ms INTEGER NOT NULL, tokens INTEGER NOT NULL, calls INTEGER NOT NULL, money TEXT, currency TEXT, ended_at TEXT)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, made_ms)`,
    sql`CREATE INDEX ${t}_by_account ON ${t} (account, lapses_ms)`,
    sql`CREATE INDEX ${t}_by_work ON ${t} (part, ai, plan, made_ms)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project) WHERE project IS NOT NULL`,
  ],
  // Which connecting a call presented is the call's to say, since a step may outlast one.
  (t) => [sql`ALTER TABLE ${t} DROP COLUMN generation`],
  // Whether the step was chosen with nobody there, which each call under it is judged by again.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN unattended INTEGER NOT NULL DEFAULT 0`],
  // The adapter and the door the step was given, `NULL` for one held before they were kept.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN asked_by TEXT`],
  // A plan's free amount goes by the steps' own plan, and a purged project is found by the steps its account paid for.
  (t) => [sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, lapses_ms)`, sql`CREATE INDEX ${t}_by_owner ON ${t} (owner)`],
);

/** Each call made. `tokens` and `cost` are `NULL` where nobody has said; `cost_by` says whether the cost was stated or
 *  worked out from the prices. It says nothing of what the work was or of the project it was in. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export const AI_CALL = table("ai_call", {}, (t) => [
  sql`CREATE TABLE ${t} (hold TEXT NOT NULL, call TEXT NOT NULL, account TEXT NOT NULL, member TEXT, act TEXT NOT NULL, use TEXT NOT NULL, ai TEXT NOT NULL, ms INTEGER NOT NULL, metered TEXT NOT NULL, tokens INTEGER, cost TEXT, currency TEXT, cost_by TEXT, answered_by TEXT, other_model INTEGER NOT NULL, ended TEXT NOT NULL, charged TEXT NOT NULL, PRIMARY KEY (hold, call))`,
  sql`CREATE INDEX ${t}_by_account ON ${t} (account, ms)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, ms)`,
  sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  sql`CREATE INDEX ${t}_by_time ON ${t} (ms)`,
  sql`CREATE INDEX ${t}_by_other ON ${t} (ai, answered_by, ms) WHERE other_model = 1`,
]);

/** The one question put before an account's owners each day, what it would cost, the answer, and the act it paid
 *  for. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const EXPLORE_ASK = table("explore_ask", {}, (t) => [
  sql`CREATE TABLE ${t} (account TEXT NOT NULL, day TEXT NOT NULL, question TEXT NOT NULL, project TEXT, estimate TEXT NOT NULL, answer INTEGER, act TEXT, PRIMARY KEY (account, day))`,
]);

export const USE_TABLES: readonly TableDeclaration[] = Object.freeze([END_USER, SEEN, USE_HOLD, AI_CALL, EXPLORE_ASK]);
