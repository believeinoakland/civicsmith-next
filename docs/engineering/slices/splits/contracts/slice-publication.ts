// What `slice/publication` is still to get: a document deleted alone from an edition that stays, an edition deleted for an
// order alone, and what whoever would build on an edition is told of it. Everything else of this paper is in
// `packages/slice/publication/contract.ts`. Each item below that the contract has already is given as it is to be then,
// whole; the rest is new. With them:
//
// - the head's paragraph on what goes becomes:
//
//   **What goes.** Every row is only added to, and what is published is changed by a signed entry alone. Two kinds of
//   entry take something from it, for cause (`DeletionGround`). One deletes an edition whole: from its commit no read
//   gives anything the edition said, and what stays is its number, its fingerprint, its stamps, its signing key among
//   the team's, that each file it had was published in it, and which documents it stated. The other deletes one document
//   from an edition that stays: every file of it goes, by whichever fingerprint the edition states it; the edition's
//   text, its conclusions, its manifest and the fingerprint stay, and the edition can never again be checked whole. What
//   went is then destroyed, save what another edition or entry still carries, where it stays readable until it is
//   deleted there too.
//
// - `startPublication` says of `deleted-editions` besides:
//
//   Of a document deleted from an edition that stays it removes likewise each file of that document, an
//   archive that held it and came with another among them, and each archive that held one, which `case-files` then
//   writes again without it.

// ---- where a document stands ----

/** One place in public that states a document: the edition, or the docket entry; the fingerprint it states of it;
 *  and the file of it carried there now, its original or the copy in its place, or `null` where none is, or it was
 *  deleted there. */
export type Stands = { readonly material: Sha256Hex; readonly file: Sha256Hex | null } & (
  | { readonly at: EditionRef }
  | { readonly docket: EntryRef }
);

/** Takes the handle, the id of a document or observation, a position and a limit, and returns a page of every
 *  edition and every docket entry that states it, under whichever fingerprint and whatever an order withholds, the
 *  editions first and each oldest first. An edition deleted states nothing any more. One whose document was deleted
 *  from it still states it, with no file. Internal: of which document an entry's fingerprint is, no reader is told. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const whereStands: (
  publication: Publication,
  document: Id<string>,
  after: PublishedPosition | null,
  limit: number,
) => PublishedPage<Stands>;

// ---- reading an edition ----

/** A stamp that takes something from an edition and leaves the rest. */
export type RemovingStamp = Extract<Stamp, { readonly is: "ordered" | "document_deleted" }>;

/** What was taken from an edition that stands, for whoever would build on it: each stamp by which something is
 *  withheld from it now or was deleted from it, which says what was done and why, oldest first; that its conclusions
 *  weren't changed by it, though what the edition still carries may support them no longer; and the edition to rely
 *  on instead: the newest after it that is neither withdrawn nor deleted and from which nothing is taken so, or
 *  `null` where there is none. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export type RemovedFrom = {
  readonly by: readonly [RemovingStamp, ...RemovingStamp[]];
  readonly conclusions: "unchanged";
  readonly next: number | null;
};

/** Takes the handle and an edition, and returns what was taken from it, or `null` where nothing is, where every
 *  order over it has ended and no document was deleted, or where it was deleted whole, which `EditionStanding` says;
 *  or refuses one not published. Whoever shows an edition to somebody who may cite it or build on it tells them
 *  this. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export declare const removedFrom: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<RemovedFrom | null, EditionUnknown>;

// ---- files, by digest ----

/** The file was published, and wherever it was carried it has since been deleted for cause: the edition whole, the
 *  document it is of, or the copy an entry carried; the detail's `order` is the docket entry that deleted the first
 *  of them. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type FileDeleted = "file_deleted";

/** Where a published file is carried: in an edition's case file, at a path; as one of its archives, by part, from
 *  one; or by a docket entry, as its text or its captured copy, which may be a copy made of it (`EntryCopy`); or
 *  that an edition names a document of that digest which it does not carry: only its fingerprint, origin and
 *  archived copy, or, of a standard whose text is not free to publish, its citation, its fingerprint and the
 *  passages relied on, or, of a register's file, the rows relied on; or that an edition carried it and was since
 *  deleted, or had the document it is of deleted from it, without where in it, and which entry did that; or that an
 *  entry carried it as its captured copy, and which entry deleted that. */
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export type FilePlace =
  | { readonly at: EditionRef; readonly path: string }
  | { readonly at: EditionRef; readonly archive: number }
  | { readonly docket: OrderRef; readonly as: "entry" | "captured_copy" }
  | { readonly at: EditionRef; readonly fingerprintOnly: true }
  | { readonly at: EditionRef; readonly deletedBy: EntryRef }
  | { readonly docket: OrderRef; readonly as: "captured_copy"; readonly deletedBy: EntryRef };

/** Takes the handle and digests, and returns, for each in the order given, every place the published record carries
 *  it now, every path of an edition that has it among them, whatever a court order withholds, none where it stands
 *  nowhere: what was deleted since, an edition, a document in one or an entry's copy, is not among them, nor what is
 *  known by its fingerprint alone. Internal: it is for whoever is about to delete something, to tell them where else
 *  its files stand, and is shown to no reader. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const placesCarrying: (
  publication: Publication,
  files: readonly Sha256Hex[],
) => readonly { readonly file: Sha256Hex; readonly at: readonly FilePlace[] }[];

/** Takes the handle and a docket entry that deleted an edition, a document or a copy, and returns when the last of
 *  what it removes was destroyed, or `null` while something is left, and for any other entry. What another edition
 *  or entry carries is not what it removes. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export declare const destroyedAt: (publication: Publication, by: EntryRef) => Instant | null;

// ---- the case file ----

/** The archives of a case file: still being written, a passing state that says nothing against the case; written; or
 *  stopped, because a file is confirmed gone from the store. Each is one part as a ZIP file with nothing compressed,
 *  its files at their paths in path order after the manifest at `MANIFEST_PATH`, and dates fixed, so that the same
 *  manifest and files give the same bytes. Once a document is deleted from the edition, each archive that held a
 *  file of it is destroyed and written again without that file, under another digest; the manifest in it is the
 *  same, and still lists the file. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type CaseArchives =
  | { readonly state: "being_written" }
  | { readonly state: "written"; readonly parts: readonly { readonly sha256: Sha256Hex; readonly bytes: number }[] }
  | { readonly state: "stopped"; readonly lost: Sha256Hex };

/** An edition's case file: its manifest, fixed when the edition was published, the team's display name then
 *  included; the digest of the manifest's text; the digest of the complete edition it always holds; and its
 *  archives. Every file is served by its own digest from the moment of publication, whatever state the archives are
 *  in, but what was deleted since, which the manifest still lists: `deleted` gives each such file by its path, with
 *  the docket entry that deleted it, so that a check that misses it can be told why. */
// canon:fp4kz9 — What the case file holds
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:v29t05 — Case file
export type CaseFile = {
  readonly manifest: Manifest;
  readonly sha256: Sha256Hex;
  readonly completeEdition: Sha256Hex;
  readonly archives: CaseArchives;
  readonly deleted: readonly { readonly path: string; readonly by: EntryRef }[];
};

// ---- what moved ----

/** One thing that happened in the published record, with its instant and the case's project: an edition was
 *  published, which supersedes the one before, if any; an edition was withdrawn, or deleted; a document was deleted
 *  from one, which stands all the same; an order, perhaps on another case's docket, began or ended its hold on
 *  something of an edition; an entry was placed, whatever its kind; a link was added; or an edition's archives were
 *  written, or stopped. A withdrawal, a deletion or an order gives its entry's move and one more for each edition it
 *  reaches, of whatever case. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Move = { readonly project: Id<string> } & (
  | EntryMove
  | ({ readonly case: Id<"CASE">; readonly at: Instant } & (
      | { readonly happened: "published"; readonly edition: number; readonly supersedes: number | null }
      | { readonly happened: "linked"; readonly edition: number; readonly finding: Id<"INQ">; readonly as: LinkAs }
      | { readonly happened: "case_file"; readonly edition: number; readonly archives: "written" | "stopped" }
    ))
);

/** Takes the handle, a position and a limit, and returns a page of what was deleted, an edition whole, one document
 *  of it or the copy an entry carried, and was destroyed while a litigation hold stood in the team, or could not be
 *  asked, oldest first: one for each, however many files it had, written with the first removal made so; with what
 *  it was, a document by the fingerprint `deletionsOf` of `slice/public-docket` gives of it and a copy by the entry
 *  that carried it, its project, the ground, the key that signed the deletion as an actor, since the published
 *  record names no member, and when. Neither ground of a deletion waits for a hold, so each removal is recorded
 *  beside it here, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators. A position given with nothing after it is given back. Internal: it applies no sight, and is shown
 *  to no reader. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const publishedRemovedUnderHold: (
  publication: Publication,
  after: PublishedPosition | null,
  limit: number,
) => {
  readonly removed: readonly {
    readonly what:
      | { readonly was: "edition"; readonly edition: EditionRef }
      | { readonly was: "document"; readonly edition: EditionRef; readonly material: Sha256Hex }
      | { readonly was: "copy"; readonly docket: EntryRef };
    readonly project: Id<string>;
    readonly ground: DeletionGround["is"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: PublishedPosition | null;
};
