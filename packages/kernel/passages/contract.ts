// The contract of `kernel/passages`: whether a passage of a document can be cited. What a passage names, whether it is
// held and may be seen, and whether a newer document holds it; the two readers that answer it; what rests on documents
// that are about to be limited to projects; how a package removes what it read out of a document that is expunged, and
// what an AI wrote that had read it; and what a member is told where something read in a letter that stays went.
//
// The bundle, its versions, who cites it and every write are `kernel/record`'s, which this package reads through and is
// never a way around. It keeps no table and is not started: its two readers are registered with the record kernel, and
// each call is answered by those of the record its hold is on. It calls them and judges what they answer; the call's
// sight is applied by the record, as it finds each document. A name in a comment that this contract doesn't declare
// is an item of `kernel/record`.

import type { ExtentBounds } from "@civicsmith/found-passages";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type {
  HeldFile,
  LargeFile,
  PassageRef,
  RecordHold,
  RecordKernel,
  UsesUnreadable,
  VersionKey,
} from "@civicsmith/kernel-record-declared";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import type {
  Attribution,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OneBundle,
  PackageName,
  PackageStore,
  Row,
  TableDeclaration,
  Transaction,
  WholeStore,
} from "@civicsmith/kernel-store";
import {
  declareExpungedTables as declareExpungedTablesImpl,
  despiteHold as despiteHoldImpl,
  despiteHoldWithWords as despiteHoldWithWordsImpl,
  whenExpunged as whenExpungedImpl,
} from "./src/expunged.ts";
import { forgetsWords as forgetsWordsImpl } from "./src/forgotten.ts";
import { passageStands as passageStandsImpl, readBefore as readBeforeImpl } from "./src/given-way.ts";
import { registerNewerDocumentsReader as registerNewerDocumentsReaderImpl } from "./src/newer.ts";
import {
  keepRemovedNote as keepRemovedNoteImpl,
  registerWentReader as registerWentReaderImpl,
  removedNotes as removedNotesImpl,
  wentAt as wentAtImpl,
} from "./src/notes.ts";
import {
  documentOutside as documentOutsideImpl,
  goneOutside as goneOutsideImpl,
  outsideTogether as outsideTogetherImpl,
  restingOutside as restingOutsideImpl,
  standsOutside as standsOutsideImpl,
} from "./src/outside.ts";
import { readPassage as readPassageImpl, registerPassageReader as registerPassageReaderImpl } from "./src/passages.ts";

// ---- the handles ----

export type { RecordHold as PassagesHold, RecordKernel as Passages } from "@civicsmith/kernel-record-declared";

// ---- passages ----

/** One version of a document's bundle, as the passage reader is shown it: the bundle, the version, that version's
 *  files, the one of them stated to be the captured original (`null` when none is stated, which is never guessed at;
 *  `Promotion.capture`), and the text of one of them by its path, read from the record when asked: `null` for a large
 *  file, whose bytes the record does not hold and the reader reads under its content address, and for a path the
 *  version does not hold. */
// canon:3sxgpd — The document's own bytes are the record's word on what it is
export type DocumentVersion = {
  readonly bundle: Id<string>;
  readonly version: VersionKey;
  readonly files: readonly HeldFile[];
  readonly capture: LargeFile | null;
  readonly text: (path: string) => string | null;
};

/** Nothing of the document can be cited yet: its first reading has not ended, or it waits for one. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type NotCitableYet = "not_citable_yet";
/** The document is an observation its author has withdrawn: nothing cites it anew, and what cited it before rests on
 *  words their author took back. The word is here for the packages that cite one and cannot ask whoever keeps it. */
// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
export type ObservationWithdrawn = "observation_withdrawn";
/** That no passage of the document can be cited now, though it is held and in use, and why. */
export type NotCitable = { readonly citable: false; readonly why: NotCitableYet | ObservationWithdrawn };

/** Answers, at once or when its promise settles, whether that version of the document holds the passage's extent, as
 *  `found/passages`' `checkExtentBounds` judges it: inside; outside, refused by name with the figure where there is
 *  one; or undetermined, at which level and why (the version's text has not been read), which is never read as
 *  outside. Or it answers that no passage of the document can be cited now, and why (`NotCitable`). Read at each use
 *  and never kept; it is given no caller, the call's sight having been applied first. An answer of no such shape is
 *  read as undetermined, as where no fact of the document is held; one that says it is not citable and gives no reason
 *  listed is read as not citable yet. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type PassageReader = (
  passage: PassageRef,
  version: DocumentVersion,
) => ExtentBounds | NotCitable | Promise<ExtentBounds | NotCitable>;

/** A passage reader is already registered. */
export type PassageReaderRegistered = "passage_reader_registered";

/** Takes the record kernel and the reader the package that keeps documents' content offers (`slice/content`), and
 *  registers it; there is one. Called once by the composition root, at startup, so the one judgment of a passage is
 *  read through `readPassage` without `kernel/passages` importing that package. Until one is registered, no passage is
 *  read; once the record has served a read or a write, `readPassage` among them, to register one is a defect and
 *  throws. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const registerPassageReader: (
  record: RecordKernel,
  reader: PassageReader,
) => Outcome<true, PassageReaderRegistered> = registerPassageReaderImpl;

/** Answers the documents the source served at the address of the document given, or an archive of that address held,
 *  after it was last served that one, the last served first; none where its address's history was read and holds no
 *  later one; or `null` when that history cannot be read. What makes a document newer is when it was served, not when
 *  it was first captured: a source that goes back to an earlier text makes that earlier document the newest again.
 *  Each capture of an address with different bytes is a document of its own, so a later version of the document given
 *  is never an answer. The order is taken as it is answered. Read at each use and never kept; the call's sight is
 *  applied to what it names. Any other answer, and a throw, is read as `null`. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:pr6j14 — "No newer version" is said only where the version history was read
export type NewerDocumentsReader = (document: Id<string>) => readonly Id<string>[] | null;

/** A reader of newer documents is already registered. */
export type NewerDocumentsReaderRegistered = "newer_documents_reader_registered";

/** Takes the record kernel and the reader the package that compares each address's captures offers (`newerDocuments` of
 *  `intake/review`),
 *  and registers it; there is one. Called once by the composition root, at startup, so a passage's read says whether a
 *  newer document of its address holds it without `kernel/passages` importing that package. Until one is registered,
 *  no address's history is read, and no read says that nothing newer is held (`PassageRead.historyRead`); once the
 *  record has served a read or a write, `readPassage` among them, to register one is a defect and throws. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
export const registerNewerDocumentsReader: (
  record: RecordKernel,
  reader: NewerDocumentsReader,
) => Outcome<true, NewerDocumentsReaderRegistered> = registerNewerDocumentsReaderImpl;

/** The newest document of another's address, last served after that one, that the call's sight may see: its id, its
 *  live version, whether that version holds the passage read (`null` when the passage reader cannot tell, when the
 *  document is not released for use, which is named and not read, and while it cannot be cited), and the bounds that
 *  says it by, as `PassageRead` has them (`null` when no passage of the document was judged). */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export type NewerDocument = {
  readonly document: Id<string>;
  readonly version: VersionKey;
  readonly holds: boolean | null;
  readonly bounds: ExtentBounds | null;
};

/** What a passage read answers: the document, the version judged (the one it was cited from, or the live one), whether
 *  that version holds the extent (`null` for cannot tell), and the bounds the passage reader judged it by, so that
 *  whoever refuses it says what it is outside, with the figure, and whoever admits it undetermined says at which level
 *  and why; the newest later document of its address (`null` when none is named), and whether that address's history
 *  was read. Only a `null` with the history read says that the call may see no newer capture; a later version of the
 *  document itself is none, and is not told of. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type PassageRead = {
  readonly document: Id<string>;
  readonly version: VersionKey;
  readonly holds: boolean | null;
  readonly bounds: ExtentBounds;
  readonly newer: NewerDocument | null;
  readonly historyRead: boolean;
};

/** The passage lies in no document the call's sight may see: no bundle of that id is held where the hold is or in a
 *  team-wide scope, or the caller may not see it (its project's, or a restricted one none of whose projects it sees),
 *  or it was removed by a gated deletion, or the version named is not one of its versions that was live (a kept branch
 *  is not); these are not told apart.
 *  Whether the extent lies within the document is answered, never refused. */
export type PassageUnknown = "passage_unknown";
/** No passage reader is registered, so no passage can be judged; nothing is answered. */
export type PassagesUnreadable = "passages_unreadable";
/** The document is held and the caller may see it, and no passage of the version judged is read or newly cited: it is
 *  not released for use (`UseReader`), or the passage reader answers that it cannot be cited (`NotCitable`). The detail
 *  says why (`heldFor`), and names the newest later document of its address, and whether that address's history was
 *  read, as `PassageRead` does, so that a fact already held on that version still says whether a newer capture holds
 *  its passage. Judged after the sight, so a document the caller may not see is refused `passage_unknown`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type DocumentNotInUse = "document_not_in_use";

/** Takes a package's hold, the call's context, a passage and the version of its document it was cited from (`null` for
 *  the live version), and answers it under the call's sight, or refuses. The one reader of a passage's sight: the
 *  document is looked for where the hold is and then in each team-wide scope, and the sight is applied to it as
 *  `readBundle` applies it, a restriction included; then whether the version cited is released for use; then the
 *  passage reader judges that version, which it may answer cannot be cited, and, when one is held and released, the
 *  newest later document of its address (`registerNewerDocumentsReader`), looked for and its sight applied as the
 *  document's are. A fact already held on the document is its owner's to answer, and is not refused for the document's
 *  use. A document held in another project's scope is reached only through a hold opened on that project, and a
 *  project-scoped hold not opened on one reaches none, as `readBundle` does. Writes nothing. Each call counts as a
 *  read that the record serves, a refused one too, and so ends its startup. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const readPassage: (
  hold: RecordHold,
  ctx: CallContext,
  passage: PassageRef,
  cited: VersionKey | null,
) => Promise<
  Outcome<
    PassageRead,
    PassageUnknown | PassagesUnreadable | DocumentNotInUse,
    {
      readonly heldFor?: ForeignCode | UsesUnreadable | NotCitable["why"];
      readonly newer?: PassageRead["newer"];
      readonly historyRead?: boolean;
    }
  >
> = readPassageImpl;

// ---- what is kept beside the record, and rests on what is to be restricted ----

/** What a package that keeps facts drawn from documents is asked before some of them are restricted: the documents, the
 *  projects they are to be restricted to, and every project of the team, whose scopes may hold what cites a fact. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type LimitAsked = {
  readonly documents: readonly Id<string>[];
  readonly within: readonly Id<string>[];
  readonly projects: readonly Id<string>[];
};

/** Answers the ids of what of a package's own, or what cites it, rests on any of the documents by no edge to them and is
 *  seen by somebody who sees none of the projects named; or `null` when that can't be told. It judges no sight, awaits
 *  nothing, and is asked before the restriction is written. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type RestingReader = (
  documents: LimitAsked["documents"],
  within: LimitAsked["within"],
  projects: LimitAsked["projects"],
) => readonly Id<string>[] | null;

/** How something stands with whoever sees none of the projects named, once the documents are restricted to them:
 *  `apart`, it rests on none of the documents and they see it still; `loses`, they see it still, and part of what it
 *  rests on is gone for them; `goes`, it rests on one and they see it no longer; `hidden`, it rests on none and they
 *  see it already not.
 *
 *  Who removes what rests on a document that is gone already asks the same, naming that document and no project. Nothing
 *  is restricted then, so nothing is `hidden`, and `goes` and `loses` say alone that something rests on it. What is gone
 *  itself, though a hold may keep its row, stands as `goneOutside` says. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type StandsOutside = "apart" | "loses" | "goes" | "hidden";

/** Takes a package's hold and what is asked, and returns how any bundle stands by its own sight: `goes` for one of the
 *  documents, `hidden` for one restricted already to none but the projects named or recorded in the scope of one of
 *  them, and `apart` for any other, one not held included. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const documentOutside: (hold: RecordHold, asked: LimitAsked) => (bundle: Id<string>) => StandsOutside =
  documentOutsideImpl;

/** Takes a package's hold and what is asked, and returns how something of the package's stands that nobody is shown any
 *  more, by the documents it was read in that went from under it, deleted or their file having given way: `goes` where
 *  one of these is asked about and is deleted, since the thing went with it, or, no project being named, where its file
 *  gave way; else `hidden`, so that restricting a letter that stays counts nothing that was read in its old file; else,
 *  documents being asked about and no project named, `apart`, so that what is gone otherwise keeps nothing that rests on
 *  both from being told. No document is given where none is told any more. Every reader of how a package's own stands
 *  asks this, once it judges that a thing stands no more. Internal: it applies no sight. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const goneOutside: (hold: RecordHold, asked: LimitAsked) => (went: readonly string[]) => StandsOutside =
  goneOutsideImpl;

/** Answers, of what is asked, how whatever an id names stands with whoever sees none of the projects named: `null` where
 *  that can't be told. A package that keeps rows offers one for its own. It applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type OutsideReader = (asked: LimitAsked) => (id: Id<string>) => StandsOutside | null;

/** Takes a package's hold and the readers of how rows stand, each under the prefix of the registered row kind it answers
 *  for, and returns the reader of how anything the record can name stands: a row as its kind's reader says, and `null`
 *  where its kind was given none; anything else as `documentOutside` says. For a package whose own facts name whatever
 *  the record holds, given by the composition root. Each is begun as it is first asked, so that one may itself ask what
 *  this returns. A prefix of no registered row kind is a defect and throws when the
 *  reader is asked. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const standsOutside: (hold: RecordHold, rows: Readonly<Record<string, OutsideReader>>) => OutsideReader =
  standsOutsideImpl;

/** Takes how each thing something is seen by stands, all of them needed to see it, and answers how it then stands
 *  itself. Something seen by none of them stands `apart`. Pure. */
export const outsideTogether: (on: readonly StandsOutside[]) => StandsOutside = outsideTogetherImpl;

/** Something a package keeps, by its id, with how each thing it rests on stands: what it is seen by, and what else it
 *  names that goes or loses. */
export type KeptOnDocuments = { readonly id: Id<string>; readonly on: readonly StandsOutside[] };

/** Takes a package's hold, what is asked and what the package keeps, and answers what rests on the documents from
 *  outside the projects named: each kept thing that rests on one of them and on something besides that stands `apart` or
 *  `loses`; and, of one that rests on nothing besides, so that it goes with them as its document does, each bundle that
 *  cites it by an edge that is not severed and is seen by somebody who sees none of those projects. What is `hidden`
 *  already counts for nothing. Edges are read in each team-wide scope and in that of each project asked, as
 *  `restrictBundles` reads them, and in the caller's open transaction where there is one. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingOutside: (
  hold: RecordHold,
  asked: LimitAsked,
  kept: readonly KeptOnDocuments[],
) => readonly Id<string>[] = restingOutsideImpl;

// ---- what is kept beside the record, and was read out of what is expunged ----

/** Takes a package's hold, a document and when something was made, and answers whether it was made of a file of the
 *  document that has given way since to another, the document keeping its id (`originalsOf`): it was, up to the last
 *  such instant and at it. The copy may say other words at the same place, so only when a thing was made tells the two
 *  apart; and all that was made of the old file counts, whatever it says, since nothing keeps which words it rests on.
 *  Internal: it applies no sight, and doesn't ask whether the document is held. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const readBefore: (hold: RecordHold, document: Id<string>, at: Instant) => boolean = readBeforeImpl;

/** Takes a package's hold, a passage it keeps and when the row that keeps it was made, and answers whether the passage
 *  still says where words of the document's present file stand: not where it has no extent, having been emptied, nor
 *  where it was `readBefore`. A package asks it beside its own judgment of sight, in each read that shows or counts what
 *  rests on the passage; so what was read in a file that gave way is hidden from the very commit in which it does,
 *  however long a hold keeps the rows. Internal: it applies no sight. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const passageStands: (
  hold: RecordHold,
  passage: { readonly document: Id<string>; readonly extent?: PassageRef["extent"] },
  at: Instant,
) => boolean = passageStandsImpl;

/** The tables of its own by which a package follows the documents that are expunged, and those that stay while
 *  their file gives way: `read`, how far it has read the
 *  record's feed of cascades, which never leaves in an export, so that a copy put back reads the feed from its start;
 *  `gone`, each document it holds something of that the record holds no more, in the column `document`, its bundle
 *  column, with when removing that is next tried (`again_at`) and by which act it was expunged; and `gaveWay`, each file
 *  that gave way of which it holds something, by its document and until when it stood (`until`), with the same two,
 *  which never leaves either, since the act is another document's. A mark goes as the last
 *  of what is held of its document, so what rests on a document marked counts for nobody. No purge clears `gone` or
 *  `gaveWay`: a document purged after it was expunged leaves what was read out of it elsewhere, which still has to go.
 *  And `notes`, the marks that `keepRemovedNote` leaves where something went, by what they are of, its bundle column,
 *  whose purge takes them. It holds ids, a field's name and an instant, and no act, so it leaves in an export and tells
 *  the same in a copy put back. */
export type ExpungedTables = {
  readonly read: TableDeclaration;
  readonly gone: TableDeclaration;
  readonly gaveWay: TableDeclaration;
  readonly notes: TableDeclaration;
};

/** Declares the four tables, named `deletions_read`, `gone_document`, `gave_way` and `removed_note`. The package takes
 *  them among its own tables, `gave_way` only where it states `files` as `true` (`OnceExpunged`) and `removed_note` only
 *  where it keeps notes, and states in its readings (`OwnerReadings` of `kernel/store`) that `gone` and `notes` say
 *  nothing. */
export const declareExpungedTables: () => ExpungedTables = declareExpungedTablesImpl;

/** A document that is held no more, all that was read out of it to go. */
export type DocumentWent = { readonly document: Id<string>; readonly went: "document" };
/** A document that stays while its file gave way: all goes that was read out of it up to that instant and at it. What is
 *  read out of the copy, which is later, stays. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type FileWent = { readonly document: Id<string>; readonly went: "file"; readonly until: Instant };

/** What was expunged, as its removal in a package is done: the document, or its file alone; the ground and the member
 *  that the record's history of it
 *  states, by which the package expunges its own rows, which for a file are those of the act its giving way followed;
 *  and what the hold answered of what is being removed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedDocument = (DocumentWent | FileWent) & {
  readonly ground: ExpungeGround;
  readonly by: Attribution["actor"];
  readonly hold: HoldAnswer;
};

/** What a package's `held`, `marks` and `elsewhere` are given and answer: documents alone, by their ids; or, for one that
 *  follows files too, what went. */
type Following<Went> = {
  readonly held: (tx: Transaction, ctx: CallContext, went: readonly Went[]) => readonly Went[];
  readonly marks?: (tx: Transaction, ctx: CallContext, went: readonly Went[]) => void;
  readonly elsewhere?: (went: Went) => readonly {
    readonly over: WholeStore | OneBundle;
    readonly remove: (tx: Transaction, ctx: CallContext, expunged: ExpungedDocument) => void;
  }[];
};
/** The package takes no files yet: it is told only of documents expunged, and what it read out of a file that gave way
 *  stays with it. */
export type FollowsDocuments = Following<Id<string>> & { readonly files: false };
/** The package follows files that gave way too, as `whenExpunged` says. `stays` answers, of one of the tables in `under`,
 *  the rows of the document that were not read out of the file that went, each with every column as it is read: they
 *  are added again, in the order given, once the document's rows of that table are expunged, since those are found by
 *  the document alone. In an append-only table they so stand last, behind later rows of other documents: a package that
 *  takes the last written as the one that counts goes by a column of its own that says when, never by the place. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type FollowsFiles = Following<DocumentWent | FileWent> & {
  readonly files: true;
  readonly stays: (tx: Transaction, table: TableDeclaration, went: FileWent) => readonly Row[];
};

/** What a package gives to follow the documents that are expunged: its store, its hold on the record, its clock, what its
 *  writes are attributed to, its consumer's name and phase, its tables, whether it follows files that gave way too
 *  (`files`), and what it alone knows.
 *  - `held` answers which of those named it holds anything of, in rows, columns or proposals; one marked already
 *    is not asked of. Of a file, it is asked of what was made up to that instant.
 *  - `marks`, if anything is to be done, runs in the transaction that marks them, before the marks are written:
 *    it tells what the removal moves for a reader, once, and notes what of the package's own rests on what a package
 *    beneath will remove, whose rows may have gone already. It isn't asked of a document purged by then: what that
 *    moves is told as for any purge. A document may be named again for a file that gave way later, or as it is expunged
 *    itself, while what was read before waits: that was told with the first.
 *  - `remove` takes out of rows that stay whatever was read out of the document or states what it says, where that
 *    stood, and each id that is a digest of it; it leaves who did what and when, a member's own reason, and what keeps a
 *    row unshown that nobody is shown any more. Where the same text must still be known again in another file, by a rule
 *    of the canon that the package cites there, a mark of it may stay: a digest keyed by a secret of the team's own
 *    copy, and never a plain one. That secret leaves in no case, rendition, export for others, log or error, and no
 *    answer says whether a digest matches. It is given the hold's answer of the document, or, once that is purged,
 *    of the whole store.
 *  - `under` is each of its tables whose bundle column names the document: their rows of it are expunged after `remove`,
 *    but for those that `stays` answers where a file went.
 *  - `elsewhere`, if anything goes by another hold: for each, what the hold is asked of (the whole store, for rows of no
 *    bundle, or a bundle of the package's own) and what then removes it, by an expunging, a row that must stay being
 *    added again without what was read. The document's own expunging, and what is told of it, says nothing of that hold:
 *    a package that gives any owes the package that keeps the holds a feed of them (`despiteHold`), as does each that
 *    follows files.
 *
 *  None of them waits. Each removal is run again until all of them have been let through, so it finds nothing where it
 *  has run. A tombstone's key never holds what the document said. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:tnxf4b — The removal of cited material is never silent
export type OnceExpunged = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly clock: Clock;
  readonly producedBy: Attribution["producedBy"];
  readonly name: ConsumerSpec["name"];
  readonly phase: ConsumerSpec["phase"];
  readonly tables: ExpungedTables;
  readonly remove: (tx: Transaction, ctx: CallContext, expunged: ExpungedDocument) => void;
  readonly under: readonly TableDeclaration[];
} & (FollowsDocuments | FollowsFiles);

/** Takes what a package gives, and makes the consumer by which it removes what it read out of each document that is
 *  expunged; the package registers it with `kernel/scheduler` at its start. A package whose rows lie in another scope
 *  than the document can't join the transaction that removes it. So at every firing the consumer reads on in the
 *  record's feed of cascades in the corpus (`cascadesSetOff`), marks each document deleted since of which the package
 *  holds anything, one purged after that too, and removes what is held of it by an expunging of the package's own, on the
 *  same ground and by the same member, the mark last: so each document it held anything of leaves a tombstone. It goes
 *  the way that the document went, and waits for no hold once locks are registered; what a hold stops before, and all of
 *  it while the record doesn't tell the ground yet, stays marked and is tried again a
 *  day later. The ground and the member are those of `wholeExpunging`, so a purge of the document since takes neither. A
 *  document expunged before the consumer was registered is taken at its first run.
 *
 *  A document may stay while its file gives way to a copy without a passage (`replaceOriginal`). For a package that
 *  follows files, that is heard of by the cascade the change sets off, and what was read out of the old file goes in the
 *  same way, each time the file gave way being marked by itself: on the ground and by the member of the act it followed
 *  (`originalsOf`), asking the hold of the document that stays. Until it has gone, `passageStands` says that it counts
 *  for nobody. A later such mark reaches also what an earlier one waits with, and the document's own expunging all of
 *  it. No reader is ever told that act, which was another document's.
 *
 *  The name is held once in the whole program, so it says whose it is. The phase is below 40, at which what a purge left
 *  stale is rebuilt, and lower than that of every package beneath it that has such a consumer, so that a package finds
 *  the rows beneath it still there in an ordinary run; it never rests on that, since a hold or an earlier run may have
 *  let them go first. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const whenExpunged: (given: OnceExpunged) => ConsumerSpec = whenExpungedImpl;

// ---- what is told where something went ----

/** Takes a package's hold and a document, and answers each instant at which what was read in it went: those at which a
 *  file of it gave way, oldest first (`originalsGone` of `kernel/record`), and last, where the document is expunged
 *  whole, that at which it went itself (`expungedAt`). None for one that stands with its first file; and of one purged
 *  since only those of its files, which nobody is told. The document's own takes everything read in it that no file
 *  took, a row dated a moment past it too, since a package may date a row ahead of its clock: whoever compares times
 *  lets the last of a document that is gone take whatever none before it did. For what is told where something went, and
 *  for nothing else: when a row is dated, and what counts still, go by the files. Internal: it applies no sight. */
// canon:tnxf4b — The removal of cited material is never silent
export const wentAt: (hold: RecordHold, document: Id<string>) => readonly Instant[] = wentAtImpl;

/** Something a package read, as its row says: the documents it was read in, each of which a call must see to see it; what
 *  else it takes to see it, all of it needed, none in most (`seenBy`): a document that only decides who may see it, its
 *  project, the other side of a join; and when it was read, which is when the row was made. Each is the id of a scope or
 *  of a thing that stays, never a word or a digest of what was read. */
export type ReadThen = {
  readonly readIn: readonly Id<string>[];
  readonly seenBy: readonly Id<string>[];
  readonly at: Instant;
};

/** Where a note stands: the id of what the field is of, which stays when what was read goes; and the field, by a name in
 *  the package's code, small letters and underscores. Neither is ever words, a place, a digest or a key of what was
 *  read: a clause's number is the letter's own, so what went of a version's clauses is noted on the version. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type NotePlace = { readonly of: Id<string>; readonly field: string };

/** A field as its package holds it: whether it has room for one thing or for several, and what would stand in it were no
 *  file ever to give way and no document to go, the rows that `passageStands` hides, those of a document that is gone and
 *  those the call may not see among the rest: the package says of each what it takes to see it, and leaves none out, but
 *  of `several` those read in no document that went or of which a file ever gave way (`bundlesGaveWay` of
 *  `kernel/record`), which tell nothing. `about` says what the note would stand on: `party`, a
 *  person or an organisation, as on a contract's party, an entity's page or a tie, where what went is told as
 *  `WentReader` lets it; or `other`, all else, as a law, a proceeding or a contract itself. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type NotedField = {
  readonly holds: "one" | "several";
  readonly rests: readonly ReadThen[];
  readonly about: "party" | "other";
};

/** Takes the call's context, a letter that stays and an instant at which a file of it gave way, as `originalsOf` of
 *  `kernel/record` tells it, and answers whether the call may be told, on a person or an organisation, that something
 *  read in that file went: whoever sees the letter, where what was removed from it went on one of the three open grounds;
 *  and of what went as confidential, only whoever could see the document it was of too. It answers `false` where it can't
 *  tell. It awaits nothing, and doesn't judge the letter's own sight, which is judged first. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type WentReader = (ctx: CallContext, document: Id<string>, until: Instant) => boolean;

/** A reader of what went from a letter is already registered. */
export type WentReaderRegistered = "went_reader_registered";

/** Takes the record kernel and the reader that the package that removes documents offers (`intake/withholding`), and
 *  registers it; there is one. Called once by the composition root, at startup, as `registerPassageReader` is. Until it
 *  is registered, and where it throws, no note is told on a person or an organisation. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const registerWentReader: (record: RecordKernel, reader: WentReader) => Outcome<true, WentReaderRegistered> =
  registerWentReaderImpl;

/** What is told where something read went. `passage`: it was read in this document, a letter that stays, a passage of
 *  which was removed, on this day, which the letter's own history gives too (`VersionReplaced`). `document`: it was read in
 *  this document, which was itself removed on this day, as its history tells whoever could see it; whatever went with a
 *  file of it before is told so too. The day is `YYYY-MM-DD` by UTC. Nothing says what it was, how much, on what ground, by
 *  whom, that the document was limited, or that another had to do with it. A document that is gone is told by its id alone
 *  and has no page: whoever shows the note gives it no name and no link. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type RemovedNote = { readonly went: "passage" | "document"; readonly document: Id<string>; readonly on: string };

/** What a package gives to keep and read its notes, as it gives it to `whenExpunged`; and `sees`, the reader by which it
 *  judges whether a call sees what a thing of its own needs, given one id of `seenBy`, which it answers `false` for one
 *  it can't tell of any more; of a document that is gone it is asked, and `expungedSeen` of `kernel/record` beside it. Without it `heldAndVisible` of `kernel/record` judges them, which sees no id that it
 *  doesn't know. */
export type KeepsNotes = Pick<OnceExpunged, "store" | "record" | "tables"> & {
  readonly sees?: (ctx: CallContext, id: Id<string>) => boolean;
};

/** Takes the package's open transaction, what it gives, a place and what it removes there, and leaves a mark for each
 *  thing read in a file that gave way since, or in a document that is gone, by which `removedNotes` goes on telling it.
 *  The package calls it in the transaction that removes the rows, whichever of the two they go by, with those that counted
 *  there; one whose files all stand leaves nothing, nor does any on a place that is itself a document gone, and the same
 *  again leaves no more. A row that stays with its documents and its time, only its words being taken out, needs no
 *  mark, and is handed to `removedNotes` as before. A mark says what the thing was read in, what else it took to see it
 *  and the instant at which, after it was read, the first went of what it was read in, a file or a document, not that of
 *  the one it is removed by, so it tells what the row told while a hold kept it, and nobody whom the row told nothing.
 *  It stays when the document is expunged itself later, and is told of that from then on. A field of no such name throws. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const keepRemovedNote: (
  tx: Transaction,
  keeps: KeepsNotes,
  place: NotePlace,
  rests: readonly ReadThen[],
) => void = keepRemovedNoteImpl;

/** Takes what the package gives, the call's context, a place that the call is shown and the field as the package holds
 *  it, and answers what the call is told went from it: one note for each letter, by its id, with the last day on which
 *  something read in it went, or for each document that is gone, with the day it went; and never a count. It is the one judge of who is told, of the day and of the shape: a
 *  package hands the answer on as it is, beside the field, on every call, and says nothing of its own.
 *
 *  - Whoever may not see everything it takes to see a thing, documents or anything else, is told nothing of it, while its
 *    row is held as once it is removed: their answer is the one they would have had if it had never been entered. A
 *    document that is gone counts as seen by whoever could see it as it went (`expungedSeen` of `kernel/record`), on all
 *    four grounds alike; one purged is seen by nobody, and nothing is told where what it takes can't be known any more.
 *  - Of a thing read in several documents, the one is named that went first, by a file or itself, since it went then. A
 *    document that it wasn't read in is never named, and its going, or its file's, takes nothing.
 *  - A thing still held, whether a hold keeps it or its removal hasn't run, and one that is removed are told alike.
 *  - Where the field holds `one`, nothing is told once the call sees something that stands in it, read anywhere. If that
 *    is taken away later, the note is there again. Where it holds `several`, a letter's note stays, whatever is read
 *    again, since one entry read again doesn't bring back the others that went, and nothing keeps which those were.
 *  - Of a person or an organisation (`NotedField.about`), what went with a letter's file is told only as far as
 *    `WentReader` lets it, and stays so once the letter is gone too, of which nothing more is told there for it. What went
 *    with a document itself needs no such leave, since only whoever could see that document is told. Everybody else
 *    reads what the letter itself says of a passage gone, and nothing here says that there is more.
 *
 *  Where no file ever gave way and no document went it answers nothing at once. A package that would read rows only to
 *  hand them over asks `bundlesGaveWay` before it does.
 *
 *  A list that a thing is missing from has one place for the list. What a search doesn't find is told nowhere in it, and
 *  is told where the thing itself is read. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:m3nb22 — A count is a disclosure
export const removedNotes: (
  keeps: KeepsNotes,
  ctx: CallContext,
  place: NotePlace,
  field: NotedField,
) => readonly RemovedNote[] = removedNotesImpl;

// ---- what an AI wrote, once something its run had read is gone ----

/** How a package removes rows for good as it forgets what an AI wrote: `take`, those of a key, if there are any; `put`, the
 *  one row of a key, writing it again, as it was read, with other values in the columns named. Each leaves a tombstone. The
 *  key is of columns that the table declares as its key. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type ForgettingRows = {
  readonly take: (table: TableDeclaration, key: Row) => void;
  readonly put: (table: TableDeclaration, key: Row, row: Row, changed: Row) => void;
};

/** Takes a package's store, what its writes are attributed to and what takes its words away, and returns what it gives to
 *  `kernel/work` as its `WordsForgetter`. `forget` is given by whom something was proposed and from which instant on, and
 *  removes what it finds of that by `ForgettingRows`, all of it in one transaction; it waits for nothing, and finds
 *  nothing where it ran before. The rows are of whatever document or of none, so the hold is asked of the whole store; and
 *  where it is told what document this `follows`, they go the way that that one went, for good or into a locked copy
 *  that is found by it, and wait for nothing once locks are registered. Before, or where it isn't told, a hold that
 *  stops them is answered. A package that uses it names its tables in its feed of what went on under a hold
 *  (`despiteHold`). */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetsWords: (given: {
  readonly store: PackageStore;
  readonly producedBy: Attribution["producedBy"];
  readonly forget: (tx: Transaction, of: { readonly by: string; readonly from: Instant }, rows: ForgettingRows) => void;
}) => (
  of: { readonly by: string; readonly from: Instant },
  on: { readonly ground: ExpungeGround; readonly by: Attribution["actor"]; readonly follows?: Id<string> },
) => Promise<Outcome<boolean, GroundIncomplete | HoldInPlace | HoldUnknown>> = forgetsWordsImpl;

/** One of a package's expungings that went on while a hold stood, or could not be asked: its position in the package's
 *  feed, what the hold was asked of (`null` for the whole store), the ground, by whom, when, and what was answered. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type DespiteHold<P extends number> = {
  readonly position: P;
  readonly over: Id<string> | null;
  readonly ground: ExpungeGround["ground"];
  readonly by: Attribution["actor"];
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};

/** Takes a package's store and name, those of its tables whose rows go by a hold of their own (`elsewhere`) with,
 *  where it follows files, `gaveWay` of its `ExpungedTables`, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns the expungings of their rows that went on
 *  under a hold, in order, one for each tombstone, for the feed that the package gives the package that keeps the
 *  holds. `next` is the position to read after, the one given where none is returned. What went by the hold on a
 *  document expunged is told of with the document, and the tables in `under` are not named here. A document that stays
 *  may come under a hold after its file gave way and before what was read out of that goes, which nobody else tells of:
 *  the file's mark goes with those rows, by the same answer, so naming `gaveWay` gives one entry for each file, over the
 *  document. Where the hold stood already as the file gave way, that is told of there too; and once the document is expunged
 *  itself, the marks of its files that still wait go by that act, each with an entry beside what is told of the
 *  document. `P` is a type of the package's own, so that
 *  a position of another's feed is never taken for one. A copy put back holds no answer of the hold's, so in it each
 *  made before reads `unknown`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const despiteHold: <P extends number>(
  store: PackageStore,
  owner: PackageName,
  tables: readonly TableDeclaration[],
  after: P | null,
  limit: number,
) => { readonly expunged: readonly DespiteHold<P>[]; readonly next: P | null } = despiteHoldImpl;

/** The same for a package some of whose tables in `under` hold what an AI wrote, which `forgetsWords` takes too: of those
 *  (`words`) it tells only what went by the hold's answer for the whole store, since the rest is told with the document. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const despiteHoldWithWords: <P extends number>(
  store: PackageStore,
  owner: PackageName,
  tables: readonly TableDeclaration[],
  words: readonly TableDeclaration[],
  after: P | null,
  limit: number,
) => { readonly expunged: readonly DespiteHold<P>[]; readonly next: P | null } = despiteHoldWithWordsImpl;
