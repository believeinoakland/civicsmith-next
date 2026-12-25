// The contract of `slice/public-docket`: what happened to a published case. It holds each case's public docket and all
// that an entry of it does: the entries, by their signed texts, and their one format; the stamps an entry puts on an
// edition; what a court's order withholds, and when that ended; which documents an order names; what was deleted as
// unlawful to hold, and what an owner let in again; and how the numbers of a case stand in a copy put back. The
// published editions, their files and the feed of what moved are `slice/publication`'s, which stands above and is
// asked by one slot alone (`EditionsAsked`).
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
// By that alone it is judged here, for entries and editions alike, whether an order names a document and whether one
// was deleted as unlawful to hold.
//
// **What no signature covers.** Whose session delivered an entry; which document an entry brings; which bytes a
// document published is of, and which archives hold them; that an owner let something in again; and what an owner said
// of the numbers of a case in a copy put back. The first is shown, and of the last how the numbers stand. The others
// are each kept in one table and travel in a copy, and no read for readers gives them: so none says that two
// fingerprints are one document. What an order withholds, or a document's deletion
// takes, can show it all the same, since each edition says what went from it and by which entry, and an owner is told so
// before they sign (`OtherForm`). No draft, name or handle of a member, or source is ever given here.
//
// **Who may ask.** A read here takes no caller: it answers a stranger as it answers a member, and withholds what an
// order withholds. One whose comment says that it is internal does not withhold: it serves the packages that judge by
// the record, and is shown to no reader as it stands.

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
import type { CaseFormat } from "@civicsmith/slice-case-document";
import type { EntryRef as CaseEntryRef, OrderRef as CaseOrderRef, Travels } from "@civicsmith/slice-case-facts";
import { fileOfEntry as fileOfEntryImpl } from "./src/crossing.ts";
import {
  casesBringing as casesBringingImpl,
  docketEntryAt as docketEntryAtImpl,
  docketOf as docketOfImpl,
  endOfGrant as endOfGrantImpl,
  entriesCarrying as entriesCarryingImpl,
  entriesStating as entriesStatingImpl,
  entryKeys as entryKeysImpl,
  entryTextOf as entryTextOfImpl,
  nextDocketEntry as nextDocketEntryImpl,
} from "./src/docket.ts";
import {
  barsOver as barsOverImpl,
  keepBytes as keepBytesImpl,
  letInAgain as letInAgainImpl,
  orderOver as orderOverImpl,
  sameDocuments as sameDocumentsImpl,
  unlawfulOver as unlawfulOverImpl,
} from "./src/documents.ts";
import {
  DOCKET_ENTRY_MAX as DOCKET_ENTRY_MAXImpl,
  DOCKET_FORMAT as DOCKET_FORMATImpl,
  readDocketEntry as readDocketEntryImpl,
  WITHDRAWN_RESPONSE as WITHDRAWN_RESPONSEImpl,
  writeDocketEntry as writeDocketEntryImpl,
} from "./src/entry-format.ts";
import {
  numbersOf as numbersOfImpl,
  putBackAt as putBackAtImpl,
  settleNumbers as settleNumbersImpl,
  startNumbers as startNumbersImpl,
} from "./src/numbers.ts";
import {
  anyFindingWithheld as anyFindingWithheldImpl,
  deletionsOf as deletionsOfImpl,
  editionStanding as editionStandingImpl,
  orderOverFiles as orderOverFilesImpl,
  withheldIn as withheldInImpl,
} from "./src/orders.ts";
import {
  appendDocketEntry as appendDocketEntryImpl,
  clearEntry as clearEntryImpl,
  foreseeEntry as foreseeEntryImpl,
  readyEntry as readyEntryImpl,
  withholdArchives as withholdArchivesImpl,
} from "./src/placing.ts";
import { readDocketPosition as readDocketPositionImpl } from "./src/positions.ts";
import { PUBLIC_DOCKET_READINGS as PUBLIC_DOCKET_READINGSImpl } from "./src/readings.ts";
import { publicDocketRebuild as publicDocketRebuildImpl } from "./src/rebuild.ts";
import { registerEditions as registerEditionsImpl, startPublicDocket as startPublicDocketImpl } from "./src/start.ts";
import { PUBLIC_DOCKET_PACKAGE as PUBLIC_DOCKET_PACKAGEImpl } from "./src/tables.ts";
import { verifyDocketEntry as verifyDocketEntryImpl } from "./src/verify.ts";

// ---- starting ----

/** What the public docket declares to the store and to ops: its name, the published scope, its tables and its
 *  dependencies. It has no id kind, no consumer and no op, and no row of it is ever removed. Each table is exported,
 *  save the words of the entries, which are made again from their texts and travel as that rule. */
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
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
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

/** Takes the handle, and returns what the docket does over its own tables once a team's copy is put back: the words
 *  of each entry are read again from its text; and, first, it is written that a copy was put back, from which
 *  instant the numbers of every case are to be compared (`NumbersStand`). The composition root registers it with the
 *  package that puts a copy back. */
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

/** The edition was published and has since been deleted for cause; the detail's `order` is the docket entry that deleted
 *  it and says why. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type EditionDeleted = "edition_deleted";

/** The text is not a position in that list. */
export type PositionUnknown = "position_unknown";

/** One page of a list: its items, and the position to read the next page after, or `null` when none remain. A read
 *  takes a position (`null` for the start) and a limit, and gives at most the limit, and at most 200 items; a limit
 *  that is not a positive whole number gives none. A position of another list is a defect and throws, so one from
 *  outside goes through the list's own reader first, a docket's through `readDocketPosition`. */
export type PublishedPage<T> = { readonly items: readonly T[]; readonly next: PublishedPosition | null };

// ---- what is asked of the published editions ----

/** A published case, as the docket needs it: its project; the instant each of its editions was published, from the
 *  first, so that an edition's number is its place counted from one; and the digest of the newest one's signed text.
 *  An edition since deleted is among them. */
export type CaseHeld = {
  readonly project: Id<string>;
  readonly newest: Sha256Hex;
  readonly publishedAt: readonly [Instant, ...Instant[]];
};

/** One statement of a document by an edition: the document's id, the fingerprint stated of it, and the edition. */
export type DocumentStated = { readonly document: Id<string>; readonly material: Sha256Hex; readonly at: EditionRef };

/** One part of an order, for the editions to say what it reaches in them: the case on whose docket the order is; the
 *  editions its entry concerns; the part; the documents it names, already found, those of the same bytes among them;
 *  and every fingerprint the docket's entries state of these, with the one the part gives. */
export type OrderPartAsked = {
  readonly case: Id<"CASE">;
  readonly concerned: readonly number[];
  readonly part: OrderedPart;
  readonly documents: readonly Id<string>[];
  readonly materials: readonly Sha256Hex[];
};

/** One thing a part reaches in an edition that stands, of whatever case: the whole edition; its text; a field of it,
 *  by its path; or a file it carries. `namesFinding` says whether what is reached names a question as a finding of
 *  it. */
export type EditionReached = { readonly in: EditionRef; readonly namesFinding: boolean } & (
  | { readonly reached: "edition" | "text" }
  | { readonly reached: "field"; readonly at: string }
  | { readonly reached: "file"; readonly sha256: Sha256Hex }
);

/** All that a part reaches in the editions, as `OrderedPart` says of each kind of part, the next edition's
 *  restatement and the same words in another case among it: `matched`, whether the case has the part in an edition
 *  that stands, among those concerned where the part names one (of an `entry`, always; of an `edition`, though it is
 *  deleted, since the next one may say its words again); what is reached; the files withheld wherever they are carried, by digest; and the words withheld wherever they are the whole of a field, as
 *  they are written. Of an `entry` it is the files of the documents it names. A part not matched in any edition may
 *  still have others reached. */
export type EditionsReached = {
  readonly matched: boolean;
  readonly reached: readonly EditionReached[];
  readonly files: readonly Sha256Hex[];
  readonly words: readonly string[];
};

/** A published file as the store had it when it was asked: its size, and how many removals of it had ended by then. */
export type StoredFileAsked = { readonly bytes: number; readonly removals: number };

/** A deletion as its entry places it, for `slice/publication` to carry out: the entry, the ground, the key it is
 *  signed by, and what goes: an edition whole; a document, in each of some editions, by each fingerprint that edition
 *  states of it, and by the digest of each file that holds it there beside, an archive that came with another document
 *  or is a document there itself above all; or the copy an entry carries. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionPlaced = { readonly by: EntryRef; readonly ground: DeletionGround; readonly key: SshPublicKey } & (
  | { readonly deletes: "edition"; readonly at: EditionRef }
  | {
      readonly deletes: "document";
      readonly from: readonly { readonly at: EditionRef; readonly material: Sha256Hex }[];
    }
  | { readonly deletes: "copy"; readonly entry: EntryRef; readonly file: Sha256Hex }
);

/** What an entry moves in the published record: that it was placed, whatever its kind; and, for each edition it
 *  reaches, of whatever case, that the edition was withdrawn or deleted, that a document was deleted from it, or
 *  that an order began or ended its hold on something of it. */
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type EntryMove = { readonly case: Id<"CASE">; readonly at: Instant } & (
  | {
      readonly happened: "withdrawn" | "deleted" | "document_deleted";
      readonly edition: number;
      readonly entry: number;
    }
  | {
      readonly happened: "ordered";
      readonly edition: number;
      readonly by: OrderRef;
      readonly effect: CourtOrder["effect"];
    }
  | { readonly happened: "entry_placed"; readonly entry: number; readonly kind: EntryBody["kind"] }
);

/** What the docket asks of the published editions, by the one slot that `slice/publication` fills. For every
 *  question:
 *
 *  - *When.* As an entry is judged: cleared, foreseen, and again in the commit that places it, there in that
 *    commit's own transaction, which both packages share. `caseHeld` is asked by the reads here too. Everything
 *    asked is read again each time: no answer is kept but what an order reaches, once, with the order, and with an
 *    archive learned of later (`withholdArchives`), which asks `carrying` and tells `written` too.
 *  - *Waiting.* Each answers at once, but `askFile`, which asks the file store. It is waited for as an entry is made
 *    ready, in no transaction.
 *  - *Nothing but `written` writes.* The others change nothing, and none calls the docket back but by its reads.
 *  - *What is answered* is whatever an order withholds, so nothing of it is shown to a reader as it stands. Of an
 *    edition deleted nothing it said is given: only when it was published, and which documents it stated and by
 *    what.
 *  - *Before the slot is filled* whatever needs an answer throws, since an answer that nothing is reached would show
 *    what a court withheld.
 *  - *A throw,* in the slot or beside it, undoes the whole commit: no entry, stamp or hold is written, and no move,
 *    nothing is forgotten and nothing is owed. As an entry is cleared, foreseen or made ready, nothing was written.
 *
 *  The questions:
 *
 *  - `caseHeld`: a case as `CaseHeld` has it, or `null` where nothing of it is published.
 *  - `whatChanged`: an edition's statement of what changed, sentence by sentence as signed, and the format of its
 *    text; or `null` for one not published, or deleted. Here each sentence an order withholds is then replaced.
 *  - `documentsStated`: every statement of a document, by any edition of any case and by one deleted since, oldest
 *    first: those by one of some fingerprints; those of some documents; or those of an edition whose file at a path is
 *    a document's own original, its copy or its text, and none for any other path.
 *  - `documentFiles`: every file by which an edition carries a document, by the fingerprint it states of it: its
 *    original, its copy, its text and each container it came in; none where it states no such document or carried
 *    nothing of it. An edition deleted since, or one the document was deleted from, answers as it did, and one it
 *    was deleted from gives each other file that went with it too. A text without a word is no document's.
 *  - `reached`: what one part of an order reaches in the editions, as they stand.
 *  - `carrying`: for each of some files, in the order given, every edition that stands and carries it, in its case
 *    file, as its manifest or as an archive, and from which it was not deleted.
 *  - `askFile`: the file as the store of published files has it, or a refusal.
 *  - `isGoing`: whether a file is being destroyed or dropped, or was since it was asked, `null` where it wasn't.
 *  - `written`: told once in the commit, last of all, what the entry moved and what it deletes, or `null`. It writes
 *    each move after what the move tells of, forgets the words of an edition deleted whole, and writes what is owed
 *    to be destroyed, which its consumer then destroys. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:rmtktn — The consequences of a change are written before the record of the change
export type EditionsAsked = {
  readonly caseHeld: (of: Id<"CASE">) => CaseHeld | null;
  readonly whatChanged: (at: EditionRef) => { readonly says: readonly string[]; readonly format: CaseFormat } | null;
  readonly documentsStated: (
    by:
      | { readonly materials: readonly Sha256Hex[] }
      | { readonly documents: readonly Id<string>[] }
      | { readonly at: EditionRef; readonly path: string },
  ) => readonly DocumentStated[];
  readonly documentFiles: (at: EditionRef, material: Sha256Hex) => readonly Sha256Hex[];
  readonly reached: (part: OrderPartAsked) => EditionsReached;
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

/** The act brings a document that a court order that stands names, by whichever part and under whichever
 *  fingerprint, or one of the same bytes, an archive that holds one, or a file or a fingerprint that such an order
 *  withholds. The detail names the fingerprint or the file as the act states it (`file`), and the order. An entry
 *  that states a document without carrying it is refused too, but for a court order that goes without its copy,
 *  which waits for no other. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type MaterialUnderOrder = "material_under_order";

/** The act brings a document, under whichever fingerprint, or one of the same bytes, an archive that holds one, or a
 *  file that went with it, that was deleted from an edition or an entry as unlawful to hold, and no owner has let it
 *  in again (`letInAgain`). The detail names it as the act states it (`file`), and the entry that deleted it
 *  (`order`). A court order that goes without its copy is not refused so. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type MaterialUnlawful = "material_unlawful";

/** The act states a document by a sealed fingerprint, and neither the record nor what was published before says of
 *  which bytes it is: the team holds it no more. Whether an order names those bytes can't be told, so it isn't
 *  published; the detail names the fingerprint (`file`). A court order that goes without its copy is not refused so,
 *  since none of its bytes are published. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type BytesUnknown = "bytes_unknown";

/** The act says again words that a court order withholds, the order it places itself included; the detail gives the path
 *  of the first field that does, and the order. Words are matched as `OrderedPart` says. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type WordsUnderOrder = "words_under_order";

/** A file the act would carry went with something deleted and isn't yet destroyed, or was destroyed, or dropped
 *  since nothing named it (`dropCarried` of `slice/publication`), while the act was under way; the detail names it.
 *  The act is cleared again shortly, and carries it anew. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type FileBeingDestroyed = "file_being_destroyed";

/** What a refusal of an act names, where its code says so. */
export type RefusalDetail = {
  readonly finding?: string;
  readonly file?: Sha256Hex;
  readonly at?: string;
  readonly part?: number;
  readonly order?: OrderRef;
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
 *    published. What it says of a lost one is taken as its owner says it, since nobody here can look: a part of an
 *    order that is found nowhere here is accepted, and withholds whatever of it is brought later. There is no such
 *    edition here to stamp, to move or to delete, and an entry that would delete one or quote what changed in it is
 *    refused `edition_unknown`. An edition is numbered only where the last found is the last held: another would
 *    have to state one that nobody here can read, and the team begins a new case.
 *
 *  What a lost entry did is not known here. So a copy put back shows again what an order withheld, or a deletion
 *  took, by an entry it lacks, until an owner has settled the case's numbers (`settleNumbers`) and the order or the
 *  deletion is placed again by an entry, which nothing else delays. Whoever shows a case that isn't `sure` says that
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

/** The published store does not hold a file the act carries; the detail names its digest. */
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

/** The captured copy of what an entry brings from outside the team: its fingerprint; where it came from; the grade of its
 *  capture, or `null` where the way it came earns none; and its copy in a public archive, or `null` where none is held, and
 *  always for a court order that goes without its copy, which that one would show: a text that states one is malformed.
 *  `carried` says whether a file is published with the entry: the captured copy, whole, or, where `copy` is not `null`,
 *  that copy made of it, by its own digest, the captured one staying with the team. The fingerprint is the captured
 *  copy's own digest, or, where `sealed`, `slice/case-facts`' `sealedFingerprint` of it, the same that a case states
 *  of the same document. It is sealed where the copy carried is another file, since the plain one would let what a copy
 *  leaves out be found by trying; where the captured copy itself is carried it is plain. Where nothing is carried it is
 *  sealed of every document that a case would state by a sealed one alone (`slice/case-facts`' `Material`), and else
 *  plain. So one carried with `copy` `null` is said to be as it was captured, and not to be cleaned. That a copy leaves
 *  out what it is said to, and that a fingerprint stated alone and plain need not be sealed, is the signer's word, and
 *  for whoever has the entry placed to judge: the form is all that is judged here. An entry that brings nothing from
 *  outside has none: its own signed text is what is captured, and its origin the team. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:yz1ber — There are no confidential docket entries
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type EntryCapture = {
  readonly sha256: Sha256Hex;
  readonly sealed: boolean;
  readonly copy: EntryCopy | null;
  readonly origin: string;
  readonly grade: GradeLetter | null;
  readonly archived: string | null;
  readonly carried: boolean;
};

/** What somebody outside the team sent to the docket: it goes as it came, and no copy is made of it. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type CapturedAsSent = EntryCapture & {
  readonly sealed: false;
  readonly copy: null;
  readonly carried: true;
};

/** A day of the calendar, `YYYY-MM-DD`. A text that writes any other is not a docket entry. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type EntryDay = string;

/** A part of a case or of its docket that a court order names, by where it is and never by what it says. The order
 *  withholds it, from its own commit until it is ended, wherever the published record has it, in other editions and
 *  other cases too.
 *
 *  A part that names a document names it in each form. One document may stand under two fingerprints, sealed where a
 *  copy of it travels and plain where it went as it was sent, or be brought in twice as documents of the same bytes,
 *  and the order withholds each, in every edition and entry that has it, and refuses both to whatever is published
 *  while it stands. An archive that the record knows the document was cut from is withheld and refused with it,
 *  though it is carried with another document; one the record learns of later is refused from then on, and withheld
 *  where it is published already at the next firing (`withholdArchives`). An entry that carries a file withheld is
 *  withheld whole, since it has no part that could be left out. The part goes on naming the document though the edition
 *  or the copy it was named by is deleted. A redacted copy that the team keeps as a document of its own is named by itself, and so is a
 *  file cut from a document and filed as one, such as a register's, whose rows an edition may print. One entry alone
 *  may be placed that states such a document, the order's own or a later order's that goes without its copy
 *  (`MaterialUnderOrder`), and this one leaves it readable: no order is complied with silently. It shows the
 *  document's fingerprint, its origin and its grade as that entry gives them, and neither the document nor where a
 *  copy of it is.
 *
 *  - `edition`: each edition its entry concerns, whole; and what the next edition says of it, which is its title and
 *    each finding's claim, role and strength again. What another edition carries or says of its own stays there;
 *  - `material`: one document or observation, by the fingerprint a text states of it, or, of what a docket entry
 *    brings, by the digest of the file it carries too, which stands for the fingerprint stated there: every file of
 *    it; each entry that brings it, whole; and in every signed text of an edition all that is said of it but its id
 *    and digest, the passages quoted from it, the timeline's items and a contradiction's side taken from it, each
 *    sentence that cites it, or a leg on it, and quotes it, and what a determination or an outcome states that is
 *    shown by it, or by a leg on it, and by nothing else the case carries, or that quotes it; and each table or
 *    figure a calculation was given from it, which holds its words again, with a workbook that is given one. A
 *    calculation's results are its own, and are named as a part of their own. The words so withheld are withheld too
 *    wherever they are the whole of a field, as a `field`'s are, but for what the case's list of documents says of
 *    it (its title, where it came from, whose hands it was in), which may be as true of another document;
 *  - `file`: one file of an edition's case file, by its path. Where that is a document's original, the copy carried
 *    in its place or its extracted text, it names the document: its original, its copy, its extracted text and a
 *    container it came in are withheld in each form, and each entry that brings it, whole. What is quoted from it
 *    and said of it stays, and is withheld where it is named as a `material`. The path of anything else names those
 *    bytes alone. That of the signed text is the edition's whole text, and what the next edition says of it goes
 *    with it, as an `edition`'s does;
 *  - `field`: one field of an edition's case document with all beneath it, by its path, as `CaseMalformed`'s detail
 *    writes one. Where it holds words somebody wrote, the same words are withheld wherever they are the whole of a
 *    field: a claim stated in the next edition, in what that edition says of this one, in another case that names
 *    the finding, or in a docket entry's quotation. An id, a digest, a date, a number, a letter, a label and a word
 *    of a closed set are not such words. A finding's role or strength is withheld too in what the next edition says
 *    of this one, since it is the same statement made again;
 *  - `entry`: one entry of the case's docket: its text, its captured copy, and the reason it put on a stamp; and the
 *    document it states, carried or not, as a `file` names one.
 *
 *  An `edition` and a `field` name no document. The same thing said in other words, or within a longer text, or in
 *  an archive the record doesn't know to hold it, is not found, and is named as a part of its own. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OrderedPart =
  | { readonly part: "edition" }
  | { readonly part: "material"; readonly material: Sha256Hex }
  | { readonly part: "file"; readonly edition: number; readonly path: string }
  | { readonly part: "field"; readonly edition: number; readonly at: string }
  | { readonly part: "entry"; readonly entry: number };

/** What a court order may require of parts: that they be removed, redacted or sealed, whose bytes are withheld and
 *  kept; or deleted. An order to delete withholds them at once as the others do, and nothing more by itself: it is
 *  the ground on which an owner then deletes what it names, by an entry of theirs (`DeletionGround`). */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderEffect = "remove" | "redact" | "seal" | "delete";

/** What a court order requires: that parts be withheld, or deleted; or that an earlier order's hold on parts end,
 *  named by that order's entry, with the parts it ends for, or `null` for all of them. Until an order is ended so,
 *  it stands. What was deleted under an order is not brought back by its end. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export type CourtOrder =
  | { readonly effect: OrderEffect; readonly parts: readonly [OrderedPart, ...OrderedPart[]] }
  | {
      readonly effect: "unseal";
      readonly order: number;
      readonly parts: readonly [OrderedPart, ...OrderedPart[]] | null;
    };

/** Why something published is deleted. There are two grounds and no other. A court order that stands requires it,
 *  named by the docket entry that names the order, with the effect `delete` on a part that names it: an edition, by
 *  the part `edition` alone, on its own case's docket; a document, by a part that names that document; an entry's
 *  copy, by a part that names that entry, the document it brings or those bytes. Or the material is unlawful to
 *  possess, which is the owner's judgment and needs no order: that is a ground for a document or a copy, and never
 *  for an edition. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionGround =
  { readonly is: "court_order"; readonly order: OrderRef } | { readonly is: "unlawful_to_hold" };

/** The format's own words for a response withdrawn before it was listed. They draw no conclusion, and are part of
 *  what is signed. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export const WITHDRAWN_RESPONSE: "A response to this case was sent to its docket and was withdrawn before it was listed." =
  WITHDRAWN_RESPONSEImpl;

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
    }
  /** Something said elsewhere: where it is, its archived copy, and a summary in the team's words; never the article. */
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  | {
      readonly kind: "reaction";
      readonly shelf: "reactions";
      readonly from: EntryFrom;
      readonly received: EntryDay;
      readonly captured: EntryCapture & { readonly copy: null; readonly archived: string; readonly carried: false };
      readonly summary: string;
    }
  /** A reply received that names a private person, or gives a home address or a telephone number that is not to be
   *  public: that it came, from whom and why its text is not shown. It states no digest or origin of the reply
   *  either, which stay in the team's record. */
  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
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
  /** A newer edition, with its statement of what changed, sentence for sentence; in place of a sentence an order
   *  withholds stand the format's own words for that order, `slice/case-document`'s `orderedWords`. */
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
  /** The edition the entry concerns is deleted from the team's own copy, whole, for the order named and this reason,
   *  for anyone to read. It says that the edition was published. It reaches no copy that anyone else holds: whoever
   *  has the case file can still check it, and the interface says so to the owner before they sign. */
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  | {
      readonly kind: "deletion";
      readonly shelf: "listed";
      readonly ground: Extract<DeletionGround, { is: "court_order" }>;
      readonly reason: string;
    }
  /** One document, named by the fingerprint that one of the editions the entry concerns states of it, is deleted
   *  from each of these that carries it, under whichever fingerprint, on this ground and for this reason, for anyone
   *  to read. The editions stay, with a stamp that says so. The document goes, and it alone: its original, its copy,
   *  its text, though another document there reads word for word alike, each container it came in, each archive the
   *  record knows to hold it, which an edition may carry with another document or as one, and what was made from it
   *  for a calculation: each input read from it, and a workbook that holds one. Where no edition it concerns states
   *  the document, and one carries such an archive, the archive's digest names it, and the archive goes. What the
   *  edition's own signed text says of it stays, or an order withholds it. It reaches no copy that anyone else holds. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  | {
      readonly kind: "document_deletion";
      readonly shelf: "listed";
      readonly material: Sha256Hex;
      readonly ground: DeletionGround;
      readonly reason: string;
    }
  /** The captured copy that an earlier entry of this docket carries is deleted from the team's own copy, on this
   *  ground and for this reason, for anyone to read. That entry itself stays whole: its text, its number, the stamps
   *  it put and the hold of an order it names. */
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
  /** An earlier entry is taken back; it stays, marked. */
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | { readonly kind: "take_back"; readonly shelf: "listed"; readonly entry: number; readonly reason: string }
  /** A court order addressed to the team, as captured, and what it requires. */
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  | {
      readonly kind: "court_order";
      readonly shelf: "listed";
      readonly captured: EntryCapture;
      readonly order: CourtOrder;
      readonly says: string;
    };

/** One public docket entry, whole: the team; the case; the entry's number, from one; the digest of the entry before
 *  it, `null` for the first, so that one left out or altered shows; the edition it concerns, or, for a withdrawal,
 *  an order or a document's deletion alone, every edition from the first `through` the newest, stated by its number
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
      readonly body: Extract<EntryBody, { kind: "withdrawal" | "court_order" | "document_deletion" }>;
    }
  | {
      readonly edition: number;
      readonly body: Exclude<EntryBody, { kind: "withdrawal" | "court_order" | "document_deletion" }>;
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

/** What a new edition is quoted as saying is not that edition's statement of what changed, with the format's words in
 *  place of each sentence an order withholds. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type QuoteDiffers = "quote_differs";

/** No edition that a document's deletion concerns, and that stands, states a document by that fingerprint or carries
 *  an archive of that digest that came with one, or none carries anything of it: one stated by its fingerprint alone
 *  has nothing to delete. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type MaterialUnknown = "material_unknown";

/** The edition the entry would delete is deleted already, or the copy, or the document in every edition it concerns. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type AlreadyDeleted = "already_deleted";

/** Every edition the withdrawal names is already withdrawn. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
export type AlreadyWithdrawn = "already_withdrawn";

/** The case's docket has no such entry, or not one of the kind named: a grant, an order, an entry to take back, or one
 *  that carries a copy. */
export type EntryUnknown = "entry_unknown";

/** The entry cannot be taken back: a withdrawal, a deletion of any kind, a court order, a grant of standing or its
 *  end, another taking back, or one already taken back. A grant is ended by `standing_withdrawn`, which leaves what
 *  was submitted under it standing. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export type EntryFinal = "entry_final";

/** The order names a part the case, the edition or the docket does not have, a file or a field of an edition the
 *  entry does not concern or that is deleted, or a part the earlier order does not hold; but for what an entry says
 *  of a lost edition (`NumbersStand`); the detail gives its place among the order's parts. Or the order a deletion
 *  rests on is no ground for it now (`DeletionGround`). */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderUnmatched = "order_unmatched";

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
  | OrderUnmatched
  | MaterialUnderOrder
  | MaterialUnlawful
  | BytesUnknown
  | NumbersUnsure
  | WordsUnderOrder
  | SignerNotOwner;

/** A verified entry that nothing now published stands against. Made only by `clearEntry`, and good only in the run that
 *  made it. */
export type ClearedEntry = Branded<object, "ClearedEntry">;

/** What the caller knows of an entry and its text doesn't say, for this package's own judging and never for a
 *  reader: `brings`, the id of the document whose captured copy the entry states, carried or not, or `null` where it
 *  states none, as a receipt doesn't. It is kept with the entry as it is placed. A document not given where the text
 *  states a copy, and one given where it states none, are defects and throw. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
export type EntryFacts = { readonly brings: Id<string> | null };

/** Takes the handle, a verified entry, whose session delivered it and what its text doesn't say, and returns the entry
 *  cleared, or refuses with what would refuse it at the commit, storing nothing. Its file, if it carries one, is carried
 *  only once it is cleared. What is given here goes with the entry to its commit. An entry already placed with this text
 *  is cleared, and what was given with it then stays. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const clearEntry: (
  docket: PublicDocket,
  entry: VerifiedEntry,
  delivered: Delivered,
  facts: EntryFacts,
) => Outcome<ClearedEntry, EntryRefusal, RefusalDetail> = clearEntryImpl;

/** Where a document that an order or a document's deletion names stands under a fingerprint that the entry doesn't
 *  give: that fingerprint; the place among the order's parts of the first that names the document, `null` for a
 *  deletion; and the editions, but for those deleted, and the entries that state it so. What the part withholds of
 *  the document it withholds there too. A deletion takes it from the editions its entry concerns, which alone are
 *  given then, and from no entry; and the digest of an archive that goes with it, though it came with another
 *  document, is given likewise. Once the entry is placed, anyone can see by the stamps that the fingerprints are of
 *  one document. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OtherForm = {
  readonly material: Sha256Hex;
  readonly part: number | null;
  readonly editions: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
};

/** What an entry would do if it were placed as things stand: the editions it would stamp of its own case, each it
 *  concerns, or, for a document's deletion, each of these that carries it, and none for an order that ends an earlier
 *  one's hold; and, for an order that withholds, every edition of whatever case it would withhold something from,
 *  every docket entry it would withhold, and the other forms of what it names, so that the owner is told of what goes
 *  beyond what they named. For a document's deletion the last alone is given too, and for any other entry all three
 *  are empty. */
export type EntryForeseen = {
  readonly stamps: readonly EditionRef[];
  readonly reaches: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
  readonly otherForms: readonly OtherForm[];
};

/** Takes the handle, an entry nobody has signed yet, the member who would sign it and what its text doesn't say, and
 *  returns what it would do, or
 *  refuses with what `verifyDocketEntry` would refuse its form with, or `clearEntry` the entry, storing nothing. By it an
 *  owner is told of both before they sign. It is internal: a refusal may name an order over what a reader is not shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const foreseeEntry: (
  docket: PublicDocket,
  entry: DocketEntry,
  signer: Actor,
  facts: EntryFacts,
) => Outcome<
  EntryForeseen,
  EntryMalformed | TeamDiffers | CaseUnknown | EntryRefusal,
  Omit<RefusalDetail, "at"> & { readonly at?: string | null }
> = foreseeEntryImpl;

/** Takes the handle and an entry ready to commit, and places it on the case's public docket in one commit with every
 *  stamp it puts on an edition, or refuses and stores nothing. A withdrawal stamps the edition it names, or each
 *  through the one it names, and never one published later. An order stamps each edition its entry concerns and
 *  every other, of whatever case, that it withholds something from, but none that this copy lacks (`NumbersStand`);
 *  its hold begins, or ends, with the commit. A deletion of an edition stamps it, and from the commit no read gives
 *  anything the edition said; that of a document stamps each edition it concerns that carries the document, and no
 *  read gives a file of it there; that of an entry's copy stamps nothing. What went is destroyed after, by
 *  `slice/publication`, whose `armCaseFiles` the caller then calls. A file that another edition or entry carries
 *  stays there, and stays readable: `whereIs` of `slice/publication` says beforehand where else each is, and there
 *  it is deleted by an entry of its own. No signed edition changes otherwise. An entry already placed with this text
 *  is answered as it stands. It waits for nothing, and all that `clearEntry` judged is judged again, the project's
 *  owners included. The moves are written, and a deleted edition's words forgotten, in the same commit, by the slot
 *  (`EditionsAsked`). */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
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
 *  was deleted, and ends no order. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const letInAgain: (
  docket: PublicDocket,
  by: EntryRef,
  owner: Actor,
) => Outcome<true, EntryUnknown | SignerNotOwner> = letInAgainImpl;

// ---- what a court order withholds ----

/** A court order as anyone is pointed to it, as the case document names one: the case and the docket entry that names
 *  it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type OrderRef = CaseOrderRef;

/** A docket entry as anyone is pointed to it: the case and the entry's number. */
export type EntryRef = CaseEntryRef;

/** Takes the handle and the id of a document or observation, and returns the earliest court order that stands and
 *  names it, or `null`: by a fingerprint in any form, by a file an entry carries, by a path or by an entry, as
 *  `OrderedPart` says; on whichever case's docket; what it was named by deleted since or not. One of the same bytes
 *  as a document it names is that document here, asked for by whoever has not published it yet too, and an archive
 *  that holds one is told of as it is. `barsOver` judges by the same. Internal: it may name an order over what a reader is not shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const orderOver: (docket: PublicDocket, document: Id<string>) => OrderRef | null = orderOverImpl;

/** Takes the handle and the id of a document or observation, and returns the earliest entry that deleted it, or one
 *  of the same bytes, or one that it is an archive of, as unlawful to hold, where no owner has let that in again, or `null`. By it an edition and an
 *  entry are refused `material_unlawful`. Internal: no reader is told that the document given is the one deleted. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const unlawfulOver: (docket: PublicDocket, document: Id<string>) => EntryRef | null = unlawfulOverImpl;

/** One thing withheld from an edition or an entry: the part as the order names it; the path of the field withheld here,
 *  or `null` where it is not a field, but the whole edition, its text or a file of its case file; and the order. A
 *  withholding is always said, where the thing would have stood. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type Withholding = {
  readonly part: OrderedPart;
  readonly at: string | null;
  readonly effect: OrderEffect;
  readonly by: OrderRef;
};

/** What an entry stamped on an edition, linked to it. A withdrawal's is on the case's own docket, and gives its
 *  reason, or the order that withholds that entry. An order's may be on another case's, since an order stamps every
 *  edition it withholds something from; `endedBy` numbers the entries of the order's own docket that ended its hold,
 *  wholly or for some parts. It says what was done, by its effect and its parts, and `why`, in the words by which
 *  the order's own entry says it (`says`), or, in their place, the order that withholds that entry. A deletion's says
 *  that the edition was deleted, on what ground and why, or, in the reason's place, the order that withholds that
 *  entry. That of a document deleted from the edition says which, by
 *  the fingerprint the edition states of it, or by the digest of a file that held it and went as another thing's, an
 *  archive that came with another document above all; on what ground; and why, or, in the reason's place, the order
 *  that withholds that entry. None changes what the edition concludes, even where what went or is withheld supported
 *  it. A stamp stands beside the edition, and none is ever removed, a deletion included. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Stamp = { readonly at: Instant } & (
  | {
      readonly is: "withdrawn";
      readonly entry: number;
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "deleted";
      readonly entry: number;
      readonly ground: "court_order";
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "document_deleted";
      readonly entry: number;
      readonly ground: DeletionGround["is"];
      readonly material: Sha256Hex;
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "ordered";
      readonly by: OrderRef;
      readonly effect: Withholding["effect"];
      readonly parts: readonly [OrderedPart, ...OrderedPart[]];
      readonly why: string | { readonly withheld: OrderRef };
      readonly endedBy: readonly number[];
    }
);

/** How an edition stands: the newest edition, where there is a newer, whether or not that one is deleted; whether it is
 *  withdrawn; the docket entry that deleted it, or `null`; its stamps, oldest first; and what is withheld from it now. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type EditionStanding = {
  readonly newest: number | null;
  readonly withdrawn: boolean;
  readonly deletedBy: EntryRef | null;
  readonly stamps: readonly Stamp[];
  readonly withheld: readonly Withholding[];
};

/** Takes the handle and returns whether an order now withholds, of any published edition of any case, the whole
 *  edition or what names a question as its finding, or any was deleted. Whoever answers a stranger by question says it on every such
 *  answer alike, so that an edition left out of one is not left out in silence, and nothing is told of the question
 *  asked. It is kept as orders begin and end, and walks no case. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const anyFindingWithheld: (docket: PublicDocket) => boolean = anyFindingWithheldImpl;

// ---- reading the docket ----

/** A public entry: its number and day; its kind; its text's digest, the key it is signed by, when it was placed, and
 *  whether its signer's own session delivered it; the entry that took it back, or `null`; the entry by which the
 *  copy it carried was deleted for cause, or `null`; and its text, facts and signature, or the order that withholds
 *  them. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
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
  readonly says:
    | { readonly text: string; readonly entry: DocketEntry; readonly signature: string }
    | { readonly withheld: OrderRef };
};

/** Takes the handle, a case and an entry's number, and returns that entry, as a stamp, an order, a move or another entry
 *  points to it, or refuses one the docket does not have. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const docketEntryAt: (
  docket: PublicDocket,
  of: Id<"CASE">,
  entry: number,
) => Outcome<PublishedEntry, CaseUnknown | EntryUnknown> = docketEntryAtImpl;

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
 *  or `null` while it stands, or refuses an entry that is no grant. The first that ended it counts. It is given
 *  whatever an order withholds of either entry, and so is internal. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const endOfGrant: (
  docket: PublicDocket,
  grant: EntryRef,
) => Outcome<{ readonly by: EntryRef; readonly on: EntryDay } | null, EntryUnknown> = endOfGrantImpl;

// ---- what the published editions ask of the docket ----

/** What an edition or an entry brings, for the docket to judge: each document it states, by its id and fingerprint,
 *  and whether that is a sealed one; the digests of the files it carries and of the texts it signs beside its own;
 *  and the words somebody wrote that are the whole of a field, with the field's path. */
export type ActBrings = {
  readonly documents: readonly {
    readonly document: Id<string>;
    readonly material: Sha256Hex;
    readonly sealed: boolean;
  }[];
  readonly files: readonly Sha256Hex[];
  readonly words: readonly { readonly at: string; readonly says: string }[];
};

/** Takes the handle and what an act brings, and returns everything a standing order, or a deletion as unlawful to
 *  hold, has against it, each once, in the order given and the files first; none where nothing has. A file it
 *  carries is judged as an archive too, by what the record knows it to hold. Every edition and entry is judged by
 *  it, before it is signed, as it is cleared and in its commit, so that nothing else judges which document is
 *  ordered. Internal: of an order it gives the reference and what the act itself states, never by which other
 *  fingerprint or document the order named it. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const barsOver: (
  docket: PublicDocket,
  brings: ActBrings,
) => readonly Refused<MaterialUnderOrder | MaterialUnlawful | BytesUnknown | WordsUnderOrder, RefusalDetail>[] =
  barsOverImpl;

/** Takes the handle, the transaction that publishes an edition and the documents it states, and keeps of which bytes
 *  each is, and which archives hold them: by its fingerprint where that is the plain one, and else as the record
 *  says it then, or as was kept before. The same is kept of each of those archives. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
export const keepBytes: (docket: PublicDocket, tx: Transaction, documents: ActBrings["documents"]) => void =
  keepBytesImpl;

/** Takes the handle and the transaction in which a case's id is drawn, and keeps that its numbers are sure. */
export const startNumbers: (docket: PublicDocket, tx: Transaction, of: Id<"CASE">) => void = startNumbersImpl;

/** Takes the handle and an edition, and returns the entry that deleted it, with its day, or `null`; and each
 *  document deleted from it, by the fingerprint it states or the digest of the archive that held it, with the entry
 *  that did. Every read of an edition asks this first. Internal: whatever an order withholds of those entries. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const deletionsOf: (
  docket: PublicDocket,
  at: EditionRef,
) => {
  readonly whole: { readonly by: EntryRef; readonly on: EntryDay } | null;
  readonly documents: readonly { readonly material: Sha256Hex; readonly by: EntryRef }[];
} = deletionsOfImpl;

/** Takes the handle and a published edition, and returns how it stands. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const editionStanding: (docket: PublicDocket, at: EditionRef) => EditionStanding = editionStandingImpl;

/** Takes the handle and an edition, and returns everything an order withholds from it now, the earliest order first,
 *  as `EditionStanding` lists it, each with what it is that is withheld: the edition whole, its text, a field, or a
 *  file. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const withheldIn: (
  docket: PublicDocket,
  at: EditionRef,
) => readonly { readonly reached: EditionReached["reached"]; readonly withholding: Withholding }[] = withheldInImpl;

/** Takes the handle and digests, and returns the first of them, in the order given, that a standing order withholds
 *  wherever it is carried, with the order, or `null`. Internal: a digest given here may be one nobody published. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const orderOverFiles: (
  docket: PublicDocket,
  files: readonly Sha256Hex[],
) => { readonly file: Sha256Hex; readonly by: OrderRef } | null = orderOverFilesImpl;

/** One entry of which a digest is a file: its text, or the captured copy it carries; the size; the order that
 *  withholds the entry, or `null`; and, of a copy deleted, the entry that deleted it. */
export type EntryFile = {
  readonly docket: EntryRef;
  readonly as: "entry" | "captured_copy";
  readonly bytes: number;
  readonly withheld: OrderRef | null;
  readonly deletedBy: EntryRef | null;
};

/** Takes the handle and a digest, and returns every entry of which it is the text or the carried copy, oldest first,
 *  a copy deleted since among them. */
export const entriesCarrying: (docket: PublicDocket, sha256: Sha256Hex) => readonly EntryFile[] = entriesCarryingImpl;

/** Takes the handle and a digest, and returns the entry's text of that digest, or `null`. Internal, and for
 *  `readPublishedFile` of `slice/publication` alone, the one way by which a file's bytes leave: it judges first
 *  whether an order withholds them. */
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

/** Takes the handle, documents, and digests of files that hold what they do, and returns what is the same by the rule
 *  that judges an order or a deletion: every document published of the same bytes, those given among them; and every
 *  digest given, that of their bytes, and each archive that the record knows now to hold any of these. Internal: it
 *  says which fingerprints are of one document, so no reader is shown it. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const sameDocuments: (
  docket: PublicDocket,
  documents: readonly Id<string>[],
  files: readonly Sha256Hex[],
) => { readonly documents: readonly Id<string>[]; readonly files: readonly Sha256Hex[] } = sameDocumentsImpl;

/** Takes the handle and documents, and returns every case with an entry that brings one of them, or another of the
 *  same bytes, carried or not, and whose copy wasn't deleted. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const casesBringing: (docket: PublicDocket, documents: readonly Id<string>[]) => readonly Id<"CASE">[] =
  casesBringingImpl;

/** Takes the handle and returns every key that signed an entry, each once. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const entryKeys: (docket: PublicDocket) => readonly SshPublicKey[] = entryKeysImpl;

/** Takes a cleared entry, with the handle where whoever asks is to act on it, and returns the digest of the one file it
 *  carries, or `null`. An entry that the docket given did not clear is a defect and throws. */
export const fileOfEntry: (entry: ClearedEntry, docket?: PublicDocket) => Sha256Hex | null = fileOfEntryImpl;

/** Takes the handle, and withholds each archive that the record has learned, since an order was placed, to hold a
 *  document the order names (`ContainersReader`), for as long as the order stands: each entry that carries it is
 *  withheld, and each edition that does is stamped and moved, as the order's own entry would have done. It returns
 *  whether there was any. Called by the consumer `late-archives` of `slice/publication` at each firing: what is
 *  published says nothing of the archives by itself, and a public read asks the record nothing. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const withholdArchives: (docket: PublicDocket) => boolean = withholdArchivesImpl;
