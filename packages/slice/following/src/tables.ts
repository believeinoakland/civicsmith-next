// The tables. No statement applies a call's sight, so every read does. Members' words that may be expunged stand apart
// from what was done, which stays. Each row about one follow has that follow as its bundle, so that a hold on it covers
// the row.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [create, ...since].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );

/** What is followed: a follow, or a policy's watch, whose `subject_key` is its policy's id. `state` is `FollowState`,
 *  moved by `moved` of `state.ts` alone. `reads`, `settings`, `until` and `taken` are JSON; `about` is the one thing a
 *  follow is about, for the lists that ask by it. */
export const FOLLOWED = table(
  "followed",
  (t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, kind TEXT NOT NULL, subject_key TEXT NOT NULL, project TEXT, about TEXT, state TEXT NOT NULL, reads TEXT NOT NULL, settings TEXT NOT NULL, until TEXT, until_day TEXT, member TEXT NOT NULL, since TEXT NOT NULL, taken TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_by_subject ON ${t} (kind, subject_key, ifnull(project, ''))`,
    sql`CREATE INDEX ${t}_by_about ON ${t} (about, id)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, id)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, state)`,
    sql`CREATE INDEX ${t}_by_last_day ON ${t} (state, until_day)`,
  ],
  { key: ["id"], bundleColumn: "id" },
);

/** What was done to each, in order. `said` is what the entry says beyond that, as JSON, and never a member's words. */
export const ENTRY = table(
  "entry",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, followed TEXT NOT NULL, at TEXT NOT NULL, by_actor TEXT, did TEXT NOT NULL, said TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_followed ON ${t} (followed, n)`,
  ],
  { key: ["n"], bundleColumn: "followed" },
);
/** Why a follow was stopped, in a member's words, by its entry. */
export const REASON = table(
  "reason",
  (t) => [sql`CREATE TABLE ${t} (entry INTEGER PRIMARY KEY, followed TEXT NOT NULL, words TEXT NOT NULL)`],
  { key: ["entry"], bundleColumn: "followed" },
);

/** A proposal not decided yet; the one place that says it is open. `proposed` is the proposal whole, as JSON. */
export const OPEN = table(
  "open_proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, proposal TEXT NOT NULL UNIQUE, request TEXT, project TEXT, proposed TEXT NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_request ON ${t} (request, n)`,
  ],
  { key: ["proposal"], exportClass: "never", bundleColumn: "project" },
);
/** A proposal taken up or set aside, whole, with who decided it, when, how it was taken up (`null` for set aside), the
 *  reason a member gave for setting it aside, and the follow it was taken up as; and in `aside`, of one taken up after it
 *  was set aside, who had done that, when and why, as JSON. `theirs` says which of the words proposed whoever took it up
 *  left as they were, as JSON (`theirsIn`), so that those are theirs. It keeps its number `n` from among the
 *  open ones, so that a list read as far as it goes on. A hold is asked of `bundle`, that follow or else the
 *  project it was made for; and of the whole team where it was made for none. */
export const DECIDED = table(
  "decided_proposal",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, n INTEGER NOT NULL, request TEXT, project TEXT, proposed TEXT NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, decided_by TEXT NOT NULL, decided_at TEXT NOT NULL, uptake TEXT, reason TEXT, followed TEXT, bundle TEXT)`,
    sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
  ],
  { key: ["proposal"], bundleColumn: "bundle" },
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN aside TEXT`], (t) => [sql`ALTER TABLE ${t} ADD COLUMN theirs TEXT`]],
);

/** The acts that expunged words while a hold stood or couldn't be told, for the package that keeps the holds. A
 *  position is the clock's millisecond, or one past the last where that is later, so that it goes on past every one
 *  given before in a copy put back, where this table is empty. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT, asked_over TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { exportClass: "never" },
);

/** The policies the team holds, by id alone, as the feed of norms told of each. How one stands is asked of the norms
 *  core. */
export const POLICY = table("policy_held", (t) => [sql`CREATE TABLE ${t} (policy TEXT PRIMARY KEY)`], {
  exportClass: "never",
});

/** How far the feed of norms was read, how far the day's walk over the policies came, when the day's upkeep was last
 *  done whole, and the secret that positions are sealed under. It never leaves the team: a copy put back reads the feed
 *  from its start and is kept up at once. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FOLLOWED,
  ENTRY,
  REASON,
  OPEN,
  DECIDED,
  UNDER_HOLD,
  POLICY,
  KEPT,
]);
