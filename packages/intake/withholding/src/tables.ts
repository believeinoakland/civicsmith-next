// The tables of every part. No statement applies a call's sight, so every read of a member's does. Each table names the
// bundle its rows go with in a purge.
//
// How each may leave the team, in either kind of its copy: redactions and flagged places are exported; what was removed,
// that documents still hold the bytes of one removed on any ground but the confidential, the places in public and the
// numbers given go to administrators alone; and the rest never leaves.
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  ...later: readonly ((table: Creating) => readonly Statement[])[]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [create, ...later].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );

// ---- what was removed ----

/** One row for each document expunged, by its place in the feeds: on what ground, whole; by whom and when; and what the
 *  litigation hold's check answered. One whose `passage` is 1 is of a document that stays, from which a passage was
 *  taken, or why a machine had flagged places of it, while a hold covered it or couldn't be asked, which the feed of
 *  those alone tells; or while others held the bytes of the file that gave way, beside which they are kept as beside any
 *  removal. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REMOVED = table(
  "removed",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { mode: "append-only", key: ["n"], bundleColumn: "document", exportClass: "administrators_only" },
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN passage INTEGER NOT NULL DEFAULT 0`],
);
/** One row for each document of which a passage was taken out of one that stays, and one more for each time that more of
 *  the same went: when, by whose act and on what ground,
 *  which are those of that document's own expunging; and the files that the one that stays held then as an archive, by
 *  their documents (`within`, a list); and whether it was limited to projects then, 1 too where a purge had taken what
 *  would tell, so that a copy put back, which doesn't know what was purged, tells nobody more. `days` has the day of each
 *  of its places, in the letter's order, as the last copy gives them, and its latest row alone is read. The day alone is ever
 *  told, so that nobody learns from the document that stays which other it was. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const PASSAGE = table(
  "passage",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, source TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, within TEXT NOT NULL, limited INTEGER NOT NULL, days TEXT NOT NULL, PRIMARY KEY (document, source, at))`,
  ],
  { key: ["document", "source", "at"], bundleColumn: "document", exportClass: "administrators_only" },
);
/** Each copy that stood in the place of a letter's file and gave way in its turn, only while something else holds that
 *  very file, by whose own rows its digest is held anyway: which of the document's files it was, from 0, and the digest.
 *  Of any other such copy nothing is kept anywhere. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const COPY_WENT = table(
  "copy_went",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, capture TEXT NOT NULL, PRIMARY KEY (document, n))`,
  ],
  { bundleColumn: "document", exportClass: "never" },
);
/** The places in public that carried the bytes of a removed document then, on any ground but the confidential. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const PUBLISHED_IN = table(
  "published_in",
  (t) => [
    sql`CREATE TABLE ${t} (removal INTEGER NOT NULL, i INTEGER NOT NULL, document TEXT NOT NULL, place TEXT NOT NULL, PRIMARY KEY (removal, i))`,
  ],
  { mode: "append-only", key: ["removal", "i"], bundleColumn: "document", exportClass: "administrators_only" },
);

/** What still holds the bytes of a removed document: a number of `kernel/provenance`, by which it tells the documents
 *  that are homes of them; or, for what is no home, the document that holds them, with the redaction whose waiting copy
 *  they are, where they are one. A row of a document goes with that document in a purge. */
const holding = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (removal INTEGER NOT NULL, number INTEGER, document TEXT, copy TEXT)`,
  sql`CREATE INDEX ${t}_by_removal ON ${t} (removal)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
];
export const HELD = table("held", holding, { bundleColumn: "document", exportClass: "administrators_only" });
/** The same of one removed as confidential, which no copy of the team's carries. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const HELD_CONFIDED = table("held_confided", holding, { bundleColumn: "document", exportClass: "never" });
/** What is kept beside a removal while anything holds the bytes: the projects the document was limited to, as a list, or
 *  null for none; and the digests, as a list, of its own bytes and of each file that gave way in it before (`untoldOf`)
 *  of which a file waited outside the record. */
export const REMAINS = table(
  "remains",
  (t) => [
    sql`CREATE TABLE ${t} (removal INTEGER PRIMARY KEY, document TEXT NOT NULL, limited_to TEXT, digest TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { bundleColumn: "document", exportClass: "never" },
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN digests TEXT NOT NULL DEFAULT '[]'`,
    sql`UPDATE ${t} SET digests = json_array(digest) WHERE digest IS NOT NULL`,
    sql`ALTER TABLE ${t} DROP COLUMN digest`,
  ],
);

// ---- redaction ----

/** One row for each copy made: its document, its place among the redactions, what it removes and what is told of it, and
 *  the copy's file. `state` is `waiting`, `approved` or `gone`, of whose copy nothing is kept. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const REDACTION = table(
  "redaction",
  (t) => [
    sql`CREATE TABLE ${t} (redaction TEXT PRIMARY KEY, n INTEGER NOT NULL, document TEXT NOT NULL, state TEXT NOT NULL, removals TEXT NOT NULL, made TEXT NOT NULL, told TEXT, copy TEXT, bytes INTEGER, media_type TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["redaction"], bundleColumn: "document" },
);
/** Who approved a redaction, when and why, and the document that its copy became, with which the row goes. */
export const APPROVAL = table(
  "approval",
  (t) => [
    sql`CREATE TABLE ${t} (redaction TEXT PRIMARY KEY, document TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["redaction"], bundleColumn: "document" },
);
/** One row for each place flagged, numbered within its document from 1. `state` is `open`, `taken` or `passed`; or
 *  `looked_at`, of a row that is no flag and is numbered from 0 down (`state.ts`, 3). */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const CANDIDATE = table(
  "candidate",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, candidate INTEGER NOT NULL, removal TEXT NOT NULL, by_actor TEXT NOT NULL, by_assistant INTEGER NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, ended_by TEXT, ended_at TEXT, PRIMARY KEY (document, candidate))`,
  ],
  { key: ["document", "candidate"], bundleColumn: "document" },
);
/** Why a member's last try to have a copy made here was refused, and what still stood elsewhere, in its words; for that
 *  member alone. */
export const COPY_REFUSED = table(
  "copy_refused",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, why TEXT NOT NULL, detail TEXT, place INTEGER, shown_at TEXT NOT NULL, PRIMARY KEY (document, member))`,
  ],
  { key: ["document", "member"], bundleColumn: "document", exportClass: "never" },
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN stands TEXT NOT NULL DEFAULT '[]'`],
);

// ---- what the package keeps for itself ----

/** The last number given to the rows of each table that numbers them, so that none is given twice, in a team's copy put
 *  back or after a purge of one document. */
export const NUMBERED = table(
  "numbered",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, last INTEGER NOT NULL)`],
  { exportClass: "administrators_only" },
);
/** Where the round of `withholding-clear` stands. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  REMOVED,
  PASSAGE,
  COPY_WENT,
  PUBLISHED_IN,
  HELD,
  HELD_CONFIDED,
  REMAINS,
  REDACTION,
  APPROVAL,
  CANDIDATE,
  COPY_REFUSED,
  NUMBERED,
  KEPT,
]);
