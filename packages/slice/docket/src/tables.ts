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
 *  `came` is `record.ts`'s `Came`, as JSON: the arrival by which a response that no inbox item brought came.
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

/** The session that delivered an act: `act` is a placing's id, or a filing's, `#` and the act's place, which alone has a
 *  `document`. */
export const SESSION = table(
  "session",
  ["act"],
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, session TEXT NOT NULL, document TEXT)`],
  { ...ofDocument, exportClass: "administrators_only" },
);

// ---- what was sent, and what the assistant suggested ----

/** A claim of standing set aside. */
export const CLAIM = table("claim", ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, case_id TEXT NOT NULL, because TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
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

// ---- placing ----

/** A placing under way, or stopped (`stopped` is why): then `asked`, `entry_text` and `signature` are emptied, and an
 *  `upload` still there is to be dropped, and then the file of the digest `leaves`. Its row goes as its row in `PLACED` is written. */
export const UNDER_WAY = table(
  "under_way",
  ["placing"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, placing TEXT NOT NULL UNIQUE, case_id TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, document TEXT, asked TEXT, asked_sha256 TEXT NOT NULL, entry_text TEXT, sha256 TEXT NOT NULL, signature TEXT, signer TEXT NOT NULL, drafted TEXT, at TEXT NOT NULL, upload TEXT, stopped TEXT, stopped_at TEXT, leaves TEXT)`,
    sql`CREATE INDEX ${t}_by_filing ON ${t} (filing, n)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, n)`,
  ],
  { mode: "mutable", exportClass: "never" },
);
/** Who signed each public entry. `sha256` is its text's digest, `named` the fingerprint it states of its document and
 *  `carried` its copy's digest; `printed` is what the owner's own disclosure or order says that its document prints of a
 *  home; `answers`, `refers` and `cause`
 *  are JSON: what of `docketOwes` it answers; the ids and numbers it names, of an order the
 *  documents that each of its parts does (`forms.ts`); the digests a deletion gives as unlawful,
 *  which only members are told. It holds no words. */
export const PLACED = table("placed", ["placing"], (t) => [
  sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, case_id TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, document TEXT, named TEXT, carried TEXT, printed TEXT, asked_sha256 TEXT NOT NULL, sha256 TEXT NOT NULL, signer TEXT NOT NULL, signed_at TEXT NOT NULL, at TEXT NOT NULL, drafted TEXT, answers TEXT, refers TEXT, cause TEXT)`,
  sql`CREATE UNIQUE INDEX ${t}_by_entry ON ${t} (case_id, entry)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** Why a home address was left visible in the document of an owner's own disclosure or order. */
export const VISIBLE_REASON = table(
  "visible_reason",
  ["placing"],
  (t) => [sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, document TEXT NOT NULL, words TEXT NOT NULL)`],
  ofDocument,
);
/** When the last of what a deletion removes was gone. */
export const DELETED_DONE = table("deleted_done", ["placing"], (t) => [
  sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, at TEXT NOT NULL)`,
]);

// ---- what members are told ----

/** When each conflict was first heard of; never its sides, nor which finding it touches, which is asked at each reading. */
export const CONFLICT = table(
  "conflict",
  ["candidate"],
  (t) => [sql`CREATE TABLE ${t} (candidate TEXT PRIMARY KEY, at TEXT NOT NULL)`],
  { exportClass: "never" },
);
/** That the owners were told of a cited passage (`passage` is its address in the edition) and a newer copy, empty
 *  where the newer ones can't be looked for; never how it stands there. */
export const CITED_TOLD = table("cited_told", ["case_id", "edition", "passage", "newer"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, passage TEXT NOT NULL, newer TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, edition, passage, newer))`,
]);
/** What may still hold something removed: an edition or an entry (`about` is `published`), or a document of the record
 *  (`document`); one row for each removal. `id` is drawn at random, and `removal` is sealed, so that neither says what
 *  was removed. */
export const STILL = table("still", ["id"], (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, about TEXT NOT NULL, case_id TEXT, edition INTEGER, entry INTEGER, document TEXT, removal TEXT NOT NULL, ground TEXT NOT NULL, day TEXT NOT NULL, at TEXT NOT NULL)`,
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
  DECIDED,
  DECIDED_WORDS,
  UNDER_WAY,
  PLACED,
  VISIBLE_REASON,
  DELETED_DONE,
  CONFLICT,
  CITED_TOLD,
  STILL,
  MOVED,
  UNDER_HOLD,
  KEPT,
]);
