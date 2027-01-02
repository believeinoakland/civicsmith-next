// Content's tables, in the corpus. Every row about a document, or about an observation, names it in `document`, so that
// a purge of it takes them all. What was marked, typed, attested and told is exported, and that an observation was
// expunged for administrators alone; the places the feeds have reached never are. No table says which member had a piece
// made, when, or what cites it; which runs proposed one is kept only until a member uses it.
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
 *  than the place (`wider`), and whether more stood there than was read, or may have, when it was made (`in_part`); and
 *  the pages its text is of, each with the digest of its words then, as JSON (`pages`), `NULL` where it is of none. */
// canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
// canon:fycvfs — A project's interest in material is a property of the project
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const PIECE = table("piece", { key: ["document", "address"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, capture TEXT NOT NULL, place TEXT NOT NULL, place_kind TEXT NOT NULL, canon TEXT NOT NULL, place_order TEXT NOT NULL, rests TEXT NOT NULL, chain TEXT, how TEXT, cap TEXT NOT NULL, part TEXT, hidden INTEGER NOT NULL, machine INTEGER NOT NULL, made_by TEXT NOT NULL, unchecked TEXT, characters INTEGER NOT NULL, digest TEXT, words TEXT, stretches TEXT, reading TEXT, wider INTEGER NOT NULL, in_part INTEGER NOT NULL, pages TEXT)`,
  sql`CREATE INDEX ${t}_by_place ON ${t} (document, place_order, address)`,
  sql`CREATE INDEX ${t}_by_rests ON ${t} (document, rests)`,
]);

/** Each piece whose document has been read otherwise since: when that last happened, and its place in the feed. */
// canon:ycxmf0 — Stale
export const STALE = table("stale", { key: ["document", "address"], mode: "mutable" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, at TEXT NOT NULL, position INTEGER NOT NULL UNIQUE, PRIMARY KEY (document, address))`,
]);

/** Each piece that the assistant made and no member has used since, once for each run that proposed it: by the run's id,
 *  or its caller's name where it has none, and when it first did. Its rows go as a member marks, cites or attests it. One
 *  without a row is told to whoever sees its document, so its rows travel with it: a copy without them would tell it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const PROPOSED = table("proposed", { key: ["document", "address", "run"], mode: "mutable" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, run TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (document, address, run))`,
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
/** Each observation its author withdrew, with its place in the feed of what became of observations. */
export const OBSERVED_WITHDRAWN = table("observed_withdrawn", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, position INTEGER NOT NULL UNIQUE)`,
]);
/** Each observation that was opened to the team, by whom and why, in all their words: the record keeps a line of them. */
export const OBSERVED_OPENED = table("observed_opened", { key: ["document"] }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
]);
/** Each expunging of an observation, with its place in the feed: the ground, as JSON; whose act it was; and whether a
 *  litigation hold covered it (`in_place`), or none could tell (`unknown`), `NULL` where none stood. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const EXPUNGED = table(
  "expunged",
  { key: ["observation"], ofNone: true, exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (observation TEXT NOT NULL, position INTEGER NOT NULL UNIQUE, ground TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, hold TEXT)`,
  ],
);

/** The last position each feed gave. */
export const REACHED = table("reached", { key: ["name"], ofNone: true, mode: "mutable", exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PIECE,
  STALE,
  PROPOSED,
  TYPING,
  ATTESTATION,
  ATTESTATION_STALE,
  ATTESTATION_WITHDRAWN,
  OBSERVED,
  OBSERVED_WITHDRAWN,
  OBSERVED_OPENED,
  EXPUNGED,
  REACHED,
]);
