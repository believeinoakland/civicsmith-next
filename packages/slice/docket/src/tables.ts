// The tables. No statement applies a call's sight, so every read does. Members' own words stand in tables of their own,
// so that they can be expunged and what was done stays. A table that is only added to is read in its `write_order`.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
/** A table that is only added to, whose rows travel, unless it says otherwise. */
const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );
const ofDocument = { bundleColumn: "document" } as const;

// ---- a filing ----

/** What never changes of a filing. `document` is the one it was filed on; the one in force is in its statement's act.
 *  `came` is `arrival.ts`'s `Came`, as JSON: the arrival by which its document came, of a response and of all that an
 *  inbox item brought; no other row holds it, and nothing changes it.
 *  Every row of a filing goes with the one it was filed on, so that a purge takes the filing whole or leaves it whole. */
export const FILING = table(
  "filing",
  ["filing"],
  (t) => [
    sql`CREATE TABLE ${t} (filing TEXT PRIMARY KEY, case_id TEXT NOT NULL, project TEXT NOT NULL, kind TEXT NOT NULL, document TEXT, item TEXT, came TEXT, suggestion TEXT, found TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id)`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
  ],
  ofDocument,
);
/** Everything done on a filing, `place` counted from 1. `document` is the one in force then, and `filed_on` the first.
 *  `what` is `filing.ts`'s `Did`, and holds no member's words: they
 *  are in `STATED`, `REASON` and `NOTE`, under the same filing and place. */
export const ACT = table(
  "act",
  ["filing", "place"],
  (t) => [
    sql`CREATE TABLE ${t} (filing TEXT NOT NULL, place INTEGER NOT NULL, did TEXT NOT NULL, filed_on TEXT, document TEXT, what TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (filing, place))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { bundleColumn: "filed_on" },
);
const words = (name: string) =>
  table(
    name,
    ["filing", "place"],
    (t) => [
      sql`CREATE TABLE ${t} (filing TEXT NOT NULL, place INTEGER NOT NULL, document TEXT, words TEXT NOT NULL, PRIMARY KEY (filing, place))`,
    ],
    ofDocument,
  );
/** Each statement ever made, as JSON, its reason in it. */
export const STATED = words("stated");
/** Why a filing was restated, declined or taken back, and why something of it was expunged. */
export const REASON = words("reason");
/** What was noted with a mark of pressure, put on or taken off. */
export const NOTE = words("note");

/** The session that delivered an act: `act` is a filing's id, `#` and the act's place. */
export const SESSION = table(
  "session",
  ["act"],
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, session TEXT NOT NULL, document TEXT)`],
  { ...ofDocument, exportClass: "administrators_only" },
);

// ---- what was sent, and what the assistant suggested ----

/** A claim of standing set aside. `document` is the one that was made of its item by then, `null` for none: by it alone is
 *  told who may see the item, since a team's copy put back holds no inbox. */
export const CLAIM = table("claim", ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, case_id TEXT NOT NULL, document TEXT, because TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);
export const CLAIM_REASON = table("claim_reason", ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, words TEXT NOT NULL)`,
]);
/** A suggestion as it was sent. `draft` is the mark its summary keeps where a machine wrote it; `project` is that of the
 *  run it was made in, and `hidden` whether that was hidden then. */
export const SUGGESTED = table(
  "suggested",
  ["proposal"],
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, request TEXT, body TEXT NOT NULL, draft TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, project TEXT, hidden INTEGER NOT NULL, case_id TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { ...ofDocument, exportClass: "never" },
);
/** That something was suggested, in the order it was, which stays once what it said is expunged. */
export const SUGGESTED_PLACE = table(
  "suggested_place",
  ["proposal"],
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY)`],
  { exportClass: "never" },
);
/** What a member decided: how it was taken up, or `set_aside`; and the filing it became. */
export const DECIDED = table("decided", ["proposal"], (t) => [
  sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, uptake TEXT NOT NULL, filing TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** What was proposed, kept once it is decided, and why it was set aside. */
export const DECIDED_WORDS = table(
  "decided_words",
  ["proposal"],
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, document TEXT NOT NULL, proposed TEXT NOT NULL, reason TEXT)`,
  ],
  ofDocument,
);

// ---- what the package that places entries says ----

/** The newest placing of a filing's entry, one row for each filing: `stands` is `going_on` or `stopped`, and `moves` how
 *  often it changed. Once placed it is an act of the filing, and its row goes. */
export const UNDER_WAY = table(
  "under_way",
  ["filing"],
  (t) => [
    sql`CREATE TABLE ${t} (filing TEXT PRIMARY KEY, placing TEXT NOT NULL, stands TEXT NOT NULL, moves INTEGER NOT NULL, document TEXT)`,
  ],
  { ...ofDocument, mode: "mutable", exportClass: "never" },
);
/** Which grant of standing an entry ended, by both numbers, which an order that withholds that entry leaves nowhere else.
 *  */
export const GRANT_ENDED = table("grant_ended", ["case_id", "by_entry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, by_entry INTEGER NOT NULL, grant_entry INTEGER NOT NULL, PRIMARY KEY (case_id, by_entry))`,
]);

// ---- for the packages above ----

/** The feed `docketMovedAfter`; a position is a row's `write_order`. `value` is JSON. */
export const MOVED = table(
  "moved",
  ["filing", "place", "edition", "happened"],
  (t) => [
    sql`CREATE TABLE ${t} (filing TEXT NOT NULL, place INTEGER NOT NULL, document TEXT, case_id TEXT NOT NULL, edition INTEGER NOT NULL, project TEXT NOT NULL, happened TEXT NOT NULL, value TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (filing, place, edition, happened))`,
  ],
  ofDocument,
);
/** The feed `docketExpungedUnderHold`; a position is a row's `write_order`. `what` is JSON. */
export const UNDER_HOLD = table("under_hold", ["what", "at"], (t) => [
  sql`CREATE TABLE ${t} (what TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (what, at))`,
]);
/** How far each feed was read, and the secret that positions are sealed under. It never leaves the team, so a copy put
 *  back reads every feed from its start. */
export const KEPT = table(
  "kept",
  ["name"],
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  { mode: "mutable", exportClass: "never" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FILING,
  ACT,
  STATED,
  REASON,
  NOTE,
  SESSION,
  CLAIM,
  CLAIM_REASON,
  SUGGESTED,
  SUGGESTED_PLACE,
  DECIDED,
  DECIDED_WORDS,
  UNDER_WAY,
  GRANT_ENDED,
  MOVED,
  UNDER_HOLD,
  KEPT,
]);
