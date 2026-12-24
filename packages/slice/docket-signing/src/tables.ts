// The tables. No statement applies a call's sight, so every read does. A member's own words stand in tables of their own,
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

// ---- placing ----

/** A placing under way, or stopped (`stopped` is why): then `keeps`, `entry_text`, its digest `sha256` and `signature`
 *  are emptied, and an `upload` still there is to be dropped, and then the file of the digest `leaves`. `keeps` is JSON: what its row in
 *  `PLACED` will hold, as `Prepared` gives it. Its row goes as its row in `PLACED` is written. */
export const UNDER_WAY = table(
  "under_way",
  ["placing"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, placing TEXT NOT NULL UNIQUE, case_id TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, document TEXT, keeps TEXT, asked_sha256 TEXT NOT NULL, entry_text TEXT, sha256 TEXT, signature TEXT, signer TEXT NOT NULL, drafted TEXT, at TEXT NOT NULL, upload TEXT, stopped TEXT, stopped_at TEXT, leaves TEXT)`,
    sql`CREATE INDEX ${t}_by_filing ON ${t} (filing, n)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, n)`,
  ],
  { mode: "mutable", exportClass: "never" },
);
/** Who signed each public entry. `document` is the one whose captured copy the entry states, `named` the fingerprint it
 *  states of that and `carried` the digest of the file it carries; `printed` is what the owner says that the document of
 *  their own disclosure or order prints of a home. `answers`, `refers` and `cause` are JSON: what of `docketOwes` it
 *  answers, with, of one that names no conflict, those its signer could not see (`unseen`); the numbers it names, and of an order what that requires, which is still known here once an order withholds
 *  the entry, of an edition's deletion the questions that were its findings, and of one for unlawful material the document
 *  that each such file is of; the digests a deletion gives as
 *  unlawful, which only members are told. It holds no member's words, nor a digest of any that may be expunged (`askedDigest`). */
export const PLACED = table("placed", ["placing"], (t) => [
  sql`CREATE TABLE ${t} (placing TEXT PRIMARY KEY, case_id TEXT NOT NULL, entry INTEGER NOT NULL, place TEXT NOT NULL, filing TEXT, document TEXT, named TEXT, carried TEXT, printed TEXT, asked_sha256 TEXT NOT NULL, sha256 TEXT NOT NULL, signer TEXT NOT NULL, signed_at TEXT NOT NULL, at TEXT NOT NULL, drafted TEXT, answers TEXT, refers TEXT, cause TEXT)`,
  sql`CREATE UNIQUE INDEX ${t}_by_entry ON ${t} (case_id, entry)`,
  sql`CREATE INDEX ${t}_by_named ON ${t} (named)`,
  sql`CREATE INDEX ${t}_by_carried ON ${t} (carried)`,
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
/** The session that delivered an act: `act` is a placing's id, or what `LET_IN` is keyed by, joined by `#`. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const SESSION = table(
  "session",
  ["act"],
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, session TEXT NOT NULL)`],
  { exportClass: "administrators_only" },
);

// ---- what was deleted as unlawful, let in again ----

/** That an owner let the file `cause`, given as unlawful by the deletion of that entry, in again. */
export const LET_IN = table("let_in", ["case_id", "entry", "cause"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, cause TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, entry, cause))`,
]);
/** Why. `document` is the one the file is of, `null` where that isn't known. */
export const LET_IN_REASON = table(
  "let_in_reason",
  ["case_id", "entry", "cause"],
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, cause TEXT NOT NULL, document TEXT, words TEXT NOT NULL, PRIMARY KEY (case_id, entry, cause))`,
  ],
  ofDocument,
);

// ---- what members are told ----

/** Each change of a conflict heard of, by its position in contradiction's feed: when it was; whether the conflict may
 *  have to be disclosed (`obliges`) and surely did (`stands`), as it stood at `read_at`, when the change was read; never
 *  its sides, nor which finding it touches, which is asked at each reading. */
export const CONFLICT = table(
  "conflict",
  ["candidate", "position"],
  (t) => [
    sql`CREATE TABLE ${t} (candidate TEXT NOT NULL, position INTEGER NOT NULL, at TEXT NOT NULL, read_at TEXT NOT NULL, obliges INTEGER NOT NULL, stands INTEGER NOT NULL, PRIMARY KEY (candidate, position))`,
  ],
  { exportClass: "never" },
);
/** That the owners were told of a cited passage and a newer copy, empty where the newer ones can't be looked for; never
 *  how it stands there. `passage` is the record's own address of it, by which the pair is one in every edition, or the
 *  edition's where the record's couldn't be told; `address` is the edition's, by which it is found there. */
export const CITED_TOLD = table("cited_told", ["case_id", "edition", "passage", "newer"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, passage TEXT NOT NULL, newer TEXT NOT NULL, address TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, edition, passage, newer))`,
]);
/** What may still hold something removed: an edition or an entry (`about` is `published`), or a document of the record
 *  (`document`); one row for each removal. `id` is drawn at random, and `removal` is sealed under it, so that neither says
 *  what was removed, and a copy put back knows a removal it hears of again. */
export const STILL = table("still", ["id"], (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, about TEXT NOT NULL, case_id TEXT, edition INTEGER, entry INTEGER, document TEXT, removal TEXT NOT NULL, ground TEXT NOT NULL, day TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** Which documents of the record an edition carries as the archive that something in it was cut from: each that had those
 *  bytes as the consumer heard of the edition, and none that brought them in since. A row stays once the document is gone, when
 *  nothing else says so. */
export const ARCHIVE = table("archive", ["document", "case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, PRIMARY KEY (document, case_id, edition))`,
]);

// ---- what was expunged here ----

/** Why something was expunged, kept for good; the tombstone has the rest. `what` is JSON, as in `UNDER_HOLD`. */
export const WHY_GONE = table("why_gone", ["what", "at"], (t) => [
  sql`CREATE TABLE ${t} (what TEXT NOT NULL, words TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (what, at))`,
]);

// ---- for the packages above ----

/** The feed `signingExpungedUnderHold`; a position is a row's `write_order`. `what` is JSON. */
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
  UNDER_WAY,
  PLACED,
  VISIBLE_REASON,
  DELETED_DONE,
  SESSION,
  LET_IN,
  LET_IN_REASON,
  CONFLICT,
  CITED_TOLD,
  STILL,
  ARCHIVE,
  WHY_GONE,
  UNDER_HOLD,
  KEPT,
]);
