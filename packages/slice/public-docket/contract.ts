// The contract of `slice/public-docket`: what happened to a published case. It holds each case's public docket and all
// that an entry of it does: the entries, by their signed texts, and their one format; the stamps an entry puts on an
// edition; what was deleted as unlawful to hold, and what an owner let in again; and how the numbers of a case stand in
// a copy put back. The published editions, their files and the feed of what moved are `slice/publication`'s, which
// stands above and is asked by one slot alone (`EditionsAsked`).
//
// **How an entry comes in.** Its text, signature, key and owner are verified here again, whatever its caller judged,
// and each step takes only what the one before made: verified; cleared of every refusal that can be known; its file
// carried (`filesOwed` and `carryFile` of `slice/publication`); found ready; then placed in one commit, with all it
// does. Every row is only added to: an entry is taken back by another, and none is ever removed.
//
// **One document.** A document is the same under whichever fingerprint a text states it, sealed or plain, and two
// whose bytes are the same are one document here. Which bytes a document is of, no text says where it states a sealed
// one, so that is asked of the record as an edition or an entry is cleared (`CaptureReader`), kept as it is committed,
// and stays though the team removes the document. An archive that a document was cut from holds its bytes too,
// whichever document an act carries the archive with: which these are is asked and kept likewise (`ContainersReader`),
// each with what it lies in itself.
// By that alone it is judged here, for entries and editions alike, whether a document was deleted as unlawful to hold.
//
// **What no signature covers.** Whose session delivered an entry; which document an entry brings; which bytes a
// document published is of, and which archives hold them; that an owner let something in again; and what an owner said
// of the numbers of a case in a copy put back. The first is shown, and of the last how the numbers stand. The others
// are each kept in one table and travel in a copy, and no read for readers gives them: so none says that two
// fingerprints are one document. What a document's deletion takes can show it all the same, since each edition says what
// went from it and by which entry, and an owner is told so before they sign (`OtherForm`). No draft, name or handle of a
// member, or source is ever given here.
//
// **Who may ask.** A read here takes no caller: it answers a stranger as it answers a member. One whose comment says that
// it is internal serves the packages that judge by the record, and is shown to no reader as it stands.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { KeyAbsent, KeyUnaccepted } from "@civicsmith/kernel-credentials";
import type {
  Branded,
  GradeLetter,
  Id,
  Instant,
  Outcome,
  Refused,
  Sha256Hex,
  TeamSlug,
} from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, PackageOps } from "@civicsmith/kernel-ops";
import type { ProjectReader, TeamReader } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  FilesUnavailable,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  PublishedScope,
  Transaction,
} from "@civicsmith/kernel-store";
import type { EntryRef as CaseEntryRef, Travels } from "@civicsmith/slice-case-facts";
import { fileOfEntry as fileOfEntryImpl } from "./src/crossing.ts";
import {
  casesBringing as casesBringingImpl,
  docketEntryAt as docketEntryAtImpl,
  docketOf as docketOfImpl,
  documentBroughtBy as documentBroughtByImpl,
  endOfGrant as endOfGrantImpl,
  entriesCarrying as entriesCarryingImpl,
  entriesStating as entriesStatingImpl,
  entryKeys as entryKeysImpl,
  entryTextOf as entryTextOfImpl,
  nextDocketEntry as nextDocketEntryImpl,
  takenBackBy as takenBackByImpl,
} from "./src/docket.ts";
import {
  barsOver as barsOverImpl,
  keepBytes as keepBytesImpl,
  letInAgain as letInAgainImpl,
  sameDocuments as sameDocumentsImpl,
  unlawfulOver as unlawfulOverImpl,
} from "./src/documents.ts";
import {
  DOCKET_ENTRY_MAX as DOCKET_ENTRY_MAXImpl,
  DOCKET_FORMAT as DOCKET_FORMATImpl,
  FILED_AS_CONTESTING as FILED_AS_CONTESTINGImpl,
  readDocketEntry as readDocketEntryImpl,
  WITHDRAWN_RESPONSE as WITHDRAWN_RESPONSEImpl,
  writeDocketEntry as writeDocketEntryImpl,
} from "./src/entry-format.ts";
import {
  entriesLacking as entriesLackingImpl,
  numbersOf as numbersOfImpl,
  putBackAt as putBackAtImpl,
  settleNumbers as settleNumbersImpl,
  startNumbers as startNumbersImpl,
} from "./src/numbers.ts";
import {
  appendDocketEntry as appendDocketEntryImpl,
  clearEntry as clearEntryImpl,
  foreseeEntry as foreseeEntryImpl,
  readyEntry as readyEntryImpl,
} from "./src/placing.ts";
import { readDocketPosition as readDocketPositionImpl } from "./src/positions.ts";
import { PUBLIC_DOCKET_READINGS as PUBLIC_DOCKET_READINGSImpl } from "./src/readings.ts";
import { publicDocketRebuild as publicDocketRebuildImpl } from "./src/rebuild.ts";
import { editionStanding as editionStandingImpl } from "./src/standing.ts";
import { registerEditions as registerEditionsImpl, startPublicDocket as startPublicDocketImpl } from "./src/start.ts";
import { PUBLIC_DOCKET_PACKAGE as PUBLIC_DOCKET_PACKAGEImpl } from "./src/tables.ts";
import { verifyDocketEntry as verifyDocketEntryImpl } from "./src/verify.ts";

// ---- starting ----

/** What the public docket declares to the store and to ops: its name, the published scope, its tables and its
 *  dependencies. It has no id kind, no consumer and no op, and no row of it is ever removed. Each table is exported. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_DOCKET_PACKAGE: PackageDeclaration<PublishedScope> = PUBLIC_DOCKET_PACKAGEImpl;

/** What the docket's rows name, for an export: the text and signature of each entry, held in rows of its own, a text
 *  too long for one row by its pieces alone; and the copy an entry carries, among the published files. A copy
 *  destroyed is absent. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_DOCKET_READINGS: OwnerReadings = PUBLIC_DOCKET_READINGSImpl;

/** Answers, for each document given and in the order given, the digest of the bytes it is of, or `null` for one with
 *  none or not held. */
export type CaptureReader = (documents: readonly Id<string>[]) => readonly (Sha256Hex | null)[];

/** Answers, for each file given by its digest and in the order given, the document of every archive that the record
 *  says those bytes were cut from, held still or removed since; none where it says so of none. It need name only the
 *  nearest: of each the docket finds the bytes, by `CaptureReader` or as they were kept, and asks again of those. What
 *  a removed archive had itself been cut from the record says no more, so that is known only where a file of it, or it
 *  itself, was published while it was held. A removed document of which the record no longer says whether it was an
 *  archive is named too. */
export type ContainersReader = (files: readonly Sha256Hex[]) => readonly (readonly Id<string>[])[];

/** What the public docket is given at startup: its own handles; the clock; the reader of the producing team
 *  recorded; the reader of a project's owners, the one `kernel/record` is given; the reader of documents' bytes, by
 *  which two documents of the same bytes are known for one; and the reader of the archives that hold some bytes. The
 *  composition root makes the last two of what the packages of captured documents answer. They answer at once, and what
 *  they say is kept and is shown to no reader. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type PublicDocketStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly clock: Clock;
  readonly team: TeamReader;
  readonly projects: ProjectReader;
  readonly captures: CaptureReader;
  readonly containers: ContainersReader;
};

/** The public docket, as `slice/publication` and the packages above hold it. */
export type PublicDocket = Branded<object, "PublicDocket">;

/** Takes what the public docket is given and returns the handle. Called once, at startup, before
 *  `slice/publication`, which is given the handle and fills the slot (`registerEditions`) in the same turn. */
export const startPublicDocket: (start: PublicDocketStart) => PublicDocket = startPublicDocketImpl;

/** Takes the handle, and returns what the docket does over its own tables once a team's copy is put back: it is written
 *  that one was, from which instant the numbers of every case are to be compared (`NumbersStand`). The composition root
 *  registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const publicDocketRebuild: (docket: PublicDocket) => OwnerRebuild = publicDocketRebuildImpl;

// ---- naming an edition ----

/** One edition of a case. */
// canon:982f2g — Edition
export type EditionRef = { readonly case: Id<"CASE">; readonly edition: number };

/** No edition of that number is published for that case. A case prepared and never signed, one whose signing is not yet
 *  done and one that does not exist are not told apart. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type EditionUnknown = "edition_unknown";

/** No edition of that case is published; said as `EditionUnknown` is. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export type CaseUnknown = "case_unknown";

/** A position in a list of this package's: where one of the list's own items stands, and nothing of what comes after
 *  it. Made only by the read of that list and by the reader of its positions, for a docket `readDocketPosition`. */
export type PublishedPosition = Branded<string, "PublishedPosition">;

/** The text is not a position in that list. */
export type PositionUnknown = "position_unknown";

/** One page of a list: its items, and the position to read the next page after, or `null` when none remain. A read
 *  takes a position (`null` for the start) and a limit, and gives at most the limit, and at most 200 items; a limit
 *  that is not a positive whole number gives none. A position of another list is a defect and throws, so one from
 *  outside goes through the list's own reader first, a docket's through `readDocketPosition`. */
export type PublishedPage<T> = { readonly items: readonly T[]; readonly next: PublishedPosition | null };

// ---- what is asked of the published editions ----

/** A published case, as the docket needs it: its project; the instant each of its editions was published, from the
 *  first, so that an edition's number is its place counted from one; and the digest of the newest one's signed text. */
export type CaseHeld = {
  readonly project: Id<string>;
  readonly newest: Sha256Hex;
  readonly publishedAt: readonly [Instant, ...Instant[]];
};

/** One statement of a document by an edition: the document's id, the fingerprint stated of it, and the edition. */
export type DocumentStated = { readonly document: Id<string>; readonly material: Sha256Hex; readonly at: EditionRef };

/** A published file as the store had it when it was asked: its size, and how many removals of it had ended by then. */
export type StoredFileAsked = { readonly bytes: number; readonly removals: number };

/** A deletion as its entry places it, for `slice/publication` to carry out: the entry, the ground, the key it is
 *  signed by, and what goes: a document, in each of some editions, by each fingerprint that edition states of it, and
 *  by the digest of each file that holds it there beside, an archive that came with another document or is a document
 *  there itself above all; or the copy an entry carries. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionPlaced = { readonly by: EntryRef; readonly ground: DeletionGround; readonly key: SshPublicKey } & (
  | {
      readonly deletes: "document";
      readonly from: readonly { readonly at: EditionRef; readonly material: Sha256Hex }[];
    }
  | { readonly deletes: "copy"; readonly entry: EntryRef; readonly file: Sha256Hex }
);

/** What an entry moves in the published record: that it was placed, whatever its kind; and, for each edition it
 *  reaches, that the edition was withdrawn, or that a document was deleted from it. */
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type EntryMove = { readonly case: Id<"CASE">; readonly at: Instant } & (
  | {
      readonly happened: "withdrawn" | "document_deleted";
      readonly edition: number;
      readonly entry: number;
    }
  | { readonly happened: "entry_placed"; readonly entry: number; readonly kind: EntryBody["kind"] }
);

/** What the docket asks of the published editions, by the one slot that `slice/publication` fills. For every
 *  question:
 *
 *  - *When.* As an entry is judged: cleared, foreseen, and again in the commit that places it, there in that
 *    commit's own transaction, which both packages share. `caseHeld` is asked by the reads here too. Everything
 *    asked is read again each time: no answer is kept.
 *  - *Waiting.* Each answers at once, but `askFile`, which asks the file store. It is waited for as an entry is made
 *    ready, in no transaction.
 *  - *Nothing but `written` writes.* The others change nothing, and none calls the docket back but by its reads.
 *  - *Before the slot is filled* whatever needs an answer throws, since an answer that nothing stands against a
 *    document would let in one that was deleted as unlawful to hold.
 *  - *A throw,* in the slot or beside it, undoes the whole commit: no entry or stamp is written, and no move, and
 *    nothing is owed. As an entry is cleared, foreseen or made ready, nothing was written.
 *
 *  The questions:
 *
 *  - `caseHeld`: a case as `CaseHeld` has it, or `null` where nothing of it is published.
 *  - `whatChanged`: an edition's statement of what changed, sentence by sentence as signed, or `null` for one not
 *    published.
 *  - `documentsStated`: every statement of a document, by any edition of any case, oldest first: those by one of some
 *    fingerprints, or those of some documents.
 *  - `documentFiles`: every file by which an edition carries a document, by the fingerprint it states of it: its
 *    original, its copy, its text and each container it came in; none where it states no such document or carried
 *    nothing of it. One the document was deleted from answers as it did, and gives each other file that went with it
 *    too. A text without a word is no document's.
 *  - `carrying`: for each of some files, in the order given, every edition that carries it, in its case file, as its
 *    manifest or as an archive, and from which it was not deleted.
 *  - `askFile`: the file as the store of published files has it, or a refusal.
 *  - `isGoing`: whether a file is being destroyed or dropped, or was since it was asked, `null` where it wasn't.
 *  - `written`: told once in the commit, last of all, what the entry moved and what it deletes, or `null`. It writes
 *    each move after what the move tells of, and writes what is owed to be destroyed, which its consumer then
 *    destroys. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export type EditionsAsked = {
  readonly caseHeld: (of: Id<"CASE">) => CaseHeld | null;
  readonly whatChanged: (at: EditionRef) => readonly string[] | null;
  readonly documentsStated: (
    by: { readonly materials: readonly Sha256Hex[] } | { readonly documents: readonly Id<string>[] },
  ) => readonly DocumentStated[];
  readonly documentFiles: (at: EditionRef, material: Sha256Hex) => readonly Sha256Hex[];
  readonly carrying: (
    files: readonly Sha256Hex[],
  ) => readonly { readonly file: Sha256Hex; readonly at: readonly EditionRef[] }[];
  readonly askFile: (file: Sha256Hex) => Promise<Outcome<StoredFileAsked, FileNotCarried | FilesUnavailable>>;
  readonly isGoing: (file: Sha256Hex, since: StoredFileAsked | null) => boolean;
  readonly written: (tx: Transaction, moves: readonly EntryMove[], deletion: DeletionPlaced | null) => void;
};

/** The slot is filled already. */
export type EditionsRegistered = "editions_registered";

/** Takes the handle and what answers for the published editions, and fills the slot, or refuses a second. Called by
 *  `slice/publication` as it starts. */
export const registerEditions: (docket: PublicDocket, editions: EditionsAsked) => Outcome<true, EditionsRegistered> =
  registerEditionsImpl;

// ---- signatures ----

/** The signature does not verify over the statement it must be over, in its namespace, by one key; the detail says why,
 *  and names the finding or the document whose signature it is, or neither for the case's or the entry's. For a
 *  member's signed account of a document it names the document and, as `account`, the place of the account among that
 *  document's attestations, from zero. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type SignatureRefused = "signature_refused";

/** Why a signature was refused: it is not one, it was made for another purpose or by another key, it does not verify, or
 *  the runtime could not judge it, which says nothing of the signature. */
export type SignatureWhy = "malformed" | "other_namespace" | "other_key" | "does_not_verify" | "not_judged";

/** The key is not one a signature is accepted under as that member's now; the detail carries why. */
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
export type KeyNotAccepted = "key_not_accepted";

/** The signer does not own the project whose case it is, or the project cannot be read. */
// canon:ben2x2 — A case is committed only under an owner's signature
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export type SignerNotOwner = "signer_not_owner";

/** The text names another team than the one recorded, or none is recorded. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type TeamDiffers = "team_differs";

/** Whether the member whose session delivered a signed act is the member who signed it. Both are recorded, by name, by
 *  the package that receives the act, in its own scope; the published record says only this. It is the caller's word:
 *  an act may be committed in a later run than the one it was delivered in, so no call made here can settle it. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type Delivered = "by_signer" | "by_another_member";

// ---- what refuses an edition or an entry ----

/** The act brings a document, under whichever fingerprint, or one of the same bytes, an archive that holds one, or a
 *  file that went with it, that was deleted from an edition or an entry as unlawful to hold, and no owner has let it
 *  in again (`letInAgain`). The detail names it as the act states it (`file`), and the entry that deleted it
 *  (`by`). */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type MaterialUnlawful = "material_unlawful";

/** The act states a document by a sealed fingerprint, and neither the record nor what was published before says of
 *  which bytes it is: the team holds it no more. Whether those bytes were deleted as unlawful to hold can't be told, so
 *  it isn't published; the detail names the fingerprint (`file`). */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type BytesUnknown = "bytes_unknown";

/** A file the act would carry went with something deleted and isn't yet destroyed, or was destroyed, or dropped
 *  since nothing named it (`dropCarried` of `slice/publication`), while the act was under way; the detail names it.
 *  The act is cleared again shortly, and carries it anew. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type FileBeingDestroyed = "file_being_destroyed";

/** What a refusal of an act names, where its code says so. */
export type RefusalDetail = {
  readonly finding?: string;
  readonly file?: Sha256Hex;
  readonly by?: EntryRef;
};

// ---- the numbers of a case, once a copy is put back ----

/** How the numbers of a case stand in this copy. A copy put back holds what was published until it was made. It
 *  knows that it was put back, and when (`publicDocketRebuild`), and the last edition and entry it holds; it can't
 *  know what the team published after it was made, and would give that one's number to another text. So:
 *
 *  - `sure`: no copy was put back since the case's id was drawn, or an owner has said since the last was that
 *    nothing later than is held here was published, and no entry before the last is missing here. Editions and entries are numbered as they come.
 *  - `to_compare`: a copy was put back, at the instant given, and no owner has said. No edition and no entry of the
 *    case is numbered. Every id drawn before stands so, a case nothing is held of among them.
 *  - `later_lost`: an owner found later ones, or entries before the last held are missing here, since an earlier copy
 *    lost them; and this gives the last of each, held or lost. Entries go on after the last found,
 *    whose text they chain to, so that a stranger sees what this copy lacks. An entry may concern a lost edition, by
 *    its number, and one on every edition is signed `through` the last found, so that it reaches all that was
 *    published. There is no such edition here to stamp, to move or to delete from, and an entry that would delete a
 *    document from it alone or quote what changed in it is refused `edition_unknown`. An edition is numbered only where
 *    the last found is the last held: another would have to state one that nobody here can read, and the team begins a
 *    new case.
 *
 *  What a lost entry did is not known here; which are lost `entriesLacking` says. So a copy put back shows again what a deletion took by an entry it lacks,
 *  until an owner has settled the case's numbers (`settleNumbers`) and the deletion is placed again by an entry, which
 *  nothing else delays. Whoever shows a case that isn't `sure` says that
 *  something later may be missing. The numbers of a finding, which run through every case, stand by themselves
 *  (`settleFinding` of `slice/publication`). */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type NumbersStand =
  | { readonly numbers: "sure" }
  | { readonly numbers: "to_compare"; readonly since: Instant }
  | { readonly numbers: "later_lost"; readonly edition: number; readonly entry: number };

/** Takes the handle and a case, and returns how its numbers stand here. Whoever shows a published case from a copy
 *  put back says by it that something later may be missing. Internal for any other id: whether one was drawn is told
 *  to nobody. */
export const numbersOf: (docket: PublicDocket, of: Id<"CASE">) => NumbersStand = numbersOfImpl;

/** Takes the handle and returns when a copy was last put back, or `null` where none was. */
export const putBackAt: (docket: PublicDocket) => Instant | null = putBackAtImpl;

/** Which public entries of a case this copy lacks, as far as can be told (`NumbersStand`). `runs`: their numbers, in
 *  order, each run with an instant by which all of it was public: when the first copy was put back that is known to
 *  lack it, by what an owner found then, or by the next entry held, which was placed after. So another copy put back,
 *  which lacks no more, changes none of these. What an owner once found beyond what they found last was a mistake, and
 *  counts for nothing. `later`: while nobody has compared the numbers since a copy was last put back, when that was:
 *  any number of others may have been public by then; `null` once somebody has. An entry that this copy lacks and that
 *  one held takes back is among them all the same. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type EntriesLacking = {
  readonly runs: readonly { readonly first: number; readonly last: number; readonly before: Instant }[];
  readonly later: Instant | null;
};

/** Takes the handle and a case, and returns which of its public entries this copy lacks; none where none was ever put
 *  back. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const entriesLacking: (docket: PublicDocket, of: Id<"CASE">) => EntriesLacking = entriesLackingImpl;

/** The case's numbers don't let the edition or the entry be numbered (`NumbersStand`), or a finding's don't let it
 *  be, which the detail names; or, of what an owner says was published, the last is before what is held here, an entry
 *  is given without an edition, or something bears a number that another text has here. Two copies of the team then went on side by side, which no
 *  number mends, and all stands as it stood. */
export type NumbersUnsure = "numbers_unsure";

/** Takes the handle, a case with its project, the last edition and the last entry the owner knows to have been
 *  published, each by its number and the digest of its text, `null` where there is none, and an owner of the
 *  project, and settles how the numbers of the case stand, or refuses. The owner has compared them with what the
 *  team's old public address, another team's copy or a reader's shows, or knows that nothing later was published. It
 *  is their word: no check here can tell. Of a case held here the project is the one published; of another it is the
 *  caller's word. Who said it and when, the caller records first, where members read it. It may be said again when
 *  something later comes to light. */
// canon:krb8v7 — A published case is revised only as a new edition
export const settleNumbers: (
  docket: PublicDocket,
  of: { readonly case: Id<"CASE">; readonly project: Id<string> },
  last: {
    readonly edition: { readonly number: number; readonly sha256: Sha256Hex } | null;
    readonly entry: { readonly number: number; readonly sha256: Sha256Hex } | null;
  },
  owner: Actor,
) => Outcome<NumbersStand, SignerNotOwner | NumbersUnsure> = settleNumbersImpl;

// ---- ready to commit ----

/** The published store does not hold a file the act carries, or not at the size that the entry states; the detail names its
 *  digest. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export type FileNotCarried = "file_not_carried";

/** A cleared entry of which the same holds. Made only by `readyEntry`, and good only in the run that made it. */
export type ReadyEntry = Branded<object, "ReadyEntry">;

/** Takes the handle, the call's context and a cleared entry, and returns it ready to commit, or refuses, as
 *  `readyEdition` of `slice/publication` does. The file is asked of the published files, by the slot. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const readyEntry: (
  docket: PublicDocket,
  ctx: CallContext,
  entry: ClearedEntry,
) => Promise<
  Outcome<
    ReadyEntry,
    FileNotCarried | KeyNotAccepted | FilesUnavailable | ForeignCode,
    { readonly file?: Sha256Hex; readonly why?: KeyUnaccepted | KeyAbsent }
  >
> = readyEntryImpl;

// ---- the docket's entries ----

/** The format of a public docket entry. A change to a field or its meaning is a new one, and an earlier one is read as it
 *  was signed: a citing team's copy reads another team's entries by it. A version is open until the first entry is signed
 *  in it: until then no signed text rests on it, and a change is to that version. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:pmnrez — An older case document is read in the form it was signed in
export type DocketFormat = "civicsmith-docket/1";

/** The format a new entry is written in. */
export const DOCKET_FORMAT: DocketFormat = DOCKET_FORMATImpl;

/** The most bytes an entry's text may hold. It bounds what a reader takes in from another team, and no entry is cut to
 *  fit. What a reply says is its captured copy, which this does not bound. */
export const DOCKET_ENTRY_MAX: number = DOCKET_ENTRY_MAXImpl;

/** Whose response an entry lists, by the name shown: the subject named in the case; someone granted standing, with the
 *  number of the entry that granted it; or another. */
// canon:t3mrhk — Standing
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryFrom =
  | { readonly who: "subject"; readonly name: string }
  | { readonly who: "holder"; readonly name: string; readonly grant: number }
  | { readonly who: "other"; readonly name: string };

/** The copy an entry carries in the place of a captured one, stated as a case states how its material travels: of a photo,
 *  or of a document a member supplied, cleaned of its hidden details. Only a cleaned copy with `nothingToClean` is the
 *  captured file itself. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export type EntryCopy = Extract<Travels, { readonly as: "photo_copy" | "cleaned_copy" }>;

/** Where anybody can get a document, as the team says: the address of a page of the web, or an office, in words. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type OriginalAt = { readonly address: string } | { readonly office: string };

/** What kind of file an entry carries, by the ending that files of the kind are named by. */
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
export type FileKind =
  | "pdf"
  | "docx"
  | "docm"
  | "dotx"
  | "dotm"
  | "doc"
  | "odt"
  | "rtf"
  | "txt"
  | "html"
  | "xml"
  | "eml"
  | "xlsx"
  | "xlsm"
  | "xltx"
  | "xltm"
  | "xlam"
  | "xlsb"
  | "xls"
  | "ods"
  | "pptx"
  | "pptm"
  | "potx"
  | "potm"
  | "ppsx"
  | "ppsm"
  | "ppam"
  | "ppt"
  | "odp"
  | "jpg"
  | "png"
  | "gif"
  | "tif"
  | "webp"
  | "heic"
  | "avif"
  | "bmp"
  | "jp2"
  | "ico"
  | "zip"
  | "gz"
  | "rar"
  | "7z"
  | "tar"
  | "bz2"
  | "xz"
  | "zst"
  | "sqlite";

/** The captured copy of what an entry brings from outside the team: its fingerprint; where it came from; the grade of its
 *  capture, or `null` where the way it came earns none; and its copy in a public archive, or `null` where none is held.
 *  `carried` says whether a file is published with the entry: the captured copy, whole, or, where `copy` is not `null`,
 *  that copy made of it, by its own digest, the captured one staying with the team. The fingerprint is the captured
 *  copy's own digest, or, where `sealed`, `slice/case-facts`' `sealedFingerprint` of it, the same that a case states
 *  of the same document. It is sealed where the copy carried is another file, since the plain one would let what a copy
 *  leaves out be found by trying; where the captured copy itself is carried it is plain. Where nothing is carried it is
 *  sealed of every document that a case would state by a sealed one alone (`slice/case-facts`' `Material`), and else
 *  plain. So one carried with `copy` `null` is said to be as it was captured, and not to be cleaned. That a copy leaves
 *  out what it is said to, and that a fingerprint stated alone and plain need not be sealed, is the signer's word, and
 *  for whoever has the entry placed to judge: the form is all that is judged here. An entry that brings nothing from
 *  outside has none: its own signed text is what is captured, and its origin the team.
 *
 *  `original` says where anybody can get the original, by the word of a member that nothing in the record shows: the
 *  file carried may then leave out a person's home address or telephone number that stands there. It is left out, and
 *  never `null`, where nobody said that; and it is refused where no file is carried, and of what others sent.
 *
 *  `kind` says what kind of file is carried, as Civicsmith read it in the bytes of that very file, and so in a copy's own
 *  where a copy is carried: never by a name, by what whoever sent it said of it, or of the original of a copy. It tells
 *  nothing that the file beside it doesn't. It is left out, and never `null`, where the bytes don't tell, and refused
 *  where no file is carried. A table in plain text is a text by its bytes.
 *
 *  `bytes` says how large the file carried is, a copy's own size where a copy is carried. It is left out, and never
 *  `null`, by an entry signed before entries said it, which reads and is checked as it was; and refused where no file is
 *  carried. `readyEntry` holds it to the file that is published. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:yz1ber — There are no confidential docket entries
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type EntryCapture = {
  readonly sha256: Sha256Hex;
  readonly sealed: boolean;
  readonly copy: EntryCopy | null;
  readonly origin: string;
  readonly grade: GradeLetter | null;
  readonly archived: string | null;
  readonly carried: boolean;
  readonly original?: OriginalAt;
  readonly kind?: FileKind;
  readonly bytes?: number;
};

/** What somebody outside the team sent to the docket: it goes as it came, and no copy is made of it. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type CapturedAsSent = Omit<EntryCapture, "original"> & {
  readonly sealed: false;
  readonly copy: null;
  readonly carried: true;
};

/** A day of the calendar, `YYYY-MM-DD`. A text that writes any other is not a docket entry. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryDay = string;

/** Why something published is deleted. There is one ground and no other: that the material is unlawful to possess,
 *  which is the owner's judgment. It is a ground for a document or a copy, and never for an edition. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionGround = { readonly is: "unlawful_to_hold" };

/** The format's own words for a response withdrawn before it was listed. They draw no conclusion, and are part of
 *  what is signed. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export const WITHDRAWN_RESPONSE: "A response to this case was sent to its docket and was withdrawn before it was listed." =
  WITHDRAWN_RESPONSEImpl;

/** The format's own words for a response or a statement that the team filed as contesting the edition it is on. They are
 *  the word of the member who filed it, and not Civicsmith's judgment, and are part of what is signed. An entry without
 *  them says nothing of it, and never that it doesn't contest. Of a reaction and a receipt none is said: the one has the
 *  team's own summary, and the other says no more than that something came, and why it isn't shown. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const FILED_AS_CONTESTING: "The team filed this as contesting this edition." = FILED_AS_CONTESTINGImpl;

/** What an entry says, by its kind. Every kind but a reaction is on the shelf the team stands behind as accurately
 *  listed. What stays in the team's own record only is `slice/docket`'s, and has no form here. */
// canon:cn9keg — The docket has three shelves
// canon:yz1ber — There are no confidential docket entries
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type EntryBody =
  /** A response the subject, a holder of standing or another sent, whole. */
  // canon:yq4kcs — Only the submitter redacts its own material
  | {
      readonly kind: "response";
      readonly shelf: "listed";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly captured: CapturedAsSent;
      readonly filedAs?: typeof FILED_AS_CONTESTING;
    }
  /** A public statement the subject, or a holder of the subject's rights, made elsewhere, whole; or, since nobody
   *  sent it to the docket, the copy made of it (`EntryCopy`) where a member supplied its file, or, of one fetched
   *  signed in, a redacted copy, a document of its own, that leaves out only what may be a key to that session. */
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | {
      readonly kind: "statement";
      readonly shelf: "listed";
      readonly from: Extract<EntryFrom, { who: "subject" | "holder" }>;
      readonly received: EntryDay;
      readonly captured: EntryCapture & { readonly carried: true };
      readonly filedAs?: typeof FILED_AS_CONTESTING;
    }
  /** Something said elsewhere: where it is, its archived copy, and a summary in the team's words; never the article. */
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  | {
      readonly kind: "reaction";
      readonly shelf: "reactions";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly captured: Omit<EntryCapture, "original" | "kind" | "bytes"> & {
        readonly copy: null;
        readonly archived: string;
        readonly carried: false;
      };
      readonly summary: string;
    }
  /** A reply received that names a private person, gives a person's home address or telephone number, the sender's own
   *  too, or has a whole copy of a standard that is sold in it: that it came, from whom and why its text is not shown. It states no digest or origin of the reply
   *  either, which stay in the team's record. */
  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  | {
      readonly kind: "receipt";
      readonly shelf: "listed";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly reason: string;
    }
  /** That a response came and was withdrawn by whoever sent it before it was listed, and the day it was withdrawn.
   *  It says nothing by which the sender or the text could be known: no name, whose response it was, day it came,
   *  reason, copy or fingerprint. What makes one owed is the team's own docket's to say (`slice/docket`); until that
   *  does, nobody places one. */
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  | {
      readonly kind: "response_withdrawn";
      readonly shelf: "listed";
      readonly withdrawn: EntryDay;
      readonly says: typeof WITHDRAWN_RESPONSE;
    }
  /** A newer edition, with its statement of what changed, sentence for sentence. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  | {
      readonly kind: "new_edition";
      readonly shelf: "listed";
      readonly newer: number;
      readonly whatChanged: readonly string[];
    }
  /** Something the case would have had to disclose at signing. */
  | {
      readonly kind: "disclosure";
      readonly shelf: "listed";
      readonly says: string;
      readonly captured: EntryCapture | null;
    }
  /** What came of the matter: a success, a harm addressed or a cure, the day it came, in the team's words. */
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  | {
      readonly kind: "outcome";
      readonly shelf: "listed";
      readonly outcome: "success" | "harm_addressed" | "cure";
      readonly on: EntryDay;
      readonly says: string;
      readonly captured: EntryCapture | null;
    }
  /** The team no longer stands behind the edition, or the editions, the entry names. */
  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:47afa3 — A withdrawal is not a correction
  | { readonly kind: "withdrawal"; readonly shelf: "listed"; readonly reason: string }
  /** One document, named by the fingerprint that one of the editions the entry concerns states of it, is deleted
   *  from each of these that carries it, under whichever fingerprint, on this ground and for this reason, for anyone
   *  to read. The editions stay, with a stamp that says so. The document goes, and it alone: its original, its copy,
   *  its text, though another document there reads word for word alike, each container it came in, each archive the
   *  record knows to hold it, which an edition may carry with another document or as one, and what was made from it
   *  for a calculation: each input read from it, and a workbook that holds one. Where no edition it concerns states
   *  the document, and one carries such an archive, the archive's digest names it, and the archive goes. What the
   *  edition's own signed text says of it stays. It reaches no copy that anyone else holds. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  | {
      readonly kind: "document_deletion";
      readonly shelf: "listed";
      readonly material: Sha256Hex;
      readonly ground: DeletionGround;
      readonly reason: string;
    }
  /** The captured copy that an earlier entry of this docket carries is deleted from the team's own copy, on this
   *  ground and for this reason, for anyone to read. That entry itself stays whole: its text and its number. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | {
      readonly kind: "copy_deletion";
      readonly shelf: "listed";
      readonly entry: number;
      readonly ground: DeletionGround;
      readonly reason: string;
    }
  /** Someone is given the subject's rights on this docket. */
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  | { readonly kind: "standing_granted"; readonly shelf: "listed"; readonly holder: string; readonly reason: string }
  /** A grant ends for what is submitted from now on. An entry that names the grant stands, and one placed later may
   *  name it for what was submitted before. */
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  | { readonly kind: "standing_withdrawn"; readonly shelf: "listed"; readonly grant: number; readonly reason: string }
  /** An earlier entry is taken back; it stays, marked. One that a copy put back lacks can be too (`EntryUnknown`), of
   *  which nothing here tells whether it is one that can be: a final one stays as it is for whoever has it. */
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | { readonly kind: "take_back"; readonly shelf: "listed"; readonly entry: number; readonly reason: string };

/** One public docket entry, whole: the team; the case; the entry's number, from one; the digest of the entry before
 *  it, `null` for the first, so that one left out or altered shows; the edition it concerns, or, for a withdrawal
 *  or a document's deletion alone, every edition from the first `through` the newest, stated by its number
 *  so that the signer says which they mean and a stranger can tell; its day; and what it says. It names no member: a
 *  reader knows the team by its key. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type DocketEntry = {
  readonly format: DocketFormat;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly previous: Sha256Hex | null;
  readonly date: EntryDay;
} & (
  | {
      readonly edition: number | { readonly through: number };
      readonly body: Extract<EntryBody, { kind: "withdrawal" | "document_deletion" }>;
    }
  | {
      readonly edition: number;
      readonly body: Exclude<EntryBody, { kind: "withdrawal" | "document_deletion" }>;
    }
);

/** Takes an entry and returns its text, the canonical JSON whose digest its signature is over. The same entry always
 *  gives the same bytes. Pure. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export const writeDocketEntry: (entry: DocketEntry) => string = writeDocketEntryImpl;

/** The text is not a docket entry of a format this package reads, or is past `DOCKET_ENTRY_MAX`; the detail is the path of
 *  the first field that is not as it must be, or `null` for the text as a whole. */
export type EntryMalformed = "entry_malformed";

/** Takes a text from outside, another team's included, and returns the entry it is, or refuses it. What it reads is byte
 *  for byte what `writeDocketEntry` writes. It judges the form alone. Pure, and never throws. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const readDocketEntry: (text: string) => Outcome<DocketEntry, EntryMalformed, { readonly at: string | null }> =
  readDocketEntryImpl;

/** Takes the handle and a case, and returns the number its next entry must bear, the digest of the entry before it,
 *  and the case's newest edition, which an entry on every edition names, as far as its numbers let it be numbered
 *  (`NumbersStand`): after a later entry or edition found, that entry's number and digest are gone on from, and that
 *  edition is the newest. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const nextDocketEntry: (
  docket: PublicDocket,
  of: Id<"CASE">,
) => Outcome<
  { readonly entry: number; readonly previous: Sha256Hex | null; readonly newestEdition: number },
  CaseUnknown | NumbersUnsure
> = nextDocketEntryImpl;

// ---- placing an entry in public ----

/** An entry as an owner signed it: its text, and its armored signature, over `docketStatement` of the case, the entry's
 *  number and the text's digest, in `NS_DOCKET`. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export type SignedEntry = { readonly text: string; readonly signature: string };

/** An entry whose text, signature, key and owner were verified. Made only by `verifyDocketEntry`, and good only in the run
 *  that made it. */
export type VerifiedEntry = Branded<object, "VerifiedEntry">;

/** Takes the handle, the call's context, an entry as signed and the member who signed it, and returns the entry verified,
 *  or refuses, storing nothing. It judges, in order: the text is an entry, read exactly as written; it names this team;
 *  the case is published; the signature is over this text; the key is accepted as the member's now; and the member owns
 *  the case's project. It judges form, never merit: whether the entry should be public is the owner's. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const verifyDocketEntry: (
  docket: PublicDocket,
  ctx: CallContext,
  signed: SignedEntry,
  signer: Actor,
) => Promise<
  Outcome<
    VerifiedEntry,
    EntryMalformed | TeamDiffers | CaseUnknown | SignatureRefused | KeyNotAccepted | SignerNotOwner | ForeignCode,
    { readonly at?: string | null; readonly why?: SignatureWhy | KeyUnaccepted | KeyAbsent }
  >
> = verifyDocketEntryImpl;

/** The entry's number is not the next, the digest it states is not the last entry's, or it concerns every edition
 *  through one that is no longer the newest: another entry or edition was published since. It is written and signed
 *  again. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
export type EntryStale = "entry_stale";

/** A day the entry states cannot be: its own is later than today anywhere on earth, or earlier than the day the edition it
 *  concerns was published anywhere on earth; or something it lists came, or came about, after its own day. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryMisdated = "entry_misdated";

/** What a new edition is quoted as saying is not that edition's statement of what changed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type QuoteDiffers = "quote_differs";

/** No edition that a document's deletion concerns states a document by that fingerprint or carries
 *  an archive of that digest that came with one, or none carries anything of it: one stated by its fingerprint alone
 *  has nothing to delete. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type MaterialUnknown = "material_unknown";

/** The copy the entry would delete is deleted already, or the document in every edition it concerns. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type AlreadyDeleted = "already_deleted";

/** Every edition the withdrawal names is already withdrawn. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
export type AlreadyWithdrawn = "already_withdrawn";

/** The case's docket has no such entry, or not one of the kind named: a grant, an entry to take back, or one that
 *  carries a copy. An entry to take back may be one that this copy lacks, once an owner has compared the numbers and
 *  within what they found (`entriesLacking`): what it says is then the signer's word. */
export type EntryUnknown = "entry_unknown";

/** The entry cannot be taken back: a withdrawal, a deletion of any kind, a grant of standing or its end, another taking
 *  back, or one already taken back. A grant is ended by `standing_withdrawn`, which leaves what was submitted under it
 *  standing. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
export type EntryFinal = "entry_final";

/** Why a verified entry may not be placed as things stand. */
export type EntryRefusal =
  | EntryStale
  | EntryMisdated
  | EditionUnknown
  | QuoteDiffers
  | AlreadyWithdrawn
  | AlreadyDeleted
  | MaterialUnknown
  | FileBeingDestroyed
  | EntryUnknown
  | EntryFinal
  | MaterialUnlawful
  | BytesUnknown
  | NumbersUnsure
  | SignerNotOwner;

/** A verified entry that nothing now published stands against. Made only by `clearEntry`, and good only in the run that
 *  made it. */
export type ClearedEntry = Branded<object, "ClearedEntry">;

/** What the caller knows of an entry and its text doesn't say, for this package's own judging and never for a
 *  reader: `brings`, the id of the document whose captured copy the entry states, carried or not, or `null` where it
 *  states none, as a receipt doesn't. It is kept with the entry as it is placed. A document not given where the text
 *  states a copy, and one given where it states none, are defects and throw. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type EntryFacts = { readonly brings: Id<string> | null };

/** Takes the handle, a verified entry, whose session delivered it and what its text doesn't say, and returns the entry
 *  cleared, or refuses with what would refuse it at the commit, storing nothing. Its file, if it carries one, is carried
 *  only once it is cleared. What is given here goes with the entry to its commit. An entry already placed with this text
 *  is cleared, and what was given with it then stays. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const clearEntry: (
  docket: PublicDocket,
  entry: VerifiedEntry,
  delivered: Delivered,
  facts: EntryFacts,
) => Outcome<ClearedEntry, EntryRefusal, RefusalDetail> = clearEntryImpl;

/** Where a document that a deletion names stands under a fingerprint that the entry doesn't give: that fingerprint, and
 *  the editions the entry concerns that state it so, from which the deletion takes it too. The digest of an archive
 *  that goes with it, though it came with another document, is given likewise. Once the entry is placed, anyone can see
 *  by the stamps that the fingerprints are of one document. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OtherForm = { readonly material: Sha256Hex; readonly editions: readonly EditionRef[] };

/** What an entry would do if it were placed as things stand: the editions it would stamp, each that a withdrawal
 *  concerns, or, for a document's deletion, each of these that carries it, and none for any other entry; and, for a
 *  document's deletion, the other forms of what it names, so that the owner is told of what goes beyond what they
 *  named. */
export type EntryForeseen = {
  readonly stamps: readonly EditionRef[];
  readonly otherForms: readonly OtherForm[];
};

/** Takes the handle, an entry nobody has signed yet, the member who would sign it and what its text doesn't say, and
 *  returns what it would do, or
 *  refuses with what `verifyDocketEntry` would refuse its form with, or `clearEntry` the entry, storing nothing. By it an
 *  owner is told of both before they sign. It is internal: a refusal may tell that two fingerprints are of one
 *  document. */
export const foreseeEntry: (
  docket: PublicDocket,
  entry: DocketEntry,
  signer: Actor,
  facts: EntryFacts,
) => Outcome<
  EntryForeseen,
  EntryMalformed | TeamDiffers | CaseUnknown | EntryRefusal,
  RefusalDetail & { readonly at?: string | null }
> = foreseeEntryImpl;

/** Takes the handle and an entry ready to commit, and places it on the case's public docket in one commit with every
 *  stamp it puts on an edition, or refuses and stores nothing. A withdrawal stamps the edition it names, or each
 *  through the one it names, and never one published later; but none that this copy lacks (`NumbersStand`). A deletion
 *  of a document stamps each edition it concerns that carries the document, and no read gives a file of it there; that
 *  of an entry's copy stamps nothing. What went is destroyed after, by `slice/publication`, whose `armCaseFiles` the
 *  caller then calls. A file that another edition or entry carries stays there, and stays readable: `whereIs` of
 *  `slice/publication` says beforehand where else each is, and there it is deleted by an entry of its own. No signed
 *  edition changes otherwise. An entry already placed with this text is answered as it stands. It waits for nothing,
 *  and all that `clearEntry` judged is judged again, the project's owners included. The moves are written in the same
 *  commit, by the slot (`EditionsAsked`). */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const appendDocketEntry: (
  docket: PublicDocket,
  entry: ReadyEntry,
) => Outcome<
  { readonly entry: number; readonly publishedAt: Instant; readonly placed: "now" | "before" },
  EntryRefusal,
  RefusalDetail
> = appendDocketEntryImpl;

/** Takes the handle, the entry that deleted a document or a copy as unlawful to hold and the member who lets it in
 *  again, an owner of the project whose case that entry is on, and lifts the refusal of what that entry deleted
 *  (`MaterialUnlawful`), or refuses; an entry that deleted nothing so is unknown. Another deletion for the same
 *  document refuses it still. The reason isn't given here: the caller records it first, where members read it, so
 *  that a stop between leaves a reason and nothing let in. The same again is accepted. It brings back nothing that
 *  was deleted. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const letInAgain: (
  docket: PublicDocket,
  by: EntryRef,
  owner: Actor,
) => Outcome<true, EntryUnknown | SignerNotOwner> = letInAgainImpl;

/** A docket entry as anyone is pointed to it: the case and the entry's number. */
export type EntryRef = CaseEntryRef;

/** Takes the handle and the id of a document or observation, and returns the earliest entry that deleted it, or one
 *  of the same bytes, or one that it is an archive of, as unlawful to hold, where no owner has let that in again, or `null`. By it an edition and an
 *  entry are refused `material_unlawful`. Internal: no reader is told that the document given is the one deleted. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const unlawfulOver: (docket: PublicDocket, document: Id<string>) => EntryRef | null = unlawfulOverImpl;

/** What an entry of the case's docket stamped on an edition, linked to it. A withdrawal's gives its reason. That of a
 *  document deleted from the edition says which, by the fingerprint the edition states of it, or by the digest of a
 *  file that held it and went as another thing's, an archive that came with another document above all; on what ground;
 *  and why. Neither changes what the edition concludes, even where what went supported it. A stamp stands beside the
 *  edition, and none is ever removed. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Stamp = { readonly at: Instant; readonly entry: number; readonly reason: string } & (
  | { readonly is: "withdrawn" }
  | { readonly is: "document_deleted"; readonly ground: DeletionGround["is"]; readonly material: Sha256Hex }
);

/** How an edition stands: the newest edition, where there is a newer; whether it is withdrawn; and its stamps, oldest
 *  first. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export type EditionStanding = {
  readonly newest: number | null;
  readonly withdrawn: boolean;
  readonly stamps: readonly Stamp[];
};

// ---- reading the docket ----

/** A public entry: its number and day; its kind; its text's digest, the key it is signed by, when it was placed, and
 *  whether its signer's own session delivered it; the entry that took it back, or `null`; the entry by which the
 *  copy it carried was deleted for cause, or `null`; and its text, facts and signature. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type PublishedEntry = {
  readonly entry: number;
  readonly date: EntryDay;
  readonly kind: EntryBody["kind"];
  readonly sha256: Sha256Hex;
  readonly key: SshPublicKey;
  readonly publishedAt: Instant;
  readonly delivered: Delivered;
  readonly takenBack: { readonly by: number; readonly date: EntryDay } | null;
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  readonly copyDeleted: { readonly by: number; readonly date: EntryDay } | null;
  readonly says: { readonly text: string; readonly entry: DocketEntry; readonly signature: string };
};

/** Takes the handle, a case and an entry's number, and returns that entry, as a stamp, a move or another entry
 *  points to it, or refuses one the docket does not have. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const docketEntryAt: (
  docket: PublicDocket,
  of: Id<"CASE">,
  entry: number,
) => Outcome<PublishedEntry, CaseUnknown | EntryUnknown> = docketEntryAtImpl;

/** Takes the handle and an entry, and returns the entry held here that takes it back, with its day, or `null` for none.
 *  It answers of an entry that a copy put back lacks too, whose number the one that takes it back has. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const takenBackBy: (
  docket: PublicDocket,
  at: EntryRef,
) => { readonly by: number; readonly date: EntryDay } | null = takenBackByImpl;

/** Takes the handle, a case, a position and a limit, and returns a page of its public docket, oldest first, or refuses a case
 *  not published. An empty first page says that nothing is on it yet. */
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const docketOf: (
  docket: PublicDocket,
  of: Id<"CASE">,
  after: PublishedPosition | null,
  limit: number,
) => Outcome<PublishedPage<PublishedEntry>, CaseUnknown> = docketOfImpl;

/** Takes a case and a text that came back from outside, and returns the position it is in that case's docket, as
 *  `docketOf` takes it, or refuses it. It judges the form alone and looks nothing up, as `readPosition` of
 *  `slice/publication` does. Pure, and never throws. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const readDocketPosition: (of: Id<"CASE">, text: string) => Outcome<PublishedPosition, PositionUnknown> =
  readDocketPositionImpl;

/** Takes the handle and the entry that granted standing, and returns the entry that ended the grant, with its day,
 *  or `null` while it stands, or refuses an entry that is no grant. The first that ended it counts. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const endOfGrant: (
  docket: PublicDocket,
  grant: EntryRef,
) => Outcome<{ readonly by: EntryRef; readonly on: EntryDay } | null, EntryUnknown> = endOfGrantImpl;

// ---- what the published editions ask of the docket ----

/** What an edition or an entry brings, for the docket to judge: each document it states, by its id and fingerprint,
 *  and whether that is a sealed one; and the digests of the files it carries and of the texts it signs beside its
 *  own. */
export type ActBrings = {
  readonly documents: readonly {
    readonly document: Id<string>;
    readonly material: Sha256Hex;
    readonly sealed: boolean;
  }[];
  readonly files: readonly Sha256Hex[];
};

/** Takes the handle and what an act brings, and returns everything a deletion as unlawful to hold has against it, each
 *  once, in the order given and the files first; none where nothing has. A file it carries is judged as an archive too,
 *  by what the record knows it to hold. Every edition and entry is judged by it, before it is signed, as it is cleared
 *  and in its commit, so that nothing else judges which document was deleted. Internal: it gives the entry that deleted
 *  it and what the act itself states, never by which other fingerprint or document it went. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const barsOver: (
  docket: PublicDocket,
  brings: ActBrings,
) => readonly Refused<MaterialUnlawful | BytesUnknown, RefusalDetail>[] = barsOverImpl;

/** Takes the handle, the transaction that publishes an edition and the documents it states, and keeps of which bytes
 *  each is, and which archives hold them: by its fingerprint where that is the plain one, and else as the record
 *  says it then, or as was kept before. The same is kept of each of those archives. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const keepBytes: (docket: PublicDocket, tx: Transaction, documents: ActBrings["documents"]) => void =
  keepBytesImpl;

/** Takes the handle and the transaction in which a case's id is drawn, and keeps that its numbers are sure. */
export const startNumbers: (docket: PublicDocket, tx: Transaction, of: Id<"CASE">) => void = startNumbersImpl;

/** Takes the handle and a published edition, and returns how it stands. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const editionStanding: (docket: PublicDocket, at: EditionRef) => EditionStanding = editionStandingImpl;

/** One entry of which a digest is a file: its text, or the captured copy it carries; the size; and, of a
 *  copy deleted, the entry that deleted it. */
export type EntryFile = {
  readonly docket: EntryRef;
  readonly as: "entry" | "captured_copy";
  readonly bytes: number;
  readonly deletedBy: EntryRef | null;
};

/** Takes the handle and a digest, and returns every entry of which it is the text or the carried copy, oldest first,
 *  a copy deleted since among them. */
export const entriesCarrying: (docket: PublicDocket, sha256: Sha256Hex) => readonly EntryFile[] = entriesCarryingImpl;

/** Takes the handle and a digest, and returns the entry's text of that digest, or `null`. It is for
 *  `readPublishedFile` of `slice/publication` alone, the one way by which a file's bytes leave. */
export const entryTextOf: (docket: PublicDocket, sha256: Sha256Hex) => string | null = entryTextOfImpl;

/** Takes the handle, a document, the entry to go on after, `null` for the start, and a limit, and returns the
 *  entries that bring that document, oldest first, each with the fingerprint it states and the file it carries there
 *  now, or `null`. Internal: no reader is told of which document an entry is. */
export const entriesStating: (
  docket: PublicDocket,
  document: Id<string>,
  after: EntryRef | null,
  limit: number,
) => readonly { readonly docket: EntryRef; readonly material: Sha256Hex; readonly file: Sha256Hex | null }[] =
  entriesStatingImpl;

/** Takes the handle and an entry, and returns the document it brings, whether that went from it or from the record
 *  since, or `null` for one that brings none or isn't there. It is kept with the entry, so a team's copy put back that
 *  has the entry tells it. Internal, as `entriesStating` is. */
export const documentBroughtBy: (docket: PublicDocket, at: EntryRef) => Id<string> | null = documentBroughtByImpl;

/** Takes the handle, documents, and digests of files that hold what they do, and returns what is the same by the rule
 *  that judges a deletion: every document published of the same bytes, those given among them; and every
 *  digest given, that of their bytes, and each archive that the record knows now to hold any of these. Internal: it
 *  says which fingerprints are of one document, so no reader is shown it. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const sameDocuments: (
  docket: PublicDocket,
  documents: readonly Id<string>[],
  files: readonly Sha256Hex[],
) => { readonly documents: readonly Id<string>[]; readonly files: readonly Sha256Hex[] } = sameDocumentsImpl;

/** Takes the handle and documents, and returns every case with an entry that brings one of them, or another of the
 *  same bytes, carried or not, and whose copy wasn't deleted. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const casesBringing: (docket: PublicDocket, documents: readonly Id<string>[]) => readonly Id<"CASE">[] =
  casesBringingImpl;

/** Takes the handle and returns every key that signed an entry, each once. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const entryKeys: (docket: PublicDocket) => readonly SshPublicKey[] = entryKeysImpl;

/** Takes a cleared entry, with the handle where whoever asks is to act on it, and returns the digest of the one file it
 *  carries, or `null`. An entry that the docket given did not clear is a defect and throws. */
export const fileOfEntry: (entry: ClearedEntry, docket?: PublicDocket) => Sha256Hex | null = fileOfEntryImpl;
