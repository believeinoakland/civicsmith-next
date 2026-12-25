// Content's tables, in the corpus. Every row about a document, or about an observation, names it in `document`, so that
// a purge of it takes them all. What was marked, typed, attested, told and covered is exported; what waits to be made,
// the record of the copies, whose files never leave, and the places the feeds have reached never are. No table says who
// had a piece made, when, or what cites it.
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
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Each piece: the document it is one of and its address; the bytes; its place, as JSON and in its canonical form, and
 *  `place_order`, by which the pieces of a document stand in its order; what its text rests on (`rests`: `reading`,
 *  `picture`, `rows`, `typed`, `own` or `bytes`) and its chain in canonical form, `NULL` where it has none; what is
 *  worked out of the two once, since neither changes (`how`, and `cap` as a search asks for it); what kind of part it is,
 *  whether the file hides any of it and whether a machine read any; by whose means it was made; the bound left
 *  unchecked; and its words: how many characters, their digest, `NULL` where it has none, and themselves with what each
 *  stretch is, both `NULL` where there are more than are kept, but that a register's rows are then kept as far as that;
 *  the reading they were taken from (`reading`), `NULL` where they are of none; and whether they are of a part wider
 *  than the place (`wider`), and whether more stood there than was read, or may have, when it was made (`in_part`). */
// canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
// canon:fycvfs — A project's interest in material is a property of the project
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const PIECE = table("piece", { key: ["document", "address"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, capture TEXT NOT NULL, place TEXT NOT NULL, place_kind TEXT NOT NULL, canon TEXT NOT NULL, place_order TEXT NOT NULL, rests TEXT NOT NULL, chain TEXT, how TEXT, cap TEXT NOT NULL, part TEXT, hidden INTEGER NOT NULL, machine INTEGER NOT NULL, made_by TEXT NOT NULL, unchecked TEXT, characters INTEGER NOT NULL, digest TEXT, words TEXT, stretches TEXT, reading TEXT, wider INTEGER NOT NULL, in_part INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_place ON ${t} (document, place_order, address)`,
  sql`CREATE INDEX ${t}_by_rests ON ${t} (document, rests)`,
]);

/** Each piece whose document has been read otherwise since: when that last happened, and its place in the feed. */
// canon:ycxmf0 — Stale
export const STALE = table("stale", { key: ["document", "address"], mode: "mutable" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, at TEXT NOT NULL, position INTEGER NOT NULL UNIQUE, PRIMARY KEY (document, address))`,
]);

/** Each typing: the piece it is, who typed it and when. Its words are the piece's. */
// canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
export const TYPING = table("typing", { key: ["document", "address"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** Each attestation: the piece it was made of, with that one's place, what its text rests on and its chain. */
// canon:hg809e — Attestation
export const ATTESTATION = table("attestation", { key: ["id"] }, (t) => [
  sql`CREATE TABLE ${t} (id TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, place TEXT NOT NULL, canon TEXT NOT NULL, rests TEXT NOT NULL, chain TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL, compared TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** Each attestation whose document was read otherwise since. */
// canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
export const ATTESTATION_STALE = table("attestation_stale", { key: ["id"] }, (t) => [
  sql`CREATE TABLE ${t} (id TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** Each attestation its author withdrew. */
export const ATTESTATION_WITHDRAWN = table("attestation_withdrawn", { key: ["id"] }, (t) => [
  sql`CREATE TABLE ${t} (id TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
]);

/** What a member stated with an observation, beside its words, which are those of the piece that is its whole. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export const OBSERVED = table("observed", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, author TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL, observed_at TEXT NOT NULL, seen_where TEXT, basis TEXT NOT NULL, relays TEXT, draft TEXT, capture TEXT NOT NULL, address TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_author ON ${t} (author, ms)`,
]);
/** Each observation its author withdrew. */
export const OBSERVED_WITHDRAWN = table("observed_withdrawn", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
]);
/** Each observation that was opened to the team, by whom and why, in all their words: the record keeps a line of them. */
export const OBSERVED_OPENED = table("observed_opened", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
]);
/** Each expunging of an observation that a litigation hold covered, or of which none could tell. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const EXPUNGED = table(
  "expunged",
  { key: ["observation"], ofNone: true, exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (observation TEXT NOT NULL, position INTEGER NOT NULL UNIQUE, ground TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
);

/** Each mark on a photo, with its areas. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export const MARK = table("mark", { key: ["mark"] }, (t) => [
  sql`CREATE TABLE ${t} (mark TEXT NOT NULL, document TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL, areas TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** Each mark that was withdrawn, and by whom. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
export const MARK_WITHDRAWN = table("mark_withdrawn", { key: ["mark"] }, (t) => [
  sql`CREATE TABLE ${t} (mark TEXT NOT NULL, document TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL, reason TEXT NOT NULL)`,
]);

const working = { mode: "mutable", exportClass: "never" } as const;

/** Each document that came into use, for the copies: its bytes; what its file is (`photo`, `archive` or `file`, `NULL`
 *  until that was looked at); and the copy last made, or why none could be. `of` says what it was made from: the marks
 *  that stood, or `clean` for a member's document; it is the copy that stands only where that is so still. `due` is when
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
/** Each file put among the derived ones, written before the file is: until when an act may be about to name it, and
 *  while one that nothing names is being removed, until when that run has it. */
export const COPY_FILE = table("copy_file", { key: ["digest"], ofNone: true, ...working }, (t) => [
  sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, held_until INTEGER NOT NULL, going_until INTEGER)`,
]);
/** Each archive all of whose files are known, at any depth: the documents they are. */
export const ARCHIVE = table("archive", { key: ["document"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, files TEXT NOT NULL)`,
]);
/** Each copy of a document in which something is covered: the places it was made of, as JSON (`of`, and `cover` by which
 *  they are found again); its file; what is covered and what it leaves out besides; and, for its text and for whoever asks
 *  whether another text tells the same, the letters and digits of what is covered (`letters`) and the places covered whose
 *  words are not known (`by_hand`). */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
export const COVERED = table("covered", { key: ["document", "of"], ...working }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, of TEXT NOT NULL, digest TEXT NOT NULL, bytes INTEGER NOT NULL, format TEXT NOT NULL, covered TEXT NOT NULL, left_out TEXT NOT NULL, unsought TEXT NOT NULL, unread TEXT NOT NULL, letters TEXT NOT NULL, by_hand TEXT NOT NULL, PRIMARY KEY (document, of))`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
]);
/** The secret that seals the fingerprint of each original a copy was ever stated of. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const SEAL = table("seal", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, secret TEXT NOT NULL)`,
]);
/** Places reached: in the feed of what came into use, and the last position each feed of content's gave. */
export const REACHED = table("reached", { key: ["name"], ofNone: true, ...working }, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PIECE,
  STALE,
  TYPING,
  ATTESTATION,
  ATTESTATION_STALE,
  ATTESTATION_WITHDRAWN,
  OBSERVED,
  OBSERVED_WITHDRAWN,
  OBSERVED_OPENED,
  EXPUNGED,
  MARK,
  MARK_WITHDRAWN,
  COPY,
  COPY_FILE,
  ARCHIVE,
  COVERED,
  SEAL,
  REACHED,
]);
