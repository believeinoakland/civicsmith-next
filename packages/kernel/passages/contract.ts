// The contract of `kernel/passages`: whether a passage of a document can be cited. What a passage names, whether it is
// held and may be seen, and whether a newer document holds it; the two readers that answer it; what rests on documents
// that are about to be limited to projects; and how a package removes what it read out of a document that is expunged.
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
  HoldAnswer,
  OneBundle,
  PackageName,
  PackageStore,
  TableDeclaration,
  Transaction,
  WholeStore,
} from "@civicsmith/kernel-store";
import {
  declareExpungedTables as declareExpungedTablesImpl,
  despiteHold as despiteHoldImpl,
  whenExpunged as whenExpungedImpl,
} from "./src/expunged.ts";
import { registerNewerDocumentsReader as registerNewerDocumentsReaderImpl } from "./src/newer.ts";
import {
  documentOutside as documentOutsideImpl,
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type LimitAsked = {
  readonly documents: readonly Id<string>[];
  readonly within: readonly Id<string>[];
  readonly projects: readonly Id<string>[];
};

/** Answers the ids of what of a package's own, or what cites it, rests on any of the documents by no edge to them and is
 *  seen by somebody who sees none of the projects named; or `null` when that can't be told. It judges no sight, awaits
 *  nothing, and is asked before the restriction is written. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type RestingReader = (
  documents: LimitAsked["documents"],
  within: LimitAsked["within"],
  projects: LimitAsked["projects"],
) => readonly Id<string>[] | null;

/** How something stands with whoever sees none of the projects named, once the documents are restricted to them:
 *  `apart`, it rests on none of the documents and they see it still; `loses`, they see it still, and part of what it
 *  rests on is gone for them; `goes`, it rests on one and they see it no longer; `hidden`, it rests on none and they
 *  see it already not. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type StandsOutside = "apart" | "loses" | "goes" | "hidden";

/** Takes a package's hold and what is asked, and returns how any bundle stands by its own sight: `goes` for one of the
 *  documents, `hidden` for one restricted already to none but the projects named or recorded in the scope of one of
 *  them, and `apart` for any other, one not held included. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const documentOutside: (hold: RecordHold, asked: LimitAsked) => (bundle: Id<string>) => StandsOutside =
  documentOutsideImpl;

/** Answers, of what is asked, how whatever an id names stands with whoever sees none of the projects named: `null` where
 *  that can't be told. A package that keeps rows offers one for its own. It applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type OutsideReader = (asked: LimitAsked) => (id: Id<string>) => StandsOutside | null;

/** Takes a package's hold and the readers of how rows stand, each under the prefix of the registered row kind it answers
 *  for, and returns the reader of how anything the record can name stands: a row as its kind's reader says, and `null`
 *  where its kind was given none; anything else as `documentOutside` says. For a package whose own facts name whatever
 *  the record holds, given by the composition root. Each is begun as it is first asked, so that one may itself ask what
 *  this returns. A prefix of no registered row kind is a defect and throws when the
 *  reader is asked. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingOutside: (
  hold: RecordHold,
  asked: LimitAsked,
  kept: readonly KeptOnDocuments[],
) => readonly Id<string>[] = restingOutsideImpl;

// ---- what is kept beside the record, and was read out of what is expunged ----

/** The two tables of its own by which a package follows the documents that are expunged: `read`, how far it has read the
 *  record's feed of cascades, which never leaves in an export, so that a copy put back reads the feed from its start;
 *  and `gone`, each document it holds something of that the record holds no more, in the column `document`, its bundle
 *  column, with when removing that is next tried (`again_at`) and by which act it was expunged. A mark goes as the last
 *  of what is held of its document, so what rests on a document marked counts for nobody. No purge clears `gone`: a
 *  document purged after it was expunged leaves what was read out of it elsewhere, which still has to go. */
export type ExpungedTables = { readonly read: TableDeclaration; readonly gone: TableDeclaration };

/** Declares the two tables, named `deletions_read` and `gone_document`. The package takes them among its own tables, and
 *  states in its readings (`OwnerReadings` of `kernel/store`) that `gone` says nothing. */
export const declareExpungedTables: () => ExpungedTables = declareExpungedTablesImpl;

/** A document expunged, as its removal in a package is done: the ground and the member that the record's history of it
 *  states, by which the package expunges its own rows; and what the hold answered of what is being removed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedDocument = {
  readonly document: Id<string>;
  readonly ground: ExpungeGround;
  readonly by: Attribution["actor"];
  readonly hold: HoldAnswer;
};

/** What a package gives to follow the documents that are expunged: its store, its hold on the record, its clock, what its
 *  writes are attributed to, its consumer's name and phase, its two tables, and what it alone knows.
 *  - `held` answers which of the documents named it holds anything of, in rows, columns or proposals; one marked already
 *    is not asked of.
 *  - `marks`, if anything is to be done, runs in the transaction that marks the documents, before the marks are written:
 *    it tells what the removal moves for a reader, once, and notes what of the package's own rests on what a package
 *    beneath will remove, whose rows may have gone already. It isn't asked of a document purged by then: what that
 *    moves is told as for any purge.
 *  - `remove` takes out of rows that stay whatever was read out of the document or states what it says, where that
 *    stood, and each id that is a digest of it; it leaves who did what and when, a member's own reason, and what keeps a
 *    row unshown that nobody is shown any more. It is given the hold's answer of the document, or, once that is purged,
 *    of the whole store.
 *  - `under` is each of its tables whose bundle column names the document: their rows of it are expunged after `remove`.
 *  - `elsewhere`, if anything goes by another hold: for each, what the hold is asked of (the whole store, for rows of no
 *    bundle, or a bundle of the package's own) and what then removes it, by an expunging, a row that must stay being
 *    added again without what was read. The document's own expunging, and what is told of it, says nothing of that hold:
 *    a package that gives any owes the package that keeps the holds a feed of them (`despiteHold`).
 *
 *  None of them waits. Each removal is run again until all of them have been let through, so it finds nothing where it
 *  has run. A tombstone's key never holds what the document said. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:tnxf4b — The removal of cited material is never silent
export type OnceExpunged = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly clock: Clock;
  readonly producedBy: Attribution["producedBy"];
  readonly name: ConsumerSpec["name"];
  readonly phase: ConsumerSpec["phase"];
  readonly tables: ExpungedTables;
  readonly held: (tx: Transaction, ctx: CallContext, documents: readonly Id<string>[]) => readonly Id<string>[];
  readonly marks?: (tx: Transaction, ctx: CallContext, documents: readonly Id<string>[]) => void;
  readonly remove: (tx: Transaction, ctx: CallContext, expunged: ExpungedDocument) => void;
  readonly under: readonly TableDeclaration[];
  readonly elsewhere?: (document: Id<string>) => readonly {
    readonly over: WholeStore | OneBundle;
    readonly remove: (tx: Transaction, ctx: CallContext, expunged: ExpungedDocument) => void;
  }[];
};

/** Takes what a package gives, and makes the consumer by which it removes what it read out of each document that is
 *  expunged; the package registers it with `kernel/scheduler` at its start. A package whose rows lie in another scope
 *  than the document can't join the transaction that removes it. So at every firing the consumer reads on in the
 *  record's feed of cascades in the corpus (`cascadesSetOff`), marks each document deleted since of which the package
 *  holds anything, one purged after that too, and removes what is held of it by an expunging of the package's own, on the
 *  same ground and by the same member, the mark last: so each document it held anything of leaves a tombstone. What a
 *  litigation hold stops, and all of it while the record doesn't tell the ground yet, stays marked and is tried again a
 *  day later. The ground and the member are those of `wholeExpunging`, so a purge of the document since takes neither. A
 *  document expunged before the consumer was registered is taken at its first run.
 *
 *  The name is held once in the whole program, so it says whose it is. The phase is below 40, at which what a purge left
 *  stale is rebuilt, and lower than that of every package beneath it that has such a consumer, so that a package finds
 *  the rows beneath it still there in an ordinary run; it never rests on that, since a hold or an earlier run may have
 *  let them go first. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const whenExpunged: (given: OnceExpunged) => ConsumerSpec = whenExpungedImpl;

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

/** Takes a package's store and name, those of its tables whose rows go by a hold of their own (`elsewhere`), a position
 *  to read after (`null` for the start) and a limit (1 to 1,000), and returns the expungings of their rows that went on
 *  under a hold, in order, one for each tombstone, for the feed that the package gives the package that keeps the
 *  holds. `next` is the position to read after, the one given where none is returned. What went by the hold on the
 *  document is told of with the document, and its tables are not named here. `P` is a type of the package's own, so that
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
