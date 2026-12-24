// The published record's tables, the declaration the composition root binds, and the name its writes are produced under.
// Every table that says something no signed text says alone is append-only and exported; the four the signed texts and
// the editions give again are kept for looking up, and travel as that rule.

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

// canon:dcw5xt — An id carries no count and is never issued again
export const CASE_KIND: IdKind<"CASE"> = must(declareIdKind("CASE", "opaque", null, false), "the kind of a case's id");

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-publication"), "the package's name");

/** The version every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The actor of a write no key signed: the package itself, which no member's handle can spell. */
export const SYSTEM: Actor = must(parseActor(PACKAGE_NAME), "the package as an actor");

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

/** A table of what was published: only added to, cleared by no purge, and exported. Rows leave one alone, `TEXTS`, and
 *  only for an edition deleted for cause. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
const published = (
  name: string,
  key: readonly string[],
  statements: Migration["statements"],
  later: readonly Migration[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key,
      purge: "exempt",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [...created(statements), ...later],
    }),
    `the table ${name}`,
  );

/** A table that can be made again from others of this package. */
const derived = (name: string, derivedFrom: readonly string[], statements: Migration["statements"]) =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "exempt",
      exportClass: "exported",
      derivedFrom,
      bundleColumn: null,
      migrations: created(statements),
    }),
    `the table ${name}`,
  );

/** Every text this package holds itself, by the digest of its UTF-8: signed texts, signatures, complete editions and
 *  manifests. A row holds less than the platform's limit on a value, so a text is held in pieces, each with the byte it
 *  starts at and its own digest. */
export const TEXTS = published("texts", ["sha256", "piece"], (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT NOT NULL, piece INTEGER NOT NULL, starts INTEGER NOT NULL, bytes INTEGER NOT NULL, piece_sha256 TEXT NOT NULL, text TEXT NOT NULL)`,
]);

/** One row for each published edition. Its signer is named by the key alone. */
// canon:982f2g — Edition
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const EDITIONS = published("editions", ["case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, project TEXT NOT NULL, document TEXT NOT NULL, signature TEXT NOT NULL, signing_key TEXT NOT NULL, signed_at TEXT NOT NULL, published_at TEXT NOT NULL, delivered TEXT NOT NULL, display_name TEXT, manifest TEXT NOT NULL, manifest_bytes INTEGER NOT NULL, complete_edition TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  sql`CREATE INDEX ${t}_by_manifest ON ${t} (manifest)`,
]);

/** The signature of each finding of an edition's chain and of each document and observation, in the document's order. The
 *  row of a document is also what ties the fingerprint an edition stated of it to its id, and it stays when the edition is
 *  deleted, so that an order goes on naming the document (`documents.ts`). */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const SIGNATURES = published(
  "signatures",
  ["case_id", "edition", "place"],
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, place INTEGER NOT NULL, of_kind TEXT NOT NULL, named TEXT NOT NULL, id TEXT NOT NULL, sha256 TEXT NOT NULL, signature TEXT NOT NULL)`,
  ],
  [
    {
      step: 2,
      statements: (t) => [sql`CREATE INDEX ${t}_by_id ON ${t} (id)`, sql`CREATE INDEX ${t}_by_named ON ${t} (named)`],
    },
  ],
);

/** Each finding of a case at one edition, with its role and strength as that case froze them. */
// canon:5ph26k — A case has no strength of its own
export const FINDINGS = published("findings", ["case_id", "edition", "inquiry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, inquiry TEXT NOT NULL, finding_key TEXT NOT NULL, role TEXT NOT NULL, finding_edition INTEGER NOT NULL, sha256 TEXT NOT NULL, strength TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_inquiry ON ${t} (inquiry, sha256)`,
]);

/** Every file of an edition's case file, by its path: held here as a text, or among the published files. */
export const FILES = published("files", ["case_id", "edition", "path"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, path TEXT NOT NULL, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL, part INTEGER NOT NULL, held TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256)`,
]);

/** Each public docket entry. `target` is the entry it grants, ends or takes back by, or whose copy it deletes, or the
 *  newer edition it is of; `captured_sha256` is the file it carries of what it brings, or the fingerprint it states where
 *  it carries none, and `captured_bytes` is then `null`. `captured_named` is that fingerprint always, and
 *  `captured_document` the id of the document it is of. Both are `null` where the entry states no copy, and for one placed
 *  before they were kept: it stated the file's own digest, and its bytes alone tell its document. */
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
export const ENTRIES = published(
  "entries",
  ["case_id", "entry"],
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, text_sha256 TEXT NOT NULL, text_bytes INTEGER NOT NULL, signature TEXT NOT NULL, signing_key TEXT NOT NULL, date TEXT NOT NULL, kind TEXT NOT NULL, target INTEGER, published_at TEXT NOT NULL, delivered TEXT NOT NULL, captured_sha256 TEXT, captured_bytes INTEGER)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (text_sha256)`,
    sql`CREATE INDEX ${t}_by_captured ON ${t} (captured_sha256)`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (case_id, target, kind)`,
  ],
  [
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN captured_named TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN captured_document TEXT`,
        sql`CREATE INDEX ${t}_by_named ON ${t} (captured_named)`,
        sql`CREATE INDEX ${t}_by_document ON ${t} (captured_document)`,
      ],
    },
  ],
);

/** What an entry put on an edition: a withdrawal; a deletion; or an order, whose parts are named by their places among its
 *  own. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const STAMPS = published("stamps", ["case_id", "edition", "by_case", "by_entry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, stamp TEXT NOT NULL, places TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (by_case, by_entry)`,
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
 *  once. Only a court order's entry that goes without its copy may still state a document an order names, and it stays
 *  shown, as `OrderedPart` says. `reached` says which
 *  columns speak: an `edition` whole; its `text`; a `field` of it, at a path; a `file` by digest, of an edition or of
 *  any, an edition being named where the part withholds nothing else of it; an `entry`; or `words`, by the digest `wordsDigest` gives them. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const REACH = published("reach", ["order_case", "order_entry", "seq"], (t) => [
  sql`CREATE TABLE ${t} (order_case TEXT NOT NULL, order_entry INTEGER NOT NULL, seq INTEGER NOT NULL, place INTEGER NOT NULL, reached TEXT NOT NULL, case_id TEXT, edition INTEGER, entry INTEGER, at TEXT, sha256 TEXT, names_finding INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_edition ON ${t} (case_id, edition)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256, reached)`,
  sql`CREATE INDEX ${t}_by_naming ON ${t} (names_finding)`,
]);

/** Each file, by its digest, that an owner gave as the cause of a deletion for unlawful material, by the entry that
 *  deleted. No text says it. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const UNLAWFUL = published("unlawful", ["case_id", "entry", "cause"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, cause TEXT NOT NULL)`,
]);

/** That an owner lets such a file, and the document it is of, in again. */
export const LET_IN = published("let_in", ["case_id", "entry", "cause"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, cause TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** The links added after publication. */
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
export const LINKS = published(
  "links",
  ["case_id", "edition", "finding", "link_as", "to_case", "to_edition", "to_finding"],
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, finding TEXT NOT NULL, link_as TEXT NOT NULL, to_case TEXT NOT NULL, to_edition INTEGER NOT NULL, to_finding TEXT NOT NULL, linked_at TEXT NOT NULL)`,
  ],
);

/** Every key that signed an edition or an entry, once. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const KEYS = published("signing_keys", ["signing_key"], (t) => [
  sql`CREATE TABLE ${t} (signing_key TEXT NOT NULL)`,
]);

/** What happened, in the order committed. */
export const MOVES = published("moves", ["seq"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, case_id TEXT NOT NULL, project TEXT NOT NULL, at TEXT NOT NULL, happened TEXT NOT NULL)`,
]);

/** Each archive of a case file whose bytes are held. */
export const ARCHIVES = published("archives", ["case_id", "edition", "part"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, part INTEGER NOT NULL, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256)`,
]);

/** That an edition's archives are all written, or stopped at a lost file. An edition with no row here is still owed. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const ARCHIVED = published("archived", ["case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, lost TEXT, at TEXT NOT NULL)`,
]);

/** That everything an edition deleted for cause held is destroyed. A deleted one with no row here is still owed it. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const DESTROYED = published("destroyed", ["case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, at TEXT NOT NULL)`,
]);

/** That the copy an entry carried, deleted for cause by the entry named here, is destroyed. A deletion of one with no row
 *  here is still owed it. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const COPIES_DESTROYED = published("copies_destroyed", ["case_id", "entry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, at TEXT NOT NULL)`,
]);

/** That a deleted edition was destroyed while a litigation hold stood, or could not be asked: which, `in_place` or
 *  `unknown`; the ground; the key that signed the deletion; and when the first of it went so. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const REMOVED_UNDER_HOLD = published("removed_under_hold", ["case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, project TEXT NOT NULL, ground TEXT NOT NULL, signing_key TEXT NOT NULL, hold TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** What each edition's text names, by id or by a capture's digest, and as what; `fingerprint` marks a document that
 *  does not travel at all, only its fingerprint, the passages relied on or a register's rows. */
export const NAMINGS = derived("namings", ["editions", "texts"], (t) => [
  sql`CREATE TABLE ${t} (name TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, named_as TEXT NOT NULL, fingerprint INTEGER NOT NULL)`,
  sql`CREATE UNIQUE INDEX ${t}_by_name ON ${t} (name, case_id, edition)`,
]);

/** The documents each finding of an edition rests on, through its whole chain. */
export const RESTS = derived("rests", ["editions", "texts"], (t) => [
  sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, inquiry TEXT NOT NULL)`,
  sql`CREATE UNIQUE INDEX ${t}_by_capture ON ${t} (capture, document, case_id, edition, inquiry)`,
]);

/** The words somebody wrote that are the whole of a field, of an edition or of an entry, by `wordsDigest`. */
export const WORDS = derived("words", ["editions", "entries", "texts"], (t) => [
  sql`CREATE TABLE ${t} (word TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER, entry INTEGER)`,
  sql`CREATE INDEX ${t}_by_word ON ${t} (word)`,
]);

/** How far the archives of an edition still owed have come: when its next run is due, when it was last worked on, its
 *  failures in a row, and the step it stands at. Without a row the work begins again. */
export const ARCHIVING = derived("archiving", ["editions", "archived"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, due TEXT NOT NULL, worked_at TEXT NOT NULL, failures INTEGER NOT NULL, step TEXT, PRIMARY KEY (case_id, edition))`,
]);

/** How far a deleted edition still owed has come: when its next run is due, its failures in a row, and the last of its
 *  files destroyed. Without a row the work begins again. */
export const DESTROYING = derived("destroying", ["stamps", "destroyed"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, due TEXT NOT NULL, failures INTEGER NOT NULL, after TEXT NOT NULL, PRIMARY KEY (case_id, edition))`,
]);

/** When a copy still to be destroyed, by the entry that deleted it, is tried next, and its failures in a row. Without a row
 *  it is tried at once. */
export const DESTROYING_COPIES = derived("destroying_copies", ["entries", "copies_destroyed"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, entry INTEGER NOT NULL, due TEXT NOT NULL, failures INTEGER NOT NULL, PRIMARY KEY (case_id, entry))`,
]);

/** Each removal of a published file that may still take it: the digest, and until when it may, or `null` while this
 *  instance waits for the store's answer. The row goes as the removal ends. */
// canon:2fvj3r — Expunging
export const DROPPING = must(
  declareTable({
    name: "dropping",
    mode: "mutable",
    key: [],
    purge: "exempt",
    exportClass: "never",
    bundleColumn: null,
    migrations: created((t) => [sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, sha256 TEXT NOT NULL, until TEXT)`]),
  }),
  "the table dropping",
);

// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
export const PUBLICATION_PACKAGE: PackageDeclaration<PublishedScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "published",
  tables: Object.freeze([
    TEXTS,
    EDITIONS,
    SIGNATURES,
    FINDINGS,
    FILES,
    ENTRIES,
    STAMPS,
    HOLDS,
    ENDS,
    REACH,
    UNLAWFUL,
    LET_IN,
    LINKS,
    KEYS,
    MOVES,
    ARCHIVES,
    ARCHIVED,
    DESTROYED,
    COPIES_DESTROYED,
    REMOVED_UNDER_HOLD,
    NAMINGS,
    RESTS,
    WORDS,
    ARCHIVING,
    DESTROYING,
    DESTROYING_COPIES,
    DROPPING,
  ]),
  idKinds: Object.freeze([CASE_KIND]),
  dependsOn: Object.freeze([CREDENTIALS_PACKAGE.name]),
}) as PackageDeclaration<PublishedScope>;
