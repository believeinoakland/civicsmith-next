// Bias' tables in the meaning scope, team-wide. A row that names a project is shown only where the call sees that
// project; no statement here applies a call's sight, so each read does. A purge of one set's bundle clears every row of
// the set, its adoptions included; a debt names sets only within the stamps it keeps.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  migrations: readonly Migration[],
  exportClass: "exported" | "never" = "exported",
) =>
  must(declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn, migrations }), `the table ${name}`);

// ---- sets ----

/** Each set as it stands: the order it was made in, the project it was made for (`null` for the team), its state, its
 *  standing revision, the one offered beside it, the last revision written and how many statement ids it has given. */
export const SET = table(
  "bias_set",
  "mutable",
  [],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT PRIMARY KEY, seq INTEGER NOT NULL, project TEXT, state TEXT NOT NULL, standing INTEGER NOT NULL, offered INTEGER, last INTEGER NOT NULL, given INTEGER NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_order ON ${t} (seq)`,
  ]),
);

/** Each revision's words but its statements, with how many of those it holds, who wrote it, when and why. */
export const REVISION = table(
  "revision",
  "append-only",
  ["set_id", "revision"],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, revision INTEGER NOT NULL, title TEXT NOT NULL, opening TEXT, does_not_enforce TEXT, source TEXT, drafted TEXT NOT NULL, statements INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT)`,
  ]),
);

/** Each statement of each revision, in its place, as JSON: apart, since a whole set could pass what one row holds. */
export const STATEMENT = table(
  "statement",
  "append-only",
  ["set_id", "revision", "place"],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, revision INTEGER NOT NULL, place INTEGER NOT NULL, words TEXT NOT NULL)`,
  ]),
);

/** The state each revision stands at. */
export const STANDS = table(
  "stands",
  "mutable",
  [],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, revision INTEGER NOT NULL, stands_at TEXT NOT NULL, PRIMARY KEY (set_id, revision))`,
  ]),
);

/** A set's history. An adoption's `project` is empty for the team's. */
export const ENTRY = table(
  "entry",
  "append-only",
  ["set_id", "n"],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, n INTEGER NOT NULL, entry TEXT NOT NULL, project TEXT, revision INTEGER, from_state TEXT, to_state TEXT, proposal TEXT, uptake TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT)`,
  ]),
);

/** The adoptions in force or pinning a proposal, one for each set and level; `project` is empty for the team's. */
// canon:w9sxtm — An adoption pins exactly the revision the member read and chose
export const ADOPTION = table(
  "adoption",
  "mutable",
  [],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, set_id TEXT NOT NULL, revision INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT NOT NULL, source TEXT, PRIMARY KEY (project, set_id))`,
    sql`CREATE INDEX ${t}_by_set ON ${t} (set_id)`,
  ]),
);

// ---- bias debt ----

/** The pass of `bias-debt`: the inputs of every lens its last complete pass compared, and those of the pass under way. */
export const PASS = table(
  "pass",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, done TEXT, target TEXT NOT NULL)`]),
  "never",
);

/** How far the pass under way has read each source, by the kind of its work. */
export const CURSOR = table(
  "cursor",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (kind TEXT PRIMARY KEY, read_to TEXT)`]),
  "never",
);

/** The work read from a source and waiting to be compared, in the order read: what it served when it was read (`ranks`),
 *  and since when it waits. */
export const WAITING = table(
  "waiting",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, kind TEXT NOT NULL, id TEXT NOT NULL, serves INTEGER NOT NULL, since_ms INTEGER NOT NULL, UNIQUE (kind, id))`,
    sql`CREATE INDEX ${t}_by_wait ON ${t} (since_ms, n)`,
    sql`CREATE INDEX ${t}_by_order ON ${t} (serves, since_ms, n)`,
  ]),
  "never",
);

/** Each work product's debt: the stamp it was made under; the mark of that lens and of the one the debt was last
 *  compared with (a fingerprint, or empty for none in force); its order among those raised, and among those raised or
 *  restated. */
// canon:5tpk7x — Bias debt is tracked per work product and shown wherever the work is consulted
export const DEBT = table(
  "debt",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (kind TEXT NOT NULL, id TEXT NOT NULL, project TEXT, made_under TEXT NOT NULL, then_mark TEXT NOT NULL, now_mark TEXT NOT NULL, raised_at TEXT NOT NULL, raised_n INTEGER NOT NULL, feed_n INTEGER NOT NULL, open INTEGER NOT NULL, PRIMARY KEY (kind, id))`,
    sql`CREATE INDEX ${t}_by_raised ON ${t} (open, raised_n)`,
    sql`CREATE INDEX ${t}_by_feed ON ${t} (open, feed_n)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, open, raised_n)`,
  ]),
);

/** Every settlement of a debt, never rewritten. `by_id` is the work product that re-made the one settled. */
// canon:hwvywx — Every settlement is appended, never rewritten
export const SETTLEMENT = table(
  "settlement",
  "append-only",
  ["kind", "id", "n"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (kind TEXT NOT NULL, id TEXT NOT NULL, n INTEGER NOT NULL, settled TEXT NOT NULL, made_at TEXT NOT NULL, then_lens TEXT NOT NULL, now_lens TEXT NOT NULL, then_mark TEXT NOT NULL, now_mark TEXT NOT NULL, author TEXT, reason TEXT, by_id TEXT)`,
  ]),
);

/** The finished work seen to have re-made other work of its kind, and the mark of the lens it was made under. */
export const REMAKE = table(
  "remake",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (kind TEXT NOT NULL, id TEXT NOT NULL, remade TEXT NOT NULL, mark TEXT NOT NULL, PRIMARY KEY (kind, id))`,
    sql`CREATE INDEX ${t}_by_remade ON ${t} (kind, remade, mark)`,
  ]),
);

// ---- evidence accruing to statements ----

/** Each measured statement's standing, by the digest of its words and measure, so that words changed start afresh and
 *  words that come back keep their first standing; whether those are the words of an adopted set's standing revision;
 *  when the measure is computed next; and whether its fall stands to be raised. */
// canon:s8eqge — A measure never edits the statement
export const EVIDENCE = table(
  "evidence",
  "mutable",
  [],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, statement TEXT NOT NULL, words TEXT NOT NULL, asked TEXT NOT NULL, active INTEGER NOT NULL, next_ms INTEGER NOT NULL, first TEXT, latest TEXT, readable INTEGER NOT NULL, raised INTEGER NOT NULL, PRIMARY KEY (set_id, statement, words))`,
    sql`CREATE INDEX ${t}_by_next ON ${t} (active, next_ms)`,
  ]),
);

/** Every keeping of a statement whose measure had fallen. */
export const KEPT = table(
  "kept",
  "append-only",
  ["set_id", "statement", "words", "n"],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, statement TEXT NOT NULL, words TEXT NOT NULL, n INTEGER NOT NULL, standing TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT NOT NULL)`,
  ]),
);

/** What the feed of fallen measures is read from: that a measure fell (`level` is `*`, whoever adopted the set), or
 *  that a statement already fallen came into force at a level (the project, or empty for the team), so that only those
 *  who see that level read of it again. */
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const FELL = table(
  "fell",
  "append-only",
  ["set_id", "statement", "words", "n"],
  "set_id",
  created((t) => [
    sql`CREATE TABLE ${t} (set_id TEXT NOT NULL, statement TEXT NOT NULL, words TEXT NOT NULL, n INTEGER NOT NULL, level TEXT NOT NULL)`,
  ]),
);

// ---- proposals and positions ----

/** What a reading of a policy proposed, held apart from every set until a member takes it up; set aside, taken up, or
 *  both, it says by whom and when; its words are apart. */
// canon:3c03sk — Proposal
export const PROPOSAL = table(
  "proposal",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, project TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]),
);

/** The words of a proposal, `proposed` and as `taken` up, as JSON in parts, since a proposal could pass what one row
 *  holds. */
export const PROPOSAL_WORDS = table(
  "proposal_words",
  "append-only",
  ["id", "side", "part"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, side TEXT NOT NULL, part INTEGER NOT NULL, words TEXT NOT NULL)`,
  ]),
);

/** The key the opaque positions are made under. */
export const POSITION_KEY = table(
  "position_key",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, value TEXT NOT NULL)`]),
  "never",
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SET,
  REVISION,
  STATEMENT,
  STANDS,
  ENTRY,
  ADOPTION,
  PASS,
  CURSOR,
  WAITING,
  DEBT,
  SETTLEMENT,
  REMAKE,
  EVIDENCE,
  KEPT,
  FELL,
  PROPOSAL,
  PROPOSAL_WORDS,
  POSITION_KEY,
]);
