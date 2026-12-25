// The docket's tables, the declaration the composition root binds, and the name its writes are produced under. Every
// table is append-only and exported but the words of the entries, which their texts give again.
import { CREDENTIALS_PACKAGE } from "@civicsmith/kernel-credentials";
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  declareTable,
  type Migration,
  type PackageDeclaration,
  type PublishedScope,
  parseActor,
  parsePackageName,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** The kind of a case's id, for reading one: `slice/publication` declares it to the store and draws it. */
export const CASE_KIND: IdKind<"CASE"> = must(declareIdKind("CASE", "opaque", null, false), "the kind of a case's id");

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-public-docket"), "the package's name");

/** The version every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The actor of a write no key signed: the package itself, which no member's handle can spell. */
export const SYSTEM: Actor = must(parseActor(PACKAGE_NAME), "the package as an actor");

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

/** A table of what was published, or is kept beside it: only added to, cleared by no purge, and exported. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
const published = (name: string, key: readonly string[], statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key,
      purge: "exempt",
      exportClass: "exported",
      bundleColumn: null,
      migrations: created(statements),
    }),
    `the table ${name}`,
  );

/** Every text this package holds, by the digest of its UTF-8: signed entries and their signatures. A row holds less than
 *  the platform's limit on a value, so a text is held in pieces, each with the byte it starts at and its own digest. */
export const TEXTS = published("texts", ["sha256", "piece"], (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT NOT NULL, piece INTEGER NOT NULL, starts INTEGER NOT NULL, bytes INTEGER NOT NULL, piece_sha256 TEXT NOT NULL, text TEXT NOT NULL)`,
]);

/** Each public docket entry. `target` is the entry it grants, ends or takes back by, or whose copy it deletes, or the
 *  newer edition it is of; `ground` is a deletion's. `captured_document` is the document it brings, which no text says;
 *  `captured_named` is the fingerprint it states of that, and `captured_sha256` the file it carries of it, another where
 *  that is a copy made of it, or the fingerprint again where it carries none, and `captured_bytes` is then `null`. */
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
export const ENTRIES = published("entries", ["case_id", "entry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, text_sha256 TEXT NOT NULL, text_bytes INTEGER NOT NULL, signature TEXT NOT NULL, signing_key TEXT NOT NULL, date TEXT NOT NULL, kind TEXT NOT NULL, target INTEGER, ground TEXT, published_at TEXT NOT NULL, delivered TEXT NOT NULL, captured_document TEXT, captured_named TEXT, captured_sha256 TEXT, captured_bytes INTEGER)`,
  sql`CREATE INDEX ${t}_by_text ON ${t} (text_sha256)`,
  sql`CREATE INDEX ${t}_by_captured ON ${t} (captured_sha256)`,
  sql`CREATE INDEX ${t}_by_named ON ${t} (captured_named)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (captured_document)`,
  sql`CREATE INDEX ${t}_by_target ON ${t} (case_id, target, kind)`,
  sql`CREATE INDEX ${t}_by_ground ON ${t} (ground)`,
]);

/** What an entry put on an edition: a withdrawal; a deletion; that of a document, once for each `material` by which it
 *  went from there, `''` for any other stamp; or an order, whose parts are named by their places among its own. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const STAMPS = published("stamps", ["case_id", "edition", "by_case", "by_entry", "material"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, stamp TEXT NOT NULL, material TEXT NOT NULL, places TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (by_case, by_entry)`,
  sql`CREATE INDEX ${t}_by_stamp ON ${t} (stamp)`,
]);

/** Each part an order withholds, by its place among the order's parts; it stands until `ENDS` has a row for it. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const HOLDS = published("holds", ["order_case", "order_entry", "place"], (t) => [
  sql`CREATE TABLE ${t} (order_case TEXT NOT NULL, order_entry INTEGER NOT NULL, place INTEGER NOT NULL, effect TEXT NOT NULL, part TEXT NOT NULL)`,
]);

/** The later entry of the order's own docket that ended a part's hold. */
export const ENDS = published("ends", ["order_case", "order_entry", "place"], (t) => [
  sql`CREATE TABLE ${t} (order_case TEXT NOT NULL, order_entry INTEGER NOT NULL, place INTEGER NOT NULL, by_entry INTEGER NOT NULL)`,
]);

/** What each part of an order reaches in the record as it stood when the order was placed. Nothing published later can
 *  hold what an order withholds, since publishing it is refused, by the document as by its bytes, so the reach is found
 *  once; only an archive that the record learns of afterwards adds to it, with what carries that (`withholdArchives`). Only a court order's entry that goes without its copy may still state a document an order names, and it stays
 *  shown, as `OrderedPart` says. `reached` says which columns speak: an `edition` whole; its `text`; a `field` of it, at a
 *  path; a `file` by digest, of an edition or of any, an edition being named where the part withholds nothing else of it;
 *  an `entry`; or `words`, by the digest `wordsDigest` gives them. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const REACH = published("reach", ["order_case", "order_entry", "seq"], (t) => [
  sql`CREATE TABLE ${t} (order_case TEXT NOT NULL, order_entry INTEGER NOT NULL, seq INTEGER NOT NULL, place INTEGER NOT NULL, reached TEXT NOT NULL, case_id TEXT, edition INTEGER, entry INTEGER, at TEXT, sha256 TEXT, names_finding INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_edition ON ${t} (case_id, edition)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (case_id, entry)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256, reached)`,
  sql`CREATE INDEX ${t}_by_naming ON ${t} (names_finding)`,
]);

/** That an owner lets in again what an entry deleted as unlawful to hold. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const LET_IN = published("let_in", ["case_id", "entry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, at TEXT NOT NULL)`,
]);

/** Of which bytes each document published is, and each archive that one was cut from, by the digest: one row with no
 *  archive (`''`), and one for each archive the record knew to hold those bytes. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
export const BYTES = published("bytes", ["document", "sha256", "archive"], (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, sha256 TEXT NOT NULL, archive TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256)`,
]);

/** Every key that signed an entry, once. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const KEYS = published("signing_keys", ["signing_key"], (t) => [
  sql`CREATE TABLE ${t} (signing_key TEXT NOT NULL)`,
]);

/** Each time a copy of the team was put back, counted from one: the count is what a row of `NUMBERS` is told by to be of
 *  before or after it, since a copy brings the rows of the one it was made of. */
export const PUT_BACK = published("put_back", ["n"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER NOT NULL, at TEXT NOT NULL)`,
]);

/** What is known of a case's numbers since the copy was last put back, `n` of `PUT_BACK` or 0: that they are `sure`, or
 *  that an owner found later ones, `later_lost`, with the last of each and the digest the next entry chains to. The last
 *  row of a case governs; one of an earlier `n` says nothing any more. */
// canon:krb8v7 — A published case is revised only as a new edition
export const NUMBERS = published("numbers", ["case_id", "said"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, said INTEGER NOT NULL, n INTEGER NOT NULL, numbers TEXT NOT NULL, edition INTEGER, entry INTEGER, entry_sha256 TEXT, at TEXT NOT NULL)`,
]);

/** The words somebody wrote that are the whole of a field of an entry, by `wordsDigest`. */
export const WORDS = must(
  declareTable({
    name: "words",
    mode: "mutable",
    key: [],
    purge: "exempt",
    exportClass: "exported",
    derivedFrom: ["entries", "texts"],
    bundleColumn: null,
    migrations: created((t) => [
      sql`CREATE TABLE ${t} (word TEXT NOT NULL, case_id TEXT NOT NULL, entry INTEGER NOT NULL)`,
      sql`CREATE UNIQUE INDEX ${t}_by_word ON ${t} (word, case_id, entry)`,
    ]),
  }),
  "the table words",
);

// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
export const PUBLIC_DOCKET_PACKAGE: PackageDeclaration<PublishedScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "published",
  tables: Object.freeze([TEXTS, ENTRIES, STAMPS, HOLDS, ENDS, REACH, LET_IN, BYTES, KEYS, PUT_BACK, NUMBERS, WORDS]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([CREDENTIALS_PACKAGE.name]),
}) as PackageDeclaration<PublishedScope>;
