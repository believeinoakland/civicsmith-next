// The published record's tables, the declaration the composition root binds, and the name its writes are produced under.
// Every table that says something no signed text says alone is exported, and only added to, but for how far the
// destruction of what was deleted has come; the four that the signed texts and the editions give again are kept for
// looking up, and travel as that rule.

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
import { PUBLIC_DOCKET_PACKAGE } from "@civicsmith/slice-public-docket";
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
 *  deleted, so that an order goes on naming the document (`documentsStated`). */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const SIGNATURES = published("signatures", ["case_id", "edition", "place"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, place INTEGER NOT NULL, of_kind TEXT NOT NULL, named TEXT NOT NULL, id TEXT NOT NULL, sha256 TEXT NOT NULL, signature TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_id ON ${t} (id)`,
  sql`CREATE INDEX ${t}_by_named ON ${t} (named)`,
]);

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

/** The links added after publication. */
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
export const LINKS = published(
  "links",
  ["case_id", "edition", "finding", "link_as", "to_case", "to_edition", "to_finding"],
  (t) => [
    sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, finding TEXT NOT NULL, link_as TEXT NOT NULL, to_case TEXT NOT NULL, to_edition INTEGER NOT NULL, to_finding TEXT NOT NULL, linked_at TEXT NOT NULL)`,
  ],
);

/** Every key that signed an edition, once. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const KEYS = published("signing_keys", ["signing_key"], (t) => [
  sql`CREATE TABLE ${t} (signing_key TEXT NOT NULL)`,
]);

/** What an owner said of a finding's numbers: when; since which putting back of a copy, `''` where none was; and the
 *  versions published that this copy lacks, each by its number and digest, as JSON. Of what was said since one putting
 *  back the last governs; what was said since an earlier one still tells which number a version has. */
// canon:6cn64k — A finding serves many cases, and a project may span several
export const FINDING_NUMBERS = published("finding_numbers", ["finding", "said"], (t) => [
  sql`CREATE TABLE ${t} (finding TEXT NOT NULL, said INTEGER NOT NULL, put_back TEXT NOT NULL, versions TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** What happened, in the order committed. */
export const MOVES = published("moves", ["seq"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, case_id TEXT NOT NULL, project TEXT NOT NULL, at TEXT NOT NULL, happened TEXT NOT NULL)`,
]);

/** Each archive of a case file that was written: of a part, one of which `TAKEN` has no row, and any that did. */
export const ARCHIVES = published("archives", ["case_id", "edition", "part", "sha256"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, part INTEGER NOT NULL, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256)`,
]);

/** That an edition's archives are all written, or stopped at a lost file, since so many entries had each `taken` a
 *  document from it. An edition with no row here for as many as have now is still owed. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const ARCHIVED = published("archived", ["case_id", "edition", "taken"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, taken INTEGER NOT NULL, lost TEXT, at TEXT NOT NULL)`,
]);

/** Each file that the deletion of a document took from an edition that stays, and each archive that held one, by its
 *  digest; what the document went by there, `material`; and the entry of the same docket that did it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const TAKEN = published("taken", ["case_id", "edition", "material", "sha256"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, material TEXT NOT NULL, sha256 TEXT NOT NULL, by_entry INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256, case_id, edition)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (case_id, by_entry)`,
]);

/** What an entry deleted for cause, one row for each such entry (`by_case`, `by_entry`): an edition whole; the copy
 *  that another entry of the same docket carried, by that entry and its `file`; or, where the row names neither, one
 *  document, of which `TAKEN` says what went and from where; the ground, with its order; the key that signed the
 *  deletion; and how far its destruction has come. It is `owed`, tried at `due` and again after so many `failures`;
 *  `under_way`, its files destroyed as far as `after`; or `destroyed`, at the instant given. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const DELETIONS = must(
  declareTable({
    name: "deletions",
    mode: "mutable",
    key: [],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: created((t) => [
      sql`CREATE TABLE ${t} (by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, case_id TEXT NOT NULL, edition INTEGER, entry INTEGER, file TEXT, ground TEXT NOT NULL, order_case TEXT, order_entry INTEGER, signing_key TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, due TEXT NOT NULL, failures INTEGER NOT NULL, after TEXT NOT NULL, destroyed_at TEXT, PRIMARY KEY (by_case, by_entry))`,
      sql`CREATE UNIQUE INDEX ${t}_by_edition ON ${t} (case_id, edition) WHERE edition IS NOT NULL`,
      sql`CREATE INDEX ${t}_by_state ON ${t} (state, due)`,
    ]),
  }),
  "the table deletions",
);

/** That what an entry deleted was destroyed while a litigation hold stood, or could not be asked: which, `in_place` or
 *  `unknown`; and when the first of it went so. Of a document there is a row for each edition it went from and what it
 *  went by there; of anything else one, with 0 and `''` in their place. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const REMOVED_UNDER_HOLD = published(
  "removed_under_hold",
  ["by_case", "by_entry", "from_edition", "material"],
  (t) => [
    sql`CREATE TABLE ${t} (by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, from_edition INTEGER NOT NULL, material TEXT NOT NULL, hold TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
);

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

/** The words somebody wrote that are the whole of a field of an edition, by `wordsDigest`. */
export const WORDS = derived("words", ["editions", "texts"], (t) => [
  sql`CREATE TABLE ${t} (word TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL)`,
  sql`CREATE UNIQUE INDEX ${t}_by_word ON ${t} (word, case_id, edition)`,
]);

/** How far the archives of an edition still owed have come: when its next run is due, when it was last worked on, its
 *  failures in a row, and the step it stands at. Without a row the work begins again. */
export const ARCHIVING = derived("archiving", ["editions", "archived"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, due TEXT NOT NULL, worked_at TEXT NOT NULL, failures INTEGER NOT NULL, step TEXT, PRIMARY KEY (case_id, edition))`,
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
    LINKS,
    KEYS,
    FINDING_NUMBERS,
    MOVES,
    ARCHIVES,
    ARCHIVED,
    TAKEN,
    DELETIONS,
    REMOVED_UNDER_HOLD,
    NAMINGS,
    RESTS,
    WORDS,
    ARCHIVING,
    DROPPING,
  ]),
  idKinds: Object.freeze([CASE_KIND]),
  dependsOn: Object.freeze([CREDENTIALS_PACKAGE.name, PUBLIC_DOCKET_PACKAGE.name]),
}) as PackageDeclaration<PublishedScope>;
