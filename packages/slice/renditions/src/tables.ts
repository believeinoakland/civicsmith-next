// The tables of renditions, in the corpus. Every row about a document names it in `document`, so that a purge of it takes
// them all. Members' marks on photos, their words on sold text and the secrets that seal originals are exported; what waits to be made, the record
// of the copies, whose files never leave, and the places reached never are.
import {
  type AppendOnlyTable,
  declareTable,
  type ExportClass,
  type Migration,
  type MutableTable,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key: readonly string[];
  readonly mode?: MutableTable | AppendOnlyTable;
  readonly exportClass?: ExportClass;
  /** Of no document, and not cleared by a purge. */
  readonly ofNone?: true;
  /** What changed it since it was first made. */
  readonly then?: readonly Migration["statements"][];
};

// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: kept.mode ?? "append-only",
      key: kept.key,
      purge: kept.ofNone === true ? "exempt" : "clear",
      exportClass: kept.exportClass ?? "exported",
      derivedFrom: [],
      bundleColumn: kept.ofNone === true ? null : "document",
      migrations: [statements, ...(kept.then ?? [])].map((one, n) => ({ step: n + 1, statements: one })),
    }),
    `the table ${name}`,
  );

/** Each mark on a photo, with its areas; whether its member said that the photo shows a list of private persons by race
 *  or the like (`lists`), and where they said that anybody can get it (`public_at`): both `NULL` where neither was asked,
 *  as of every mark from before. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export const MARK = table(
  "mark",
  {
    key: ["mark"],
    then: [(t) => [sql`ALTER TABLE ${t} ADD COLUMN lists INTEGER`, sql`ALTER TABLE ${t} ADD COLUMN public_at TEXT`]],
  },
  (t) => [
    sql`CREATE TABLE ${t} (mark TEXT NOT NULL, document TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL, areas TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
);
/** Each mark that was withdrawn, and by whom. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
export const MARK_WITHDRAWN = table("mark_withdrawn", { key: ["mark"] }, (t) => [
  sql`CREATE TABLE ${t} (mark TEXT NOT NULL, document TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL, reason TEXT NOT NULL)`,
]);
/** Each word a member gave of the text of standards that are sold in a document's file, or in several files together:
 *  a row for each of them, with its digest and how many they are (`files`), so that one gone since leaves a word on
 *  several that is of no files any more; and the mark of the files it was given without, since nobody could open them
 *  (`lacking`), `NULL` for none. The newest stands, on every document with the same file, and those before it
 *  stay. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export const SOLD_TEXT_WORD = table("sold_text_word", { key: ["word", "document"] }, (t) => [
  sql`CREATE TABLE ${t} (word TEXT NOT NULL, document TEXT NOT NULL, capture TEXT NOT NULL, files INTEGER NOT NULL, lacking TEXT, says TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

const working = { mode: "mutable", exportClass: "never" } as const;

/** Each document that came into use, for the copies: its bytes; what its file is (`photo`, `archive` or `file`, `NULL`
 *  until that was looked at); and the copy last made, or why none could be. `of` says what it was made from: the marks
 *  that stood, `public` for a photo that was public, or `clean` for a member's document; it is the copy that stands only where that is so still. `due` is when
 *  it is next taken up; `claim` the run that has it, and `claimed_until` when that claim ends by itself; `tries` how
 *  often it was tried. `via` names the documents by which it counts as fetched and has no copy, `NULL` where it is not
 *  so: with one of them expunged it may count so no more. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const COPY = table("copy", { key: ["document"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, capture TEXT NOT NULL, is_a TEXT, of TEXT, digest TEXT, bytes INTEGER, format TEXT, width INTEGER, height INTEGER, covered INTEGER, pixels TEXT, same INTEGER, why TEXT, due INTEGER, claim TEXT, claimed_until INTEGER, via TEXT, tries INTEGER NOT NULL DEFAULT 0)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
]);
/** Each file put among the derived ones, written before the file is: until when an act may be about to name it, which
 *  ends as one does, and while one that nothing names is being removed, until when that run has it. */
export const COPY_FILE = table("copy_file", { key: ["digest"], ofNone: true, ...working }, (t) => [
  sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, held_until INTEGER NOT NULL, going_until INTEGER)`,
]);
/** Each archive all of whose files are known, at any depth: the documents they are. */
export const ARCHIVE = table("archive", { key: ["document"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, files TEXT NOT NULL)`,
]);
/** Each copy of a document in which something is covered: the places it was made of, and the reading they were places
 *  in, by their digest (`of`, by which it is found again); its file; whether it was made for a member's document
 *  (`cleaned`), and it stands only while the document is one still, the other of the same places being kept beside it,
 *  since a case may state it; what is covered and what it leaves out besides; which places still tell how wide the
 *  words were (`followed`); and, for whoever asks whether another text tells the same, the letters and digits of what is
 *  covered (`letters`). */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const COVERED = table(
  "covered",
  {
    key: ["document", "of", "cleaned"],
    ...working,
    // The places whose words weren't known, by which a copy's text was once told apart from its file.
    then: [
      (t) => [sql`ALTER TABLE ${t} DROP COLUMN by_hand`],
      // The black in a PDF's copy was as wide as the words: another copy is made, and a case that stated this one lapses.
      (t) => [
        sql`DELETE FROM ${t} WHERE format = 'pdf'`,
        sql`ALTER TABLE ${t} ADD COLUMN followed TEXT NOT NULL DEFAULT '[]'`,
      ],
      // A workbook's copy kept what its formulas had given of a covered cell: so likewise.
      (t) => [sql`DELETE FROM ${t} WHERE format IN ('xlsx', 'ods')`],
      // A line of a PDF's copy that had lost an address was still spaced by it, and nobody was told: so likewise.
      (t) => [sql`DELETE FROM ${t} WHERE format = 'pdf'`],
      // Where something covered can still be read: `NULL` in a copy made before, of which it isn't known.
      (t) => [sql`ALTER TABLE ${t} ADD COLUMN still_shown TEXT`],
    ],
  },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, of TEXT NOT NULL, digest TEXT NOT NULL, bytes INTEGER NOT NULL, format TEXT NOT NULL, cleaned INTEGER NOT NULL, covered TEXT NOT NULL, left_out TEXT NOT NULL, unsought TEXT NOT NULL, unread TEXT NOT NULL, letters TEXT NOT NULL, by_hand TEXT NOT NULL, PRIMARY KEY (document, of, cleaned))`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ],
);
/** The text of each covered copy, as it was read from the copy's file when that was made (`CopyText`), by the file's
 *  digest: one file has one text for good, whatever it was made by, and whatever reads files later. Kept in parts, since
 *  a row holds no more than 2 MB. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const COVERED_TEXT = table("covered_text", { key: ["document", "digest", "part"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, digest TEXT NOT NULL, part INTEGER NOT NULL, says TEXT NOT NULL, PRIMARY KEY (document, digest, part))`,
]);
/** What a copy's file holds and no page of it shows, as it was read from that file (`Unseen` of the contract), by the
 *  file's digest: kept once it was asked for, since a long file takes long to go through. `way` is how it was read: one
 *  kept of an older way is read anew. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const UNSEEN = table("unseen", { key: ["document", "digest"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, digest TEXT NOT NULL, way TEXT NOT NULL, says TEXT NOT NULL, PRIMARY KEY (document, digest))`,
]);
/** The copy in which a photo goes on a public docket, where that is another than a case carries: of one that a member
 *  called public, with the areas marked as somebody's home details covered. `of` has those areas; `why` says why none
 *  could be made. */
export const DOCKET_COPY = table("docket_copy", { key: ["document"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, of TEXT NOT NULL, digest TEXT, bytes INTEGER, format TEXT, width INTEGER, height INTEGER, covered INTEGER, pixels TEXT, why TEXT)`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
]);
/** The secret that seals the fingerprint of each original a copy was ever stated of. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const SEAL = table("seal", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, secret TEXT NOT NULL)`,
]);
/** How far the consumer has come in the feed of what came into use. */
export const REACHED = table("reached", { key: ["name"], ofNone: true, ...working }, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  MARK,
  MARK_WITHDRAWN,
  SOLD_TEXT_WORD,
  COPY,
  COPY_FILE,
  ARCHIVE,
  COVERED,
  COVERED_TEXT,
  DOCKET_COPY,
  UNSEEN,
  SEAL,
  REACHED,
]);
