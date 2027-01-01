// The contract of `intake/interpretation`: what a document's text means. What the reader of its kind found, and which
// documents name something; the parts interpreted, and for whom; the readings a machine proposes and those members
// state; and what changed between two captures of one address. It keeps what a document names as it appears, interprets
// a part only when a member opens, cites or asks for it, and holds what a machine proposes and what members state apart
// from what was read, never counted with it. Nothing it says of a document outranks its bytes. It lives in the corpus.
//
// The text itself is `intake/text`'s, which alone says what of it is missing, and where; everything here that rests on
// that asks it (`passageParts`, `textsHeld`). The work of reading is `intake/acquisition`'s, which stands above: it has a
// document's kind judged and read here, and lands what was found, by `KindLanding`, and it answers what only it knows
// (`registerAbove`).
//
// Everything is kept for a document, never for bytes alone: two documents of the same bytes are read apart, and no
// answer about the one tells that the other is held. A document the call may not see answers exactly as one that is not
// held, in every item that takes a context, and is left out of every list and count. A document held out of use gives
// nothing drawn from it, whatever was read before; each item asks `intake/file-safety` anew at each call. Nor does one
// whose bytes were altered and are sound again, until it was read anew: what was found, or drawn, before
// `soundSince` is given by no item here.
//
// A call made for a member who is away reads here as that member would, and keeps nothing: every act is an op, which
// such a call does not reach, and the one function that keeps something for its caller, `interpretCited`, throws for
// it.
//
// Rule: what is kept inside the team. The words of a document that lie in a text kept inside the team are given to no
// caller but a member, signed in or away, and the scheduler's own call, which answers nobody: `keptFrom` of `intake/text`
// says which. An item that refers to this rule leaves out what holds such words, by the place of the words it would give,
// and says so by `membersOnly`; where that leaves nothing it refuses as `not_a_session`.
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team

import type { FigureStanding } from "@civicsmith/found-calc";
import type { CivilPeriod } from "@civicsmith/found-civil-time";
import type { CellKind, CellUndeterminedCode, Detection } from "@civicsmith/found-formats";
import type { View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { ReadingPiece } from "@civicsmith/found-reading";
import type {
  AssessmentWhy,
  ChangeVerdict,
  ChangeWhy,
  Confirmation,
  Connection,
  Layer,
  Significance,
  TrailNote,
} from "@civicsmith/found-recognisers";
import type { Cap } from "@civicsmith/found-text-chain";
import type {
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  InformationId,
  NothingCaptured,
  PositionMalformed,
  Purpose,
  PurposeUnknown,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { LaterHeldTold, Reviewing } from "@civicsmith/intake-review";
import type {
  AcquisitionPage,
  BodyText,
  DocumentProfile,
  NoText,
  PlaceFinding,
  PlaceOutside,
  PlaceRefused,
  ReadingUnderWay,
  RegistrationRefused,
  TextComplete,
  TextHeld,
  TextKeeping,
  TextLookBound,
  TextUntold,
  TextWaiting,
} from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { despiteHold } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  FilesUnavailable,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  RouteAbsent,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Looks } from "@civicsmith/slice-looks";
import type { Entities, EntityUnknown } from "@civicsmith/substrate-entities";
import type { Time } from "@civicsmith/substrate-time";
import { interpretCited as interpretCitedImpl } from "./src/asking.ts";
import { registerPurposeWords as registerPurposeWordsImpl } from "./src/bearing.ts";
import {
  CLEANED_MAX as CLEANED_MAXImpl,
  DATA_MAX as DATA_MAXImpl,
  INTERPRETATION_PACKAGE as INTERPRETATION_PACKAGEImpl,
  NAMES_MAX as NAMES_MAXImpl,
  PART_ASK_ID as PART_ASK_IDImpl,
  PARTS_MAX as PARTS_MAXImpl,
  TABLE_CELLS_MAX as TABLE_CELLS_MAXImpl,
  WHAT_IS_READ as WHAT_IS_READImpl,
} from "./src/declare.ts";
import { readingWordsExpungedUnderHold as readingWordsExpungedUnderHoldImpl } from "./src/forgetting.ts";
import { judgeKind as judgeKindImpl, kindReadersNewer as kindReadersNewerImpl } from "./src/judging.ts";
import {
  followPicture as followPictureImpl,
  followWords as followWordsImpl,
  landKind as landKindImpl,
  voidKind as voidKindImpl,
} from "./src/landing.ts";
import {
  acceptReading as acceptReadingImpl,
  askForReading as askForReadingImpl,
  cellsIn as cellsInImpl,
  compareCaptures as compareCapturesImpl,
  contentOf as contentOfImpl,
  declineReading as declineReadingImpl,
  documentsNaming as documentsNamingImpl,
  interpretedParts as interpretedPartsImpl,
  interpretPart as interpretPartImpl,
  openPart as openPartImpl,
  openReadingProposals as openReadingProposalsImpl,
  proposedParts as proposedPartsImpl,
  proposeReading as proposeReadingImpl,
  READING_FREE_WORDS as READING_FREE_WORDSImpl,
  READING_WORK as READING_WORKImpl,
  statedReadings as statedReadingsImpl,
  stateReading as stateReadingImpl,
  withdrawStated as withdrawStatedImpl,
} from "./src/ops.ts";
import { readAsKind as readAsKindImpl } from "./src/reading.ts";
import { INTERPRETATION_READINGS as INTERPRETATION_READINGSImpl } from "./src/readings.ts";
import { interpretationRebuild as interpretationRebuildImpl } from "./src/rebuilding.ts";
import { contentRead as contentReadImpl } from "./src/saying.ts";
import {
  registerAbove as registerAboveImpl,
  registerDimensions as registerDimensionsImpl,
  startInterpretation as startInterpretationImpl,
} from "./src/start.ts";
import {
  laterAmong as laterAmongImpl,
  standingOfData as standingOfDataImpl,
  statesOfData as statesOfDataImpl,
  statesOfDocuments as statesOfDocumentsImpl,
} from "./src/states.ts";
import { kindsTold as kindsToldImpl } from "./src/told.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, its id kind `PART` and its
 *  dependencies. Every row about a document names it, so a purge of the document takes them all. What documents name and
 *  what members stated are exported. What waits, the machine's proposals, and which parts were interpreted and for what,
 *  never are, in either kind of a team's copy: the names, dates and memberships drawn from a part are kept by the
 *  packages that hold them, and its cells are read from the file each time. The words by which names are found are
 *  derived (`interpretationRebuild`). No table here says who a source is. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:fycvfs — A project's interest in material is a property of the project
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INTERPRETATION_PACKAGE: PackageDeclaration<CorpusScope> = INTERPRETATION_PACKAGEImpl;

/** What this package's exported rows tell a check of an export: that they name nothing it follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INTERPRETATION_READINGS: OwnerReadings = INTERPRETATION_READINGSImpl;

/** This package's handle, given by the composition root to the packages that ask what a document says or have it
 *  interpreted. */
export type Interpreting = Branded<object, "Interpreting">;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back, after
 *  `textRebuild` of `intake/text`: it makes again the words that names, and the rows that the same data, are found by.
 *  Requests to interpret, proposals and which parts were interpreted never leave, so none comes back. A stated reading
 *  does, and the names of one not withdrawn are given to `substrate/entities` once more when its document is in use,
 *  which adds nothing where they were resolved before. A part is interpreted anew once somebody opens it, which draws no
 *  dates, or cites or asks for it; whoever keeps citations hands them over again (`interpretCited`), or dates still owed
 *  as the copy was made are never drawn. */
export const interpretationRebuild: (interpreting: Interpreting) => OwnerRebuild = interpretationRebuildImpl;

/** Answers the view of the team's active jurisdiction profiles at the moment asked, with none chosen that of every
 *  profile held but the test ones. Never kept between calls. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
export type ViewReader = () => View;

/** What this package is given at startup, its hold on work bound with `READING_WORK`. It reaches entities, ties and time
 *  through ops alone, but for what `registerDimensions` gives. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InterpretationStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly looks: Looks;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly view: ViewReader;
  readonly contribute: ContributeReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given; registers its two consumers and the row kind of `PART_ASK_ID`; gives the log of
 *  looks its frontier's channels `held` and `mention` at the meaning level; gives `intake/withholding` what forgets a
 *  document that is removed (`registerDocumentForgetter`), which leaves a tombstone for each table: what it names,
 *  proposals and stated readings with their quotes, and what was interpreted; provides every op below; and returns the
 *  handle, with the hold by which `intake/acquisition` lands what was found, or refuses. Called once, at startup, after
 *  `startText` of `intake/text`; the root gives the hold to `startAcquisition` alone.
 *
 *  `part-asked` interprets the parts that wait because somebody opened, cited or asked for them, as the table below
 *  says, one part at a time of what one member asked for, so that a long request holds up no other. `part-again`
 *  interprets those that wait again by themselves; and it follows
 *  `useChangesAfter` of `intake/file-safety`: as a document comes into use, the interpreted agendas with a link to one
 *  of its addresses wait again. A part that somebody then opens, cites or asks for is `part-asked`'s. Each takes a
 *  claim before it begins, lands each kind of a part in a transaction of its own, and writes what completes it last. Where more is due than a batch, each takes first what serves an objective's open gap, then
 *  an aspiration in force (`registerAbove`), then what has waited longest; what has waited longer than a day goes
 *  before all three. No order holds between a part and a reading again that wait together: a part interpreted from the
 *  earlier reading waits again as the later one lands (`landKind`).
 *
 *  Each run of a kind's reader is given to the log of looks in the transaction that lands what it found, under an
 *  `extraction`, at the meaning level, saying how the text stands (`TextLookStands` of `intake/text`), with the
 *  condition `no_reader` where the kind of document has none; and each attempt to resolve a name, once
 *  `substrate/entities` answered it, under a `derivation`, one that matched nothing too. All are the system's own
 *  looks, made in the consumers' calls and none in a member's. A look at a name tells whoever sees the document that
 *  the part naming it was interpreted, and when, and names no act, member, run or project. */
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:arfq6z — What each level's looks record
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startInterpretation: (
  start: InterpretationStart,
) => Outcome<
  { readonly interpreting: Interpreting; readonly kinds: KindLanding },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startInterpretationImpl;

/** The code of a look's detail here: a document's kind's reader ran, which carries a `TextLookStands` of `intake/text` as
 *  the value `stands`; or a name was looked up. */
// canon:arfq6z — What each level's looks record
export type KindLookDetail = "content_read" | "name_looked_up";

/** What `intake/acquisition`, which stands above, answers here: whether a program, by its function and version, has a
 *  live calibration, by which alone it may propose a table and have one taken up; and what reading a document serves
 *  now, for the order of work. */
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export type AboveInterpretation = {
  readonly measured: (engine: string, version: string) => boolean;
  readonly serves: (document: Id<string>) => "objective_gap" | "aspiration" | null;
};
/** They are registered already. */
export type AboveRegistered = "above_registered";
/** Takes the hold and those answers, which `startAcquisition` of `intake/acquisition` gives, and registers them; there is
 *  one. Until it is, a proposed table is refused (`table_engine_unmeasured`), and what has waited longest goes first. */
export const registerAbove: (kinds: KindLanding, above: AboveInterpretation) => Outcome<true, AboveRegistered> =
  registerAboveImpl;

// ---- the choice: what is always read, and what only when asked ----

/** What is done for every document released for use: `profile`, what it is, on each axis; `text`, all of it, as units
 *  each with its place, searched as they land; `content`, what the reader of its kind finds in it, the names among it
 *  carried as they appear. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
// canon:jcjkvd — References in a reading are carried as they appear, not resolved to entities here
export type AlwaysRead = "profile" | "text" | "content";

/** What is done for a part of a document only once a member opens it, cites it or asks for it. `cells`: the typed cells
 *  of a sheet or a table. `names`: each name resolved to an entity the team knows, where one is. `dates`: the
 *  document's own dates drawn out, for a part a finding cites or a member asked for, and never for one only opened.
 *  `agenda_files`: which of an agenda's files belong to which of its items, read from where their links stand: on a
 *  page, or, of an office file or a web page, in which paragraph. An item begins at the line of its subject, where one
 *  such line alone stands before its number, else at the line of its number, and goes on to where the next one begins.
 *  A link that two items may hold is tied to neither: one that stands between two numbers with no such line, or two, or
 *  where text between that line and the number, or before the link, was not read. Nor is one that stands after the line
 *  that carries the number of a web page's last item, since nothing says where that item ends. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:9h9mg8 — From readings to entities
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export type InterpretKind = "cells" | "names" | "dates" | "agenda_files";

/** The stated choice. Not all content is interpreted, and that is meant: a document nobody has opened, cited or asked
 *  about is whole, searched and citable, and is never told as owed, late or failed. Nothing is interpreted for its
 *  size, or by a sweep. */
// canon:1q6wfe — That not all content is interpreted is stated in the intake contract as a choice, not an optimization
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
export const WHAT_IS_READ: {
  readonly always: readonly AlwaysRead[];
  readonly whenAsked: readonly InterpretKind[];
} = WHAT_IS_READImpl;

// ---- where a document's text stands ----

/** What a document is, short of how that was judged: what its bytes are, `null` where that could not be told, with the
 *  type that has no reader; what kind of document it is, the others it also is, how it is watched for change, and why
 *  where nothing recognized it. `entries` is of a document watched by its membership, `null` for any other: whether
 *  the entries of the list it holds were read; `in_part`, where its reader was given part of the text alone
 *  (`contentOf`'s `ofPart`), so that an entry it does not list may stand in the rest; `not_yet` while its first reading
 *  goes on; or why they were not. A list that is `in_part`, or with such a reason, is compared by its substance alone,
 *  and whoever watches it says so. */
// canon:edrfst — A content type declares its monitoring contract, and the stack does not decide it
// canon:cjsybp — The contracts are substance, membership and unmonitorable
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export type KindTold = {
  readonly format: Pick<DocumentProfile["format"], "format" | "unread">;
  readonly kind: Pick<DocumentProfile["kind"], "type" | "also" | "watching" | "why">;
  readonly entries: "read" | "in_part" | "not_yet" | ContentUnread | null;
};

/** Nothing is told of what a document is: it is out of use; no part of it has been read yet, nor its reading refused;
 *  its rows are held as a public register's (`registerRegisterFiles` of `intake/text`); or it is a source cited and not
 *  captured. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type KindUntold = "held" | "waiting" | "register_rows" | "no_capture";

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents (`intake/text`), and returns what
 *  each is, or why nothing is told of it, in the order asked, or `null` for one the call may not see or that is not
 *  held; more than that is a defect and throws. It answers the scheduler's own call as it does a member's, for the
 *  packages that watch addresses and for a search by kind or format. What it says of a document changes only as the
 *  document goes into use or out of it, as the first piece of its first reading lands, and as a reading of it ends or
 *  its text is cleared (`readingsAfter` of `intake/text`). */
// canon:edrfst — A content type declares its monitoring contract, and the stack does not decide it
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
export const kindsTold: (
  interpreting: Interpreting,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (KindTold | KindUntold | null)[] = kindsToldImpl;

// ---- what a document says ----

/** One thing a document's reader found in it: its kind; the key its source gives it, which stays the same from one
 *  fetch to the next; the document's own words for it; its named facts; every place it was read at, none where the
 *  container gives none; and whether a machine read any of that text from a picture, so that it is never shown as the
 *  publisher's writing. It is carried as it appears, and says nothing of who or what it is, all but what
 *  `found/jurisdictions`' `contactFinder` reads in it as a telephone number or a street address, which goes by shape
 *  and cannot tell whose. A telephone number is left out of every thing, whatever the kind of document, and so an
 *  office's too, which is nobody's own but isn't told from a person's. A street, its house number with it, stays in
 *  what an agenda, minutes or a staff report names: it may be the place a matter is about or somebody's home, nothing
 *  tells which, and nothing here marks one as a home. It is left out of what a document of any other kind names, a
 *  staff directory and a roster among them. The label and the facts then lack those words; a key that holds any of them
 *  is `null` and never cut, so one that holds a street stays whole in those three kinds; and the fact `leftOut` lists
 *  what was left out, `phone`, `street_address` or both, in those three `phone` alone. The kind meant is the one whose
 *  reader found the thing (`type` of `contentOf`), whatever else the document also is. A fact that its reader gives as a
 *  number, a sum, a count or a system's own id, is no text and is not looked through.
 *
 *  A number that `contactFinder` finds only with the name beside it ("Phone", then "612 345 678") is a telephone's here
 *  wherever a thing or a fact of that document has it whole, no piece of a longer identifier: the heading over its cell;
 *  and the name of a register's field as the page writes it, but no name of a reader's own. Where the text doesn't tell
 *  cells or their columns apart, as in a page of a PDF, a slide, a word-processing document's cells and a page's row over
 *  several columns, it is any heading shortly above; and then only for seven digits or more
 *  that aren't written as a date, hours, an amount, a docket's or a parcel's number is, aren't a thing's key, and stand
 *  after no total and no word of another thing's, "Permit 1354679". On a page only a line of headings names them
 *  (`telephoneHeadings`, `found/jurisdictions`), and no word in a name. A line of a budget keeps its figures.
 *
 *  No word left out is kept here. A name is found by the words left of it, and a thing in its document by its
 *  `places`, which its reader gave over the whole text, and never by its label. The document's text keeps the words, where a search
 *  finds them. A street is told only by the words of the active profiles' language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
// canon:jcjkvd — References in a reading are carried as they appear, not resolved to entities here
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type Named = {
  readonly kind: string;
  readonly key: string | null;
  readonly label: string | null;
  readonly facts: Readonly<Record<string, JsonValue>>;
  readonly places: readonly AsData<Extent>[];
  readonly machineRead: boolean;
};

/** Why a document's reader found nothing to list: its kind has no reader; the reader ran and failed; the active
 *  profiles lack the words it reads by; or too much of the text is undetermined to read honestly. A reader that ran
 *  and found nothing says so by an empty list and none of these. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export type ContentUnread = "no_reader" | "reader_failed" | "words_lacking" | "text_undetermined" | "no_text";

/** Takes a document, a position (or `null`) and a limit, and answers what the reader of its kind found: the kind of
 *  document, the facts of the document whole and whether a machine read any of the text they rest on; why nothing was
 *  read, `null` where it was; whether the reader was given part of the text alone (`ofPart`), the rest being over what
 *  it takes, or on pages or in parts whose text is missing (`textLost`); and what it names, in the order read. None of
 *  it is a finding: a register is a reading. What `Named` leaves out is left out of the facts too, and the fact
 *  `leftOut` says which. Where the facts are more than one answer to the assistant holds, or, of a document that names
 *  anything, more than half of that, so that there is room for what it names, the longest are not given, on this page
 *  or any other, and the fact `notShown` names them: what they were read from is read by `readText` of `intake/text`. A
 *  member is given all.
 *
 *  Until the document's first reading has ended it refuses `text_waiting`, since the reader runs over the whole text;
 *  and so it does while pages of it are read again, from the first of their words until that reading ends.
 *  The reader is given the document's own text, and never the words an engine read in a picture beside it: `ofPart`
 *  says nothing of one, and what its words name is found by a search and read at the picture's place. The facts of the document whole, which have no place, are kept wherever any of its text
 *  is; so is each thing found, since its places are where its number stands and not where its reader took all that is
 *  said of it, but for an item of an agenda, which is kept where any of the text is from the number before it to its own
 *  (rule: what is kept inside the team). Admitted to a member's session and to the assistant. */
// canon:wwq7da — Reading
// canon:2dec2a — A reading is a form content takes, not what content is
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
// canon:teq1en — A content type is a recognizer plus three functions: read, assess change, name connections
// canon:r41vrc — A budget and a financial report are two types of content, each with its reader
export const contentOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<Named> & {
    readonly type: string | null;
    readonly facts: Readonly<Record<string, JsonValue>>;
    readonly factsMachineRead: boolean;
    readonly why: ContentUnread | null;
    readonly ofPart: boolean;
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed | NotASession,
  "look"
> = contentOfImpl;

/** Takes the handle, the call's context, a document, a position (or `null`) and a limit, and returns what `contentOf`
 *  answers, or refuses as it does: for a package that reads on a member's behalf where no op is reached, as while they
 *  are away. What is kept from the call is left out as there, and `membersOnly` says so; where that leaves nothing it
 *  isn't refused, and there are no items (rule: what is kept inside the team). */
// canon:wwq7da — Reading
export const contentRead: (
  interpreting: Interpreting,
  ctx: CallContext,
  asked: { readonly document: Id<string>; readonly after: string | null; readonly limit: number },
) => Outcome<
  AcquisitionPage<Named> & {
    readonly type: string | null;
    readonly facts: Readonly<Record<string, JsonValue>>;
    readonly factsMachineRead: boolean;
    readonly why: ContentUnread | null;
    readonly ofPart: boolean;
    readonly membersOnly?: true;
  },
  DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed
> = contentReadImpl;

/** A document that names what was asked: the document, how much of it was read, `null` while it is being read for the
 *  first time; what it names, with whether a machine read that from a picture, and the first place; whether this copy
 *  has had that name resolved to an entity since it was made or put back, which happens only for a part somebody
 *  opened, cited or asked for, and for what a member stated; and, where it is a member's stated reading that names it
 *  and not the document's own, which one, whose and when, with whether they took it up from a machine's proposal and
 *  whether the document still has the words it was held to (`StatedReading`), `null` for what was read here. What a
 *  member stated is labeled as theirs wherever it is shown, never as read here. */
// canon:9h9mg8 — From readings to entities
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type DocumentNaming = {
  readonly document: InformationId;
  readonly complete: TextComplete | null;
  readonly named: Omit<Named, "facts" | "places">;
  readonly place: AsData<Extent> | null;
  readonly resolved: boolean;
  readonly stated: {
    readonly reading: StatedReadingId;
    readonly by: Actor;
    readonly at: Instant;
    readonly fromMachine: boolean;
    readonly still: boolean | null;
  } | null;
};

/** Takes a key as a source gives it, or a name, a position (or `null`) and a limit, and answers the documents that name
 *  it, newest first: a key exactly; a name by all its words, in one name, whatever their case. It searches what the
 *  documents' readings name, and what members stated of them or took up from a proposal, until they withdraw it, each a
 *  row of its own. A proposal nobody has decided, and one set aside, is never among them. It counts nothing, and never
 *  says that no other document names it: one not listed may be unread, or read in part, or have pages that are being
 *  read again, or name it by what `Named` leaves out, or only in the words of a picture beside its text, which a search
 *  finds and this does not (`contentOf`). An answer may hold few or none and still give a place to read on after, where
 *  the search stopped short among what the call may see; what it may not see never makes it stop short. Nothing more
 *  may follow. A name whose words are kept inside the team (`keptFrom` of `intake/text`) is none to a caller that is no
 *  member, and no answer says so, since that would tell that the name stands there. Admitted to a member's session and
 *  to the assistant. */
// canon:9h9mg8 — From readings to entities
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:m3nb22 — A count is a disclosure
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const documentsNaming: Op<
  {
    readonly names: { readonly key: string } | { readonly label: string };
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<DocumentNaming>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = documentsNamingImpl;

// ---- interpreting a part ----
//
// How one kind of interpretation of a part stands (`InterpretStands`). A part has the kinds it can have from the moment
// it is first opened, cited, asked for or accepted from a proposal; `dates` it has once it was cited or asked for.
//
//   from             what happens                                              to
//   (none)           opened, cited, asked for, or accepted from a proposal     waiting
//   waiting          the document is out of use or its text is not read; or,   waiting; no try is counted
//                    but for `cells`, its first reading has not ended,
//                    or words landed of pages still being read again
//   waiting          a run takes it under its claim, and writes what it found  done, or not_done with why
//   waiting          the run dies, or a package it asks can't answer now       waiting, one try more; taken up again when
//                                                                              the claim has expired
//   waiting          that was its third try                                    not_done (`reader-ended`, or that code)
//   waiting          while a run is at it the document is read again, its      waiting; what that run found is not
//                    text is cleared, or it goes out of use                    written, and no try is counted
//   waiting          asked for once more                                       waiting; the reason is added, and a run
//                                                                              under way is done only once it gave its
//                                                                              dates for that one too
//   not_done         opened, cited or asked for again                          waiting, no try counted
//   done             opened, cited or asked for again                          done; a new reason is kept, and its dates
//                                                                              are owed to `substrate/time` until they
//                                                                              are given for it too
//   done, not_done   the document is read again, whole or on pages the part    waiting (`landKind`)
//                    has, or `voidKind`
//   done, not_done   of `agenda_files`: a file at one of its links comes into  waiting
//                    use, or a picture beside the text was read
//   not_done         `no_text`, at the place of a picture whose words land     waiting
//   any              the document is expunged, or a team's copy is put back    (none)
//
// A run asks anew, before each thing it gives another package and in each commit, whether the document is in use and
// the reading it read is the one held; and, in the commit that says `done`, for which reasons the part then is.
//
// What was drawn stays where it is held through each of these but the last; as a part is done once more, what the new
// reading no longer gives is marked so (`InterpretedPart`).

/** The id of a member's request to interpret a part: prefix `PART`, opaque. What is drawn for the request names it, and
 *  it resolves for a call that sees the document and all the request was for; in a copy put back for nobody. */
// canon:dcw5xt — An id carries no count and is never issued again
export const PART_ASK_ID: IdKind<"PART"> = PART_ASK_IDImpl;

/** How one kind of interpretation of a part stands: it waits its turn; it is done, with how many cells, names, dates or
 *  files it found (of a web page's, only files linked from one of its items, and none of the site's own menus) and of
 *  how many names it resolved (`null` for the other kinds), which may be none; or it could not be done, with why: no
 *  text was read at that place (`no_text`), which is never told as none found; for names, dates and an agenda's files,
 *  the reader of the document's kind gave nothing to go by, with the code `contentOf` gives (`why`), or none looks for
 *  such a thing in documents of that kind (`no_reader`); some of an agenda's links were not read, or one that may
 *  belong to an item cannot be placed at it, as one that two items may hold or that stands after the last number of a
 *  web page's (`links-unread`), those that can being given all the same; the reader of the document's kind was given
 *  only part of the text (`contentOf`'s `ofPart`), and not all of this part, whose text is over what it takes, is
 *  missing, or is the words read in a picture beside the text (`text_given_in_part`), what it found being given all the
 *  same; the document no longer has that place since it was read again (`place_gone`); the program ended at every try
 *  (`reader-ended`); or the code of the package that said so. One not done is tried again whenever somebody opens,
 *  cites or asks for the part again. While the document is out of use, or its text was not read, it waits, and until
 *  its first reading has ended all but its cells does, as while pages of it are being read again. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export type InterpretStands =
  | { readonly stands: "waiting" }
  | { readonly stands: "done"; readonly found: number; readonly resolved: number | null }
  | {
      readonly stands: "not_done";
      readonly why:
        | ContentUnread
        | "links-unread"
        | Extract<TextLookBound, "text_given_in_part">
        | "place_gone"
        | "reader-ended"
        | ForeignCode;
    };

/** One reason a part was interpreted: a member's request, with who, when, the question and project it was for, and,
 *  where the part was proposed to them, the proposal and how they took it up; or a finding that cites the part. A
 *  reason is given whole, and only to a call that sees all of it: the question and the project both, or the finding.
 *  To any other nothing of it is given, not who asked nor when. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type InterpretedFor =
  | {
      readonly how: "asked";
      readonly ask: Id<"PART">;
      readonly by: Actor;
      readonly at: Instant;
      readonly for: Purpose;
      readonly from: { readonly proposal: WorkProposalId; readonly uptake: ReadingUptake } | null;
    }
  | { readonly how: "cited"; readonly finding: Id<string> };

/** A part of a document that is interpreted, or is to be: its place; how each kind stands that the part can have; and
 *  the reasons the call may see.
 *
 *  That a part is interpreted is told to whoever sees the document, and with it that somebody opened it, cited it or
 *  asked for it. Who, and for what, is told by a visible reason alone. A part a member only opened, and one interpreted
 *  for a question, a project or a finding the call may not see, both give no reason. Dates are never drawn for an
 *  opening, so where `dates` is among the kinds somebody cited the part or asked for it, and that much is told. Each
 *  date is given to `substrate/time` with every request and finding it was drawn for, and who sees it is said there.
 *
 *  Names, dates and an agenda's files are each tied to a passage, and none can be cited before the document's first
 *  reading has ended (`citedFacts` of `intake/text`); so until then these kinds wait, and `cells` alone does not. When
 *  a document is read again, each part interpreted is interpreted once more from the new reading, for the reasons it
 *  already has, on the pages that were read again; meanwhile it reads `waiting`. What was drawn from the earlier
 *  reading stays where it is held, at the passage it was drawn from, and is moved nowhere; each name, date and
 *  membership the new reading no longer gives is marked so by the package that holds it, which this one tells, but for
 *  one at a place whose text the document's reader was not given whole this time, which says nothing of whether it
 *  still stands there. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:fycvfs — A project's interest in material is a property of the project
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:9h9mg8 — From readings to entities
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export type InterpretedPart = {
  readonly part: AsData<Extent>;
  readonly kinds: readonly { readonly kind: InterpretKind; readonly state: InterpretStands }[];
  readonly for: readonly InterpretedFor[];
};

/** Takes a document, a position (or `null`) and a limit, and answers the parts of it that are interpreted, in the
 *  document's order: what the document's page states. None is an intended state. Admitted to a member's session and to
 *  the assistant. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:1q6wfe — That not all content is interpreted is stated in the intake contract as a choice, not an optimization
export const interpretedParts: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<InterpretedPart>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | PositionMalformed,
  "look"
> = interpretedPartsImpl;

/** Takes a document and a part of it a member has open, and has it interpreted where it is not yet, but for its dates,
 *  answering how it stands. What is kept is that the part is interpreted, and never that it was opening it that had it
 *  so, nor who opened it. It carries no rung, on the ground of machinery: a screen calls it as it shows the part.
 *  Admitted to a member's session. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const openPart: Op<
  { readonly document: string; readonly part: JsonValue },
  InterpretedPart,
  ArgumentsMalformed | NotASession | DocumentUnknown | DocumentNotInUse | NoText | PlaceRefused,
  "authored"
> = openPartImpl;

/** Takes a document, a part of it (the whole, where that is what is named) and what it is for, and asks for the part
 *  to be interpreted, as the member's act, answering it. A long part is interpreted in the background. Of a document
 *  still being read for the first time, all but its cells waits until that reading ends. Admitted to a session of a
 *  member who holds contribute. Rung: reversible. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
// canon:9h9mg8 — From readings to entities
export const interpretPart: Op<
  { readonly document: string; readonly part: JsonValue; readonly for: Purpose },
  InterpretedPart,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | PurposeUnknown,
  "authored"
> = interpretPartImpl;

/** Takes the handle, the context of the call that cited it, or of the citing package's own scheduled call that hands it
 *  over later, a document, the part cited and the finding that cites it, already committed with its edge to the
 *  document, keeps that the part is to be interpreted, its dates included, and has the alarm set for it; or refuses.
 *
 *  Whoever records a citation keeps it as owed in the commit that records it, calls this after that commit, and calls
 *  again until it is answered, so none is lost with a call that was. Once answered, the interpreting is owed here, in
 *  this copy (`interpretationRebuild`): it waits while the document is held or not read, and goes on when that ends.
 *  Called again for the same finding and part it adds nothing, and has tried again what is `not_done`. A call made for
 *  a member who is away cites nothing, so one is a defect and throws. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:p832q6 — No transaction spans two scopes
export const interpretCited: (
  interpreting: Interpreting,
  ctx: CallContext,
  cited: { readonly document: Id<string>; readonly part: Extent; readonly finding: Id<string> },
) => Promise<Outcome<true, DocumentUnknown | PlaceOutside, Partial<PlaceFinding>>> = interpretCitedImpl;

/** A part proposed for interpreting without any machine model: its place, and the words of the question or project
 *  found there. It is a proposal, worked out as it is asked for and kept nowhere, and is interpreted only once a
 *  member asks for that part. What a model proposes comes through `proposeReading`. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export type PartProposed = {
  readonly part: AsData<Extent>;
  readonly words: readonly string[];
  readonly interpreted: boolean;
};

/** Answers the words a question or a project states itself in, or `null` where the call may not see it or they cannot be
 *  read. */
export type PurposeWordsReader = (ctx: CallContext, purpose: Purpose) => readonly string[] | null;

/** It is registered already. */
export type PurposeWordsRegistered = "purpose_words_registered";

/** Registers the reader of the package that keeps questions and projects; there is one. Until then `proposedParts`
 *  refuses. */
export const registerPurposeWords: (
  interpreting: Interpreting,
  reader: PurposeWordsReader,
) => Outcome<true, PurposeWordsRegistered> = registerPurposeWordsImpl;

/** The words of the question or project cannot be read. */
export type WordsUnreadable = "words_unreadable";

/** Takes a document, a question or project, a position (or `null`) and a limit, and answers the parts of the document
 *  that hold its words, those that hold the most first. No machine model is asked, and nothing is kept of the asking.
 *  Admitted to a member's session. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:x2ecqv — A member's own search, view or read is not an observation
export const proposedParts: Op<
  { readonly document: string; readonly for: Purpose; readonly after: string | null; readonly limit: number },
  AcquisitionPage<PartProposed>,
  | ArgumentsMalformed
  | NotASession
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PurposeUnknown
  | WordsUnreadable
  | PositionMalformed,
  "look"
> = proposedPartsImpl;

/** The part is not interpreted in this copy: nobody has opened it, cited it or asked for it since the copy was made or
 *  put back. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
export type PartNotInterpreted = "part_not_interpreted";

/** The part is no range of a sheet and no table of a word-processing document. A table on a PDF's page is not one: its
 *  text is the page's. */
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export type NotCells = "not_cells";

/** The file could not be read for its cells. The refusal tells its reader's code, as the fact `reason` (`RefusalFact` of
 *  `kernel/ops`), with the reader as its owner. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type CellsUnreadable = "cells_unreadable";

/** One cell: its row and column as the sheet numbers them; its text, a formula's being the value the file last kept,
 *  or `null` with why it is undetermined; what it is where that is not text or a number as written, with what the file
 *  stores; and its formula, `null` for none. A formula the file holds and that cannot be written out is `null` too,
 *  and `undetermined` says so beside the value. No formula is worked out here. */
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
export type CellShown = {
  readonly row: number;
  readonly column: number;
  readonly text: string | null;
  readonly undetermined: CellUndeterminedCode | null;
  readonly kind: CellKind | null;
  readonly stored: string | null;
  readonly formula: string | null;
};

/** Takes a document, an interpreted part of it that is a range or a table, and the row to begin at (or `null`), and
 *  answers its cells row by row, empty ones left out, with the row to read on from, `null` after the last. One answer
 *  to a member holds at most `limit.reading.answer_cells` of `found/runtime-limits`. A row is never divided: one that
 *  holds more than an answer does is given whole and alone, and a narrower range of it is asked for as a part. The cells are read from the
 *  captured file each time and never stored, and no row is taken for a header. Of a sheet or a delimited file larger than
 *  `limit.table.bytes` none can be read, nor of a delimited file of more cells than `limit.table.cells`, whatever range is
 *  asked for (`cells_unreadable`, and `over-limit` for the part), though its text is read whole. A cell is judged by its
 *  own place (rule: what is kept inside the team), and `membersOnly` said wherever the part asked for touches a text kept
 *  so, empty cells of it too. Admitted to a member's session and to the assistant. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export const cellsIn: Op<
  { readonly document: string; readonly part: JsonValue; readonly fromRow: number | null },
  { readonly cells: readonly CellShown[]; readonly nextRow: number | null; readonly membersOnly?: true },
  | ArgumentsMalformed
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | PartNotInterpreted
  | NotCells
  | CellsUnreadable
  | FilesUnavailable
  | NotASession,
  "look"
> = cellsInImpl;

// ---- readings a machine proposes, and readings members state ----
//
// A proposal is open until a member takes it up, for good (`acceptReading`), or sets it aside (`declineReading`), and may
// take it up later. A reading of the document again, or its going out of use, decides nothing: it is refused, or not listed,
// meanwhile, and open still. It goes when the document is expunged, and leaves no copy. A stated reading stands from the
// member's act until `withdrawStated`, for good; a document read again changes only what `still` says of it.

/** One thing proposed or stated as named in a document: its kind; its key, where the document gives an identifier; its
 *  label; the place it is named at; the words there, exactly as the document has them; and its facts. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
export type NameStated = {
  readonly kind: string;
  readonly key: string | null;
  readonly label: string | null;
  readonly place: JsonValue;
  readonly quote: string;
  readonly facts: Readonly<Record<string, JsonValue>>;
};

/** One cell of a table proposed: its row and column from 1, how many of each it spans, and its text. */
export type TableCellStated = {
  readonly row: number;
  readonly column: number;
  readonly rows: number;
  readonly columns: number;
  readonly text: string;
};

/** Whom or what data is of, or where: an entity of the registry by its id, or by an alias, which stands for the one
 *  entity that has it, looked up at each use, and for nobody where none has it, or several. */
export type SubjectMeasured = { readonly entity: string } | { readonly name: string };

/** What data measures: what is counted, in a few words, as "votes cast"; and of whom or where. Two are the same where
 *  the words are, letter for letter but for their case and the space between them, and the entities are, every one of
 *  them told. Any other two can't be told to be the same, and count as different. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
export type DataMeasured = { readonly what: string; readonly of: readonly SubjectMeasured[] };

/** Where a document says something, and the words there, exactly as it has them. */
export type SaidAt = { readonly place: JsonValue; readonly quote: string };

/** What a document says of data it holds: the part that holds it, `null` for the whole; and what the data measures, for
 *  which period and how settled it is, each with the words that say so, never a file's name, an address or the day of
 *  capture, or `null` where the document doesn't say: undetermined, and no standing so is taken for final. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export type DataStated = {
  readonly part: JsonValue;
  readonly measures: (DataMeasured & SaidAt) | null;
  readonly period: (AsData<CivilPeriod> & SaidAt) | null;
  readonly standing: ({ readonly is: Exclude<FigureStanding, "undetermined"> } & SaidAt) | null;
};

/** What a reading apart from the document's own says of it. `names`: what it names. `data`: what it says of the data it
 *  holds. `table`: how the text in a
 *  rectangle of a page stands as a table, each cell's words being the page's own. `cleaned`: the text of a place
 *  cleaned or normalized, which is a further derivation: it is never shown as the document's words, never quoted as
 *  them, and never a transcription. */
// canon:0z3x76 — What the assistant may propose in extraction
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export type ReadingContent =
  | { readonly of: "names"; readonly names: readonly NameStated[] }
  | { readonly of: "data"; readonly data: readonly DataStated[] }
  | {
      readonly of: "table";
      readonly place: JsonValue;
      readonly rows: number;
      readonly columns: number;
      readonly cells: readonly TableCellStated[];
    }
  | { readonly of: "cleaned"; readonly place: JsonValue; readonly text: string };

/** Parts of a document proposed for interpreting, for a question or project, each with the words there that bear on it,
 *  exactly as the document has them. None is interpreted until a member accepts it. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export type PartsToInterpret = {
  readonly of: "parts";
  readonly for: Purpose;
  readonly parts: readonly { readonly part: JsonValue; readonly quote: string }[];
};

/** What is proposed of a document beyond what its readers found: the document; the program that read it, by its
 *  function and version, `null` for a member's own proposal; and what it proposes. Passages worth citing are proposed
 *  to `slice/content`, and connections to the packages that hold those. */
// canon:0z3x76 — What the assistant may propose in extraction
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export type ReadingProposal = {
  readonly document: string;
  readonly machine: { readonly function: string; readonly version: string } | null;
  readonly proposes: ReadingContent | PartsToInterpret;
};

/** What the work asks: the document; the part to read, `null` for all of it; what is sought; and what it is for, which
 *  parts to interpret need and the others may leave `null`. */
export type ReadingWork = {
  readonly document: string;
  readonly part: JsonValue;
  readonly seeks: ReadingProposal["proposes"]["of"];
  readonly for: Purpose | null;
};

/** The kind of work whose results `proposeReading` receives; accepting one vouches for no statement. */
export const READING_WORK: WorkKind<ReadingWork, ReadingProposal> = READING_WORKImpl;

/** Takes what is sought of a document, and asks for that work, answering the request's id, by which what it brings is
 *  found (`openReadingProposals`). It concerns the project `for` names; else one of the caller's to which its question
 *  and the document are both limited; else its question, unless the document is limited; else the document. It goes to
 *  the members' route (`kernel/work`): it stands with whoever asked until another takes it, who does it or hands it to
 *  the assistant by a run; nothing here starts one. If the program ends first, that route may hold it yet, and its
 *  answer is told as one (`ReadingProposed`). Admitted to a session of a member who holds contribute. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:0z3x76 — What the assistant may propose in extraction
export const askForReading: Op<
  ReadingWork,
  { readonly request: WorkRequestId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | PurposeUnknown
  | RouteAbsent
  | ForeignCode,
  "authored"
> = askForReadingImpl;

/** The most things one proposal, or one reading a member states, names. */
export const NAMES_MAX: 200 = NAMES_MAXImpl;

/** The most data one proposal, or one reading a member states, tells of. */
export const DATA_MAX: 50 = DATA_MAXImpl;

/** The most cells one proposed table has. */
export const TABLE_CELLS_MAX: 2_000 = TABLE_CELLS_MAXImpl;

/** The longest cleaned text one proposal carries, in characters. */
export const CLEANED_MAX: 20_000 = CLEANED_MAXImpl;

/** The most parts one proposal names for interpreting. */
export const PARTS_MAX: 50 = PARTS_MAXImpl;

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): a cleaned text, a name's kind,
 *  label and facts, and what data measures and of whom are the proposal itself; all else is held to the document. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const READING_FREE_WORDS: FreeWords = READING_FREE_WORDSImpl;

/** Why names proposed or stated are refused. */
export type NamesRefused =
  /** It names nothing, or more than `NAMES_MAX`; or one thing in it has neither a key nor a label, or a text that is
   *  blank or longer than 2,000 characters. */
  | "names_malformed"
  /** It offers a grade, which is computed and never taken. */
  // canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
  | "grade_offered"
  /** The words given are not the document's own at the place named, letter for letter. */
  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  | "quote_not_there"
  /** A key is not in the words given, so it is no identifier the document states. */
  // canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
  | "key_not_in_quote"
  /** A key, a label, a fact, a table's cell or a cleaned text holds what `Named` leaves out: what `found/jurisdictions`'
   *  `contactFinder` reads as a telephone number, whatever the thing and whoever's it is, by the words quoted, by the
   *  names `Named` goes by, by a fact's name or the thing's kind, and in a table proposed by its headings and, but for a
   *  sum, the words before it in its row; or as a street address, in a
   *  thing of the kind `person`, and anywhere in what is said of a document in whose kind `Named` keeps no street.
   *  Neither is taken into the record; the document keeps it, and the rest is taken where those words are left out, of
   *  a cell or a cleaned text too. The quote is the document's and is not judged; no other package is given it as a
   *  name is resolved, which goes by the key, the label and the place. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  | "phone_in_text"
  | "street_address_in_text";

/** Why what is said of a document's data is refused, but for what its words are refused for as a name's are
 *  (`NamesRefused`). Each refusal tells which of the data (`position`), which thing said of it (`said`: its `part`, or
 *  what it `measures`, its `period` or its `standing`) and which `field` of that. */
export type DataRefused =
  /** It tells of none, or of more than `DATA_MAX`; or one says nothing of its data, names no subject or more than 20, has
   *  a text that is blank or longer than 2,000 characters, or a period that is none of its unit: a week has seven days,
   *  and a fiscal year twelve months, whatever day they begin on, so a shorter or longer one is `named`. */
  | "data_malformed"
  /** It names an entity by an id that the registry doesn't have. */
  | EntityUnknown;

/** Why what a proposal holds is refused: as names are, a table's cells and the words of a part or of data being held to
 *  the document's as a name's are; as data is; or for one of these. */
export type ContentRefused =
  | NamesRefused
  | DataRefused
  /** Its place is no rectangle of a page; or it has no cell or more than `TABLE_CELLS_MAX`, or two of its cells
   *  overlap or one stands outside the table; of a cell, the refusal tells which, as the facts `row` and `column`
   *  (`RefusalFact` of `kernel/ops`). */
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  | "table_malformed"
  /** The program that proposes a table has no live calibration of its version, so it may claim no structure. */
  // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
  | "table_engine_unmeasured"
  /** The cleaned text is blank or longer than `CLEANED_MAX`. */
  | "cleaned_malformed"
  /** It names no part to interpret, or more than `PARTS_MAX`, or says neither question nor project. */
  | "parts_malformed";

/** The assistant's call names no program that read the document, or a member's names one. */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export type ProgramMisstated = "program_misstated";

/** What a name in a reading earns: `B` where the document's words hold an identifier, `C` for a name; never `A`, and
 *  never what anybody offered. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
export type NameGrade = "B" | "C";

/** Receives what a machine or a member proposes of a document, and holds it apart from every reading, under its own
 *  new id: until a member takes it up nothing counts it, searches it or resolves what it names. It is labeled a
 *  machine's where the call is the assistant's, whatever it says of itself, and never otherwise. Its chain is the
 *  document's with the machine's step after it, whose cap is never above the document's. It answers what each name
 *  earns, none for the other contents. Of words kept inside the team it takes from a caller that is no member only what
 *  a member's request asked for (`ReadingWork`): that sort of thing, all of it within the part named, until somebody took
 *  up an answer to it; and else refuses as `not_a_session`, since whether some words stand there
 *  would tell what does (rule: what is kept inside the team). Admitted to a member's session and to the assistant. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:0z3x76 — What the assistant may propose in extraction
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeReading: Op<
  Proposed<ReadingProposal>,
  ProposalHeld & { readonly grades: readonly NameGrade[] },
  | ArgumentsMalformed
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | ContentRefused
  | ProgramMisstated
  | PurposeUnknown
  | NotASession,
  "propose"
> = proposeReadingImpl;

/** A proposed reading: as the work kernel shapes one, with what each name earns, and the cap its chain
 *  computes, `null` for parts to interpret. Who proposed it is given for a member's; of a machine's it is given to the
 *  very run that proposed it, by which that knows its own again after a stop, and is `null` to anybody else: that a
 *  machine did is always said. The request it answers is given to who made that request (`askForReading`)
 *  and to a call that asks by it, as whoever took the work has it from the feed; it is `null` to any other. */
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type ReadingProposed = Omit<OpenProposal<ReadingProposal>, "by"> & {
  readonly by: Actor | null;
  readonly grades: readonly NameGrade[];
  readonly cap: AsData<Cap> | null;
};

/** Takes a request and a document, each `null` for any, a position and a limit, and answers the proposals not yet
 *  decided, or with `aside` those set aside, whose document the call may see and use, newest first; by `about`, those
 *  of parts for a question or project named alone. Parts proposed for one are left out, unsaid, for a call that does
 *  not see all they are for, and a machine's own words for one that may not see all that its run had read. What the
 *  call's own run proposed is given to it, wherever it stands (rule: what is kept
 *  inside the team). Admitted to a member's session and to the assistant. */
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const openReadingProposals: Op<
  ProposalsAsked & { readonly document: string | null },
  AcquisitionPage<ReadingProposed> & { readonly membersOnly?: true },
  ArgumentsMalformed | DocumentUnknown | PositionMalformed | NotASession,
  "look"
> = openReadingProposalsImpl;

/** A position in what the next tells. */
export type ReadingWordsUnderHold = Branded<number, "ReadingWordsUnderHold">;
/** A machine's proposals whose words went under a hold (`despiteHold` of `kernel/passages`), once something its run had
 *  read was expunged. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const readingWordsExpungedUnderHold: (
  interpreting: Interpreting,
  after: ReadingWordsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<ReadingWordsUnderHold>> = readingWordsExpungedUnderHoldImpl;

/** How a member took a proposal up. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type ReadingUptake = Uptake<ReadingProposal>["uptake"];

/** A stated reading's id, opaque. */
export type StatedReadingId = Branded<string, "StatedReadingId">;

/** What stands behind something a member put their name to: the document's words, with the grade a name earns or the
 *  cap its chain computes, where a machine proposed it and it was taken as proposed; or else the member's own word. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export type Stands<Earned> = ({ readonly on: "text" } & Earned) | { readonly on: "member" };

/** A reading a member put their name to: the document; who and when; what it says of the document, each with what
 *  stands behind it and whether the document's current reading still has the words it was held to at that place
 *  (`still`, `null` where nothing is read there now); how a proposal was taken up, with the program that proposed it,
 *  `null` for one the member stated by themselves; and what they gave to justify it. It is held beside the document's
 *  own reading, never in it, and is labeled wherever it is shown; a search of what documents name finds its names until
 *  it is withdrawn (`documentsNaming`). A document read again changes nothing in it and
 *  moves no place: `still` then says which words are no longer there. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export type StatedReading = {
  readonly stated: StatedReadingId;
  readonly document: InformationId;
  readonly by: Actor;
  readonly at: Instant;
  readonly holds:
    | {
        readonly of: "names";
        readonly names: readonly (NameStated & {
          readonly stands: Stands<{ readonly grade: NameGrade }>;
          readonly still: boolean | null;
        })[];
      }
    | {
        readonly of: "data";
        readonly data: readonly (DataStated & {
          readonly stands: Stands<{ readonly cap: AsData<Cap> }>;
          readonly still: boolean | null;
        })[];
      }
    | (Exclude<ReadingContent, { readonly of: "names" | "data" }> & {
        readonly stands: Stands<{ readonly cap: AsData<Cap> | null }>;
        readonly still: boolean | null;
      });
  readonly from: {
    readonly proposal: WorkProposalId;
    readonly uptake: ReadingUptake;
    readonly machine: ReadingProposal["machine"];
  } | null;
  readonly justification: string | null;
  readonly withdrawn: { readonly at: Instant; readonly reason: string } | null;
};

/** What accepting a proposal made: the member's stated reading; or, of parts to interpret, those parts, each asked for
 *  as the member's own act. */
export type ReadingTaken =
  | { readonly taken: "stated"; readonly reading: StatedReading }
  | { readonly taken: "parts"; readonly parts: readonly InterpretedPart[] };

/** No proposal of that id is held, it is taken up, or set aside where the act would set it aside, or it is of a
 *  document, or for a question or project, the call may not see; they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal, set aside or not, and does what it proposes, the uptake kept: names, data, a
 *  table or a cleaned text become the member's stated reading, names being then resolved as an interpreted part's are;
 *  and parts are interpreted as though the member had asked (`interpretPart`). It answers what it made. What a proposal
 *  is refused for is judged anew, the live calibration of the program that proposed a table included; one refused
 *  stands as it did. A document read again since keeps the proposal only where its words stand where they stood; while
 *  its text cannot be judged it is refused with why (`NoText` of `intake/text`). Admitted to a session of a member who
 *  holds contribute, at the reversible rung. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export const acceptReading: Op<
  Acceptance<ReadingProposal>,
  ReadingTaken,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProposalUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | ContentRefused
  | PurposeUnknown,
  "authored"
> = acceptReadingImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: nothing it
 *  proposes is done, it is no longer open, and it is kept apart with who set it aside, when and why, until a member
 *  takes it up. Refused, as its acceptance is, where it is not held, is already taken up or set aside, or is of what
 *  the caller may not see. A reason that begins with a web address is refused, since no cut of an address reaches it.
 *  Admitted to a session of a member who holds contribute, at the reasoned rung. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const declineReading: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | WordsMalformed,
  "authored"
> = declineReadingImpl;

/** Takes a document, what the member says it names, or says of the data it holds, and what justifies it, such as an interview with an authority, and
 *  holds it as their assertion, answering it: its standing is theirs, never this copy's. Its quotes are held to the
 *  document's words as a proposal's are. Admitted to a session of a member who holds contribute, at the reasoned rung,
 *  the justification being the reason; one that begins with a web address is refused, since no cut of an address reaches
 *  it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const stateReading: Op<
  { readonly document: string; readonly justification: string } & (
    | { readonly names: readonly NameStated[] }
    | { readonly data: readonly DataStated[] }
  ),
  StatedReading,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | NamesRefused
  | DataRefused
  | WordsMalformed,
  "authored"
> = stateReadingImpl;

/** The caller has no stated reading of that id. */
export type StatedUnknown = "stated_unknown";

/** A stated reading as it was withdrawn. What it holds, quoted from the document, is `null` while the document is out
 *  of use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type StatedWithdrawn = Omit<StatedReading, "holds"> & { readonly holds: StatedReading["holds"] | null };

/** Takes a stated reading of the caller's and a reason, and withdraws it, whether or not its document is in use; it
 *  stays readable, marked. Names already resolved from it stay with `substrate/entities`, where each can be disputed.
 *  A reason that begins with a web address is refused, since no cut of an address reaches it. Admitted to a member's
 *  session, at the reasoned rung. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const withdrawStated: Op<
  { readonly stated: string; readonly reason: string },
  StatedWithdrawn,
  ArgumentsMalformed | NotASession | StatedUnknown | WordsMalformed,
  "authored"
> = withdrawStatedImpl;

/** Takes a document, a position (or `null`) and a limit, and answers the readings members stated of it, newest first,
 *  those withdrawn included. One is kept where any place it names is, and, of a document with a text kept so, where its
 *  words stand no more (rule: what is kept inside the team). Admitted to a member's session and to the assistant. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const statedReadings: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<StatedReading> & { readonly membersOnly?: true },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | PositionMalformed | NotASession,
  "look"
> = statedReadingsImpl;

// ---- which documents hold the same data ----
//
// This section goes by what members stated of a document's data, or took up from a proposal, and have not withdrawn, while
// the document has every word that it was held to. What is only proposed is no fact here.

/** Those handles are already registered. */
export type DimensionsRegistered = "dimensions_registered";
/** Takes the handle, and those of `substrate/entities` and `substrate/time`, and registers them, by which the subjects of
 *  data and the order of documents are told. Until they are, no name stands for an entity, an entity's id is taken as it
 *  is given, and no order of two documents is told. */
export const registerDimensions: (
  interpreting: Interpreting,
  dimensions: { readonly entities: Entities; readonly time: Time },
) => Outcome<true, DimensionsRegistered> = registerDimensionsImpl;

/** How settled a document says that its data is, in its own words, with the stated reading that has them; that it holds
 *  `several` that differ, one whose standing is told and another of which nothing is said being so; that whoever stated
 *  something of its data found nothing said of it; or that nothing stated of it stands. Of the same data, who found
 *  nothing gives way to who found the words: data that measures the same of the same days, or that is of the same part
 *  and told apart by nothing but what one of the two leaves out. The words, and where they stand, are `null` where they
 *  are kept from the call (rule: what is kept inside the team). */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export type StandingTold =
  | ({ readonly is: Exclude<FigureStanding, "undetermined">; readonly reading: StatedReadingId } & (
      | SaidAt
      | { readonly place: null; readonly quote: null; readonly membersOnly: true }
    ))
  | "several"
  | "not_stated"
  | "not_read";

/** Takes the handle, the call's context and a document, and returns how settled the document says that the data it holds
 *  is, all of it together. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const standingOfData: (
  interpreting: Interpreting,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<StandingTold, DocumentUnknown | DocumentNotInUse> = standingOfDataImpl;

/** Data as known before its document is held, as from a title. */
export type DataDescribed = {
  readonly measures: DataMeasured | null;
  readonly period: CivilPeriod | null;
  readonly standing: FigureStanding;
};

/** Another document that holds the same data, and how settled it says that is. `dated` is whether it is the later or the
 *  earlier by the two documents' own dates (`statedOrder` of `substrate/time`), which data only described has none of.
 *  `state` is `later` where it holds the data in a later or more final state, and `earlier` where the one asked of does.
 *  Data said to be `final` or `amended` is the more final beside data said to be `partial` or `preliminary`, whatever the
 *  dates say. Where both are of the first two, or both of the last two, the dates decide. It is `undetermined`, and
 *  nobody is to be held up by it, where either standing isn't told, or where the dates should decide and their order
 *  isn't told. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type DataState = {
  readonly document: InformationId;
  readonly state: "later" | "earlier" | "undetermined";
  readonly dated: "later" | "earlier" | "undetermined";
  readonly standing: StandingTold;
};

/** One thing measured of one period, and the other documents that hold it: those that hold it in a later state, then the
 *  others, each the last to enter the record first; at most 100, and whether there are more. So where any holds a later
 *  state, one that does is told. */
export type StatesOfData = {
  readonly measures: DataMeasured;
  readonly period: CivilPeriod;
  readonly states: readonly DataState[];
  readonly more: boolean;
};

/** Takes the handle, a context, and a document held, data described or a title, and returns, for each thing it
 *  measures, which other documents that the call may see hold the same data: the same thing measured (`DataMeasured`), of a period of
 *  the same days. Data whose measure or period isn't told is left out. It is worked out at each call and kept nowhere. More documents than one are asked of together, by `statesOfDocuments`.
 *  The context is that of the member who asked, or who stands behind a
 *  request, away or not; one that sees every project speaks for no member, so it is a defect and throws. A document that
 *  they may not see is dropped before its text is read, it is counted or its date is asked, and nothing says that there is
 *  one.
 *
 *  `titled` is the words of a title or a link, as their source has them. They stand for the held data that they name
 *  whole, each letter for letter but for case and space, as whole words, none of them told by a word of another: what it
 *  measures; every one of whom or where it is of, by a name that the registry has for that one alone; and the period, as
 *  the document that holds the data words it. How settled the new data is they say by one of a short list of words, as
 *  "unofficial" or "certified"; with none of these, or two that differ, it is `undetermined`. One that may tell a kind of
 *  what is counted, as in "provisional ballots", says it only before a word for the figures, as "results", before a mark
 *  or at the end. They name nothing where they say anything more, as "by mail", "never", "fiscal year" or
 *  another body's name; only "the", "of", "in", a "for" or "on" before the period, and a few words for a document, as
 *  "report", may stand beside. More than 88 words name nothing either. No AI is asked. Nothing returned says nothing. */
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:m3nb22 — A count is a disclosure
export const statesOfData: (
  interpreting: Interpreting,
  ctx: CallContext,
  asked: { readonly document: Id<string> } | { readonly described: DataDescribed } | { readonly titled: string },
) => Outcome<readonly StatesOfData[], DocumentUnknown | DocumentNotInUse> = statesOfDataImpl;

/** What is told of one document's data: how settled it says that is, as `standingOfData` answers of it, and the states of
 *  it, as `statesOfData` does. */
export type DataOfDocument = { readonly standing: StandingTold; readonly states: readonly StatesOfData[] };

/** Takes the handle, a context as `statesOfData` does, and at most 200 documents, more being a defect that throws, and
 *  returns of each, in the order given, what is told of it alone. Each document, asked about or holding the same data,
 *  is read once for all of them, so what it costs grows with how many there are and not with its square. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:m3nb22 — A count is a disclosure
// canon:56px7a — No test depends on load, and load on a copy never causes an error
export const statesOfDocuments: (
  interpreting: Interpreting,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly Outcome<DataOfDocument, DocumentUnknown | DocumentNotInUse>[] = statesOfDocumentsImpl;

/** Takes what `statesOfData` told, and returns the later states among it, each document once for each standing it says and
 *  the words that say so, `null` where they are kept from the call; or `null` where it told of nothing measured, which
 *  doesn't say that no later state is held. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:8ghvb1 — Undetermined is a first-class answer
export const laterAmong: (told: readonly StatesOfData[]) => LaterHeldTold | null = laterAmongImpl;

// ---- two captures of one address ----

/** What changed between two documents of one address, by layers, each settling the question where it can: the verdict;
 *  whether it is meaningful, `null` where nothing may be claimed; how significant; the changes, each of the one catalog
 *  with its details; what connects; what was confirmed unchanged, a change elsewhere notwithstanding; the kind of
 *  document; the pages whose text differs, `null` where the documents have none or that cannot be said, as where any of
 *  either's own text is missing; why; where the
 *  reasoning stopped, and its trail. Two readings made by different readers are said to be so (`readersDiffer`), since
 *  a difference may then be the readers'. A change that rests, or may rest, on words a machine read from a picture says
 *  so in its detail (`machineRead: true`), and so does what was confirmed. What `Named` leaves out is in none of this;
 *  a change in that alone is told without its words. `membersOnly` says that words of either text are kept from the call
 *  (`keptFrom` of `intake/text`), so that no detail, nothing that connects and none of a trail's details is given but what
 *  of them says that something was not read (`textMissing`, `picturesDiffer`, `wordsDiffer`); the comparison is the same. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:f39rqx — How change is assessed, layer by layer
// canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
// canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
export type ChangeShown = {
  readonly verdict: ChangeVerdict;
  readonly meaningful: boolean | null;
  readonly significance: Significance | null;
  readonly changes: readonly {
    readonly type: string;
    readonly significance: Significance;
    readonly detail: Readonly<Record<string, JsonValue>>;
  }[];
  readonly connections: readonly AsData<Connection>[];
  readonly confirmed: { readonly kind: Confirmation["kind"]; readonly detail: JsonValue } | null;
  readonly type: string | null;
  readonly pages: readonly number[] | null;
  readonly why: ChangeWhy;
  readonly typeWhy: AssessmentWhy | null;
  readonly stoppedAt: Layer;
  readonly trail: readonly {
    readonly layer: Layer;
    readonly note: TrailNote;
    readonly detail: Readonly<Record<string, JsonValue>>;
  }[];
  readonly readersDiffer: boolean;
  readonly membersOnly?: true;
};

/** The two documents are not of one address; or the address of one was cut back as a paid result's is, and names no one
 *  document. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressesDiffer = "addresses_differ";

/** Takes two documents of one address, the earlier first, and answers what changed between them, worked out now and
 *  kept nowhere. Where nothing is certain it reports the difference rather than say there is none. Both must be in use.
 *  The same bytes need no reading. One whose reading was refused whole, as a kind with no reader, and a public
 *  register's kept file are compared by their bytes alone, and the difference is told as one nobody could read; one
 *  being read again is compared by the reading held; and one never read to its end is refused until it is. Where either
 *  is a list read in part (`KindTold`'s `in_part`), the two are compared by their substance alone, so that no entry is told as gone that
 *  was only not read. Two texts that read alike are told as unchanged only where neither has text missing (`textLost`);
 *  else what is missing may differ, and the verdict is `undetermined`. The words an engine read in a picture beside the
 *  text are left out of both, so that a picture read in one of them alone is no change; where the words read in the
 *  pictures of both differ, the two are told neither as unchanged nor as routine, and where nothing else settles it the
 *  verdict is `undetermined`. Whoever watches the address records what was observed. Admitted to a member's session, to
 *  the assistant and to the scheduler. */
// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:5etp4n — The failure asymmetry governs every default: when uncertain, be noisy
// canon:yf46t8 — Two captures are compared by evidentiary digest only when both normalize under the same handler, key and version, with certainty
// canon:gan5m1 — An unrecognized document gets the conservative handler, which reports any difference
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
export const compareCaptures: Op<
  { readonly before: string; readonly after: string },
  ChangeShown,
  | ArgumentsMalformed
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | TextWaiting
  | ReadingUnderWay
  | AddressesDiffer
  | FilesUnavailable,
  "look"
> = compareCapturesImpl;

// ---- what a kind's reader finds, landed by `intake/acquisition` alone ----
//
// The first two are called before the transaction that lands a text; the others join it, wait for nothing, and by a throw
// undo it whole, the text of `intake/text` with it. So what a document names never lags behind its text: while pages of
// it are read again in place, whose words land before its kind's reader can run, nothing is told of it (`followWords`).

/** The hold by which what a kind's reader finds is landed. `startInterpretation` gives it once, and the composition root
 *  hands it to `intake/acquisition` alone. */
export type KindLanding = Branded<object, "KindLanding">;

/** Takes the hold, the call's context, a document, what is known of it by now (how its bytes were told, and what the
 *  ladder gives a recognizer to read, each `null` where it is not known yet) and what was judged of it before, `null` for
 *  none, and answers what the document is judged to be, whole, for its text to be landed with, or refused with. It asks
 *  the active profiles, the document's address and, of a web page, its file; what it cannot read of these leaves the axis
 *  that rests on it undetermined, and nothing fails for it. It keeps nothing. */
// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
export const judgeKind: (
  kinds: KindLanding,
  ctx: CallContext,
  document: Id<string>,
  known: { readonly detected: Detection | null; readonly classify: ReadingPiece["classify"] },
  before: DocumentProfile | null,
) => Promise<DocumentProfile> = judgeKindImpl;

/** What a kind's reader found in one text of one document, to be landed with that text and with no other: opaque, and
 *  held in memory alone. */
export type KindFound = Branded<object, "KindFound">;
/** Takes the hold, the call's context, a document and the text that will be the one read (`bodyText` of `intake/text`),
 *  and runs the reader of its kind over the document's own words, answering what it found, or that it has none, failed
 *  or lacks words, which are findings too. It takes 8,388,608 characters of a text at most, and what it was not given
 *  is told (`ofPart`). It keeps nothing. A program that ended in it is tried again by the caller, as any step is. */
// canon:teq1en — A content type is a recognizer plus three functions: read, assess change, name connections
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const readAsKind: (
  kinds: KindLanding,
  ctx: CallContext,
  document: Id<string>,
  text: BodyText,
) => Promise<KindFound> = readAsKindImpl;

/** Takes the hold, the open transaction in which `endBody` or `giveUpBody` of `intake/text` answered that a text is
 *  newly the one read (`took`), the call's context, the document, and what its kind's reader found, `null` where the
 *  program ended at every try (`reader_failed`, kept with the version that failed), and puts it in place of what an
 *  earlier text named, with the words names are found by; has each part interpreted wait again, that lies on `pages`,
 *  as that answer gives them, or `null` for all; and records the look. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
export const landKind: (
  kinds: KindLanding,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  found: KindFound | null,
  pages: readonly number[] | null,
) => void = landKindImpl;

/** Takes the hold, the open transaction in which words of a reading landed that hasn't ended, the document, and the pages
 *  they are on, `null` where the reading is the document's first, which changes the text told as it lands. Of a first,
 *  it has the cells looked at that wait for a text. Of pages read again in place, nothing is told from then on of what
 *  was found in the words before, and each part on those pages waits, until that reading ends (`landKind`). Told again
 *  it changes nothing more. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
export const followWords: (
  kinds: KindLanding,
  tx: Transaction,
  document: Id<string>,
  pages: readonly number[] | null,
) => void = followWordsImpl;

/** Takes the hold, the open transaction in which a picture's words landed, the document and the picture's place, and
 *  has its interpreted agendas' files looked at again, and each part at that place that had no text (`no_text`). */
export const followPicture: (kinds: KindLanding, tx: Transaction, document: Id<string>, picture: Extent) => void =
  followPictureImpl;

/** Takes the hold, the open transaction in which `voidText` of `intake/text` cleared a document's text, and the document,
 *  and removes what its kind's reader found and the words its names are found by. Its parts wait for a text; proposals,
 *  and what members stated, stay as they are. */
export const voidKind: (kinds: KindLanding, tx: Transaction, document: Id<string>) => void = voidKindImpl;

/** Takes the hold, the call's context and at most `ACQUISITION_PAGE_MAX` documents (`intake/text`), and returns of each
 *  whether its kind was judged, or read or given up in reading, by an earlier version of its readers, or of what `Named`
 *  leaves out, than this program has, or had none and would have one now; `false` for one of which no text is held.
 *  `texts`: what `textsHeld` gave this call of them, asked where left out. */
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
export const kindReadersNewer: (
  kinds: KindLanding,
  ctx: CallContext,
  documents: readonly Id<string>[],
  texts?: readonly (TextHeld | TextUntold | null)[],
) => readonly boolean[] = kindReadersNewerImpl;
