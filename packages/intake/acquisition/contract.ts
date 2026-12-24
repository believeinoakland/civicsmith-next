// The contract of `intake/acquisition`: what a captured document's bytes say, once the document is released for use.
// It drives `found/reading`'s ladder over this program's readers and the workers, keeps each reading with its text as
// units, its chain, what was read and what was not and why, and hands each batch of units to the text index in the
// batch's own transaction. It keeps what a document names as it appears; interprets a part only when a member opens,
// cites or asks for it; reads again, reads a picture that stands beside a document's text, or has a page transcribed,
// only at a member's request; holds readings a machine proposes and readings members state apart from its own, and
// finds the members' by what they name; compares two captures of one address; and keeps how faithful each engine was
// measured to be. It changes nothing of a capture, and nothing it says of one outranks its bytes. It lives in the
// corpus.
//
// Everything is kept for a document, never for bytes alone: two documents of the same bytes are read apart, and no
// answer about the one tells that the other is held. A document the call may not see answers exactly as one that is not
// held, in every item that takes a context, and is left out of every list and count. A document held out of use gives
// no text and nothing drawn from it, whatever was read before; each item asks `intake/file-safety` anew at each call.
//
// A call made for a member who is away reads here as that member would, and keeps nothing: every act is an op, which
// such a call does not reach, and the one function that keeps something for its caller, `interpretCited`, throws for
// it.

import type { OcrClient } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import type {
  CellKind,
  CellUndeterminedCode,
  DeclaredAgrees,
  DetectedBy,
  Dialect,
  DocumentProperties,
  DocumentTotals,
  FormatKey,
  ListNumber,
  TextEncodingRead,
  UnitKind,
  Unread,
  UnreadFormat,
} from "@civicsmith/found-formats";
import type { View } from "@civicsmith/found-jurisdictions";
import type { DocumentFacts, Extent, ExtentBounds, ExtentUnreadable } from "@civicsmith/found-passages";
import type {
  Completeness,
  Counters,
  OcrLine,
  PageProducer,
  PageRecord,
  PageUnread,
  ProvenanceCompared,
  StatedWhy,
  Tier,
} from "@civicsmith/found-reading";
import type {
  AssessmentWhy,
  ChangeVerdict,
  ChangeWhy,
  ClassifyWhy,
  Confidence,
  Confirmation,
  Connection,
  Layer,
  ProfileRecord,
  Signal,
  Significance,
  TrailNote,
  Watching,
} from "@civicsmith/found-recognisers";
import type { Cap, CapLetter, Chain, Step } from "@civicsmith/found-text-chain";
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
import type { AsData, FileSafety, HeldWhy, HoldRelease, NextTry } from "@civicsmith/intake-file-safety";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type {
  Branded,
  Id,
  IdKind,
  Instant,
  InstantMalformed,
  JsonValue,
  Outcome,
  Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  ItemOutcome,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FilesUnavailable,
  GroundIncomplete,
  HoldAnswer,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  RouteAbsent,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { CaptureSubject, Looks, SubjectAsked } from "@civicsmith/slice-looks";
import type { TextReader } from "@civicsmith/substrate-ties";
import { liveCalibration as liveCalibrationImpl } from "./src/calibrating/index.ts";
import {
  ACQUISITION_PACKAGE as ACQUISITION_PACKAGEImpl,
  acceptReading as acceptReadingImpl,
  askForReading as askForReadingImpl,
  besideText as besideTextImpl,
  CALIBRATION_ID as CALIBRATION_IDImpl,
  calibrations as calibrationsImpl,
  cellsIn as cellsInImpl,
  compareCaptures as compareCapturesImpl,
  contentOf as contentOfImpl,
  declineReading as declineReadingImpl,
  documentsNaming as documentsNamingImpl,
  interpretedParts as interpretedPartsImpl,
  interpretPart as interpretPartImpl,
  linesOf as linesOfImpl,
  measureEngine as measureEngineImpl,
  openPart as openPartImpl,
  openReadingProposals as openReadingProposalsImpl,
  PART_ASK_ID as PART_ASK_IDImpl,
  pagesOf as pagesOfImpl,
  picturesOf as picturesOfImpl,
  pictureTriesOf as pictureTriesOfImpl,
  proposedParts as proposedPartsImpl,
  proposeReading as proposeReadingImpl,
  READING_WORK as READING_WORKImpl,
  readAgain as readAgainImpl,
  readingsOf as readingsOfImpl,
  readText as readTextImpl,
  recordCalibration as recordCalibrationImpl,
  rereadCost as rereadCostImpl,
  restingOnWorse as restingOnWorseImpl,
  signalEngine as signalEngineImpl,
  statedReadings as statedReadingsImpl,
  stateReading as stateReadingImpl,
  textOf as textOfImpl,
  transcribePages as transcribePagesImpl,
  transcriptionCost as transcriptionCostImpl,
  unreadOf as unreadOfImpl,
  withdrawStated as withdrawStatedImpl,
} from "./src/declare.ts";
import { ACQUISITION_ITEMS as ACQUISITION_ITEMSImpl } from "./src/items.ts";
import { contentRead as contentReadImpl, kindsTold as kindsToldImpl } from "./src/kinds/index.ts";
import { interpretCited as interpretCitedImpl } from "./src/parts/index.ts";
import {
  citedFacts as citedFactsImpl,
  passageParts as passagePartsImpl,
  passageText as passageTextImpl,
  textReader as textReaderImpl,
  unitsNamed as unitsNamedImpl,
} from "./src/showing/index.ts";
import {
  ACQUISITION_READINGS as ACQUISITION_READINGSImpl,
  acquisitionRebuild as acquisitionRebuildImpl,
  captureAsked as captureAskedImpl,
  forgetText as forgetTextImpl,
  readingsAfter as readingsAfterImpl,
  textStatesOf as textStatesOfImpl,
  unitsHeld as unitsHeldImpl,
} from "./src/standing/index.ts";
import {
  registerPurposeWords as registerPurposeWordsImpl,
  registerReadingListener as registerReadingListenerImpl,
  registerRegisterFiles as registerRegisterFilesImpl,
  registerTextIndex as registerTextIndexImpl,
  registerTranscriber as registerTranscriberImpl,
  registerWorkOrder as registerWorkOrderImpl,
  startAcquisition as startAcquisitionImpl,
} from "./src/start.ts";
import {
  ACQUISITION_PAGE_MAX as ACQUISITION_PAGE_MAXImpl,
  ASSISTANT_READS as ASSISTANT_READSImpl,
  CLEANED_MAX as CLEANED_MAXImpl,
  NAMES_MAX as NAMES_MAXImpl,
  PARTS_MAX as PARTS_MAXImpl,
  PROBE_CADENCE_DAYS as PROBE_CADENCE_DAYSImpl,
  REREAD_DOCUMENTS_MAX as REREAD_DOCUMENTS_MAXImpl,
  STEP_TRIES as STEP_TRIESImpl,
  TABLE_CELLS_MAX as TABLE_CELLS_MAXImpl,
  WHAT_IS_READ as WHAT_IS_READImpl,
} from "./src/values.ts";

// ---- binding ----

/** What acquisition declares to the store and to ops: its name, the corpus, its tables, its two id kinds and its
 *  dependencies. Every row about a document names it, so a purge of the document takes them all; calibrations, their
 *  subjects and their signals name none and are exempt from purge. Readings, their text, what they name, what members
 *  stated and the calibrations are exported; what is waiting, the machine's proposals, and which parts were interpreted
 *  and for what, never are: the names, dates and memberships drawn from a part are kept by the packages that hold them,
 *  and its cells are read from the file each time. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:fycvfs — A project's interest in material is a property of the project
export const ACQUISITION_PACKAGE: PackageDeclaration<CorpusScope> = ACQUISITION_PACKAGEImpl;

/** What acquisition's exported rows say to whoever checks an export: that they name nothing a check follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACQUISITION_READINGS: OwnerReadings = ACQUISITION_READINGSImpl;

/** Takes the handle, and returns what acquisition does over its own tables once a team's copy is put back: it makes
 *  again the words that names are found by, and has every document whose first reading has not ended, begun or not,
 *  read from its start, at once or when it comes into use. Where a reading again was under way, the reading held
 *  stands. A member's request, a proposal, and which parts were interpreted never leave a copy, so none of those comes
 *  back. A stated reading does, and the names of one not withdrawn are given to `substrate/entities` once more when its
 *  document is in use, which adds nothing where they were resolved before. A part is interpreted anew once somebody
 *  opens it, which draws no dates, or cites it or asks for it. The text index makes itself again from `unitsHeld`. */
export const acquisitionRebuild: (acquiring: Acquiring) => OwnerRebuild = acquisitionRebuildImpl;

/** Acquisition's handle, given by the composition root to the packages that depend on it. */
export type Acquiring = Branded<object, "Acquiring">;

/** Answers the view of the team's active jurisdiction profiles at the moment asked, which with none chosen is that of
 *  every profile held, the test ones excepted. Never kept between calls. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
export type ViewReader = () => View;

/** What acquisition is given at startup: its store handle; the handles of capture, file safety and the log of looks;
 *  the clients of the PDF worker and the OCR worker, each `null` where the team's copy has none; this program's build,
 *  `null` where its deployment states none; its holds on ops, the record, the scheduler, the work kernel and the
 *  catalog of items; the readers of the active profiles, of the contribute capability and of a member's place in a
 *  project; the clock and the randomness. It reaches entities, ties and time through ops alone. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type AcquisitionStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly safety: FileSafety;
  readonly looks: Looks;
  readonly pdf: PdfWorker | null;
  readonly ocr: OcrClient | null;
  readonly build: string | null;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly view: ViewReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what acquisition is given; registers its consumers, the row kind of `PART_ASK_ID` and the producers of
 *  `ACQUISITION_ITEMS`; gives the log of looks its frontier's channels `held` at the content and meaning levels and
 *  `mention` at the meaning level, and its reader of what could be read better at the content level; gives capture
 *  `forgetText`, for what it must forget of a document that is removed (`registerDocumentForgetter`); provides every op
 *  below; and returns the handle, or refuses. Called once by the composition root, at startup, which then fills the
 *  slots below. While no text index or no reading listener is registered, no document is read, and each that waits says
 *  so (`Stalled`).
 *
 *  `text-reading` follows `useChangesAfter`. A document's own capture that came into use is read, once, and one that
 *  returned to use has its text searched again without being read again, but for one whose bytes had been altered; one
 *  that went out of use leaves the index in that run. It drives each reading a step at a time, keeping the ladder's state between steps, so one cut short goes
 *  on where it stood, or, where that state no longer reads, from its start. `text-asked` does what a member asked for:
 *  a reading again, a picture's reading, a page's transcription, a part's interpretation. It is a consumer of its own,
 *  so that what somebody waits for is not held up by a long backlog of first readings; and of what one member asked
 *  for, one picture or page is read at a time, so that a report full of pictures holds up no other request. That agendas
 *  are looked through again for a file that came in later is `text-reading`'s.
 *  `text-calibration` finds the engines whose probe is owed; it runs none and records none.
 *
 *  A worker is given a file only by `objectForUse`, asked again for every call. A PDF larger than is read inline
 *  (`boundOf("pdf", "bytes")` of `found/runtime-limits`) is never held whole: it is read, by this program as any other,
 *  from a copy without the data of its pictures and attached files, whose places and names are told all the same. One
 *  still larger than that without them, or whose opening ended the program at every try, is read a page at a time; its
 *  links are then not looked for (`besideText`), and its title may not be told. The pages of an encrypted one are the PDF
 *  worker's, at any size, where the file says how many it has. A step whose failure may pass is tried
 *  at most `STEP_TRIES` times within an hour, each wait longer than the last, and is then stated; a program the
 *  platform ended counts as a try. A model asked for a transcription is not asked again after such an end
 *  (`transcribePages`). A worker that does not answer is waited for once, not page by page. What a finished reading
 *  still owes is read only when a member asks.
 *
 *  A worker's answer that the file is not the bytes captured is judged by reading the file whole. Where they are the
 *  captured ones, the worker erred, and the step is tried again as any that may pass. Where they are not, the document is
 *  out of use here (`file_altered`), its bytes being read again each day and whenever file safety releases them, until
 *  they are the captured ones again. It is then read from its start, as it is after file safety found the same, and
 *  nothing read before is given, since nobody can tell which bytes that was read from; what a member had an engine or a
 *  model read of it is asked for again. A request to read it again that was open goes on as one for the whole of it, and
 *  whoever asked for pictures beside its text, or for a transcription, is told that it stopped short.
 *
 *  Each consumer takes a claim, which expires by itself, before it begins; lands each piece in a transaction of its
 *  own, a piece landed twice being one; and writes what completes a reading last. Where more is due than a batch, each
 *  takes what serves an objective's open gap first, then an aspiration in force, as `registerWorkOrder`'s reader says,
 *  then what has waited longest; what has waited longer than a day goes before all three. One with nothing to do wants
 *  no wake.
 *
 *  Every attempt at a document's text is given to the log of looks in the transaction that ends it, under an
 *  `extraction`, at the content level, and its indexing under a `derivation`, each saying how the capture stands after
 *  it; a run of a content type's reader, at the meaning level, under an `extraction`, with the condition `no_reader`
 *  where the kind of document has none; and each attempt to resolve a name, once `substrate/entities` answered it,
 *  under a `derivation`, one that matched nothing too. The codes these carry are `TextLookDetail` and `TextLookBound`.
 *  All of this is done in the consumers' calls and none of it in a member's, so all are the system's own looks. A look
 *  at a name tells whoever sees the document that the part naming it was interpreted, and when. It names no act,
 *  member, run or project, and is the same whether a member opened the part, cited it or asked. A text could be read
 *  better for the reasons of `TextRepair`; being on that list has nothing read. The digest of a document's text, or of
 *  the table a delimited file or a workbook holds, is stated on it (`stateContentHash`) as its reading ends. */
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:dr9exe — From capture to reading
// canon:hgsrwd — Long readings are carried by a durable workflow, and heavy kinds of file are read by established tools on a larger machine, built in stages
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
// canon:153d8a — The recalibration consumer never manufactures a measurement
// canon:arfq6z — What each level's looks record
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:tkrg69 — Calibration is the content axis's staleness rule
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startAcquisition: (
  start: AcquisitionStart,
) => Outcome<
  Acquiring,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startAcquisitionImpl;

/** Why a document's text could be read better than it was: it owes pages this copy can now read; it shows pictures
 *  beside its text that nobody read, and asking may read one of them (`PictureShown`'s `owed` and `askable`), so that
 *  a photograph an engine found no text in keeps no document here; it was read by an earlier version of its readers,
 *  or refused, or its rest left unread, for want of a reader this copy now has, the PDF worker for an encrypted file
 *  among them; or it rests on a calibration since found worse. The log's reader of repairs answers these at the content
 *  level. */
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export type TextRepair = "pages_now_readable" | "pictures_now_readable" | "readers_newer" | "calibration_worse";

/** The code of a look's detail: a document's text was tried, or its indexing; its kind's reader ran; or a name was
 *  looked up. The first three carry, as the value `stands`, a `TextLookStands`; the first the numbers of pages `read`
 *  and `unread` where the document has pages, and of `pictures` read where those were what was asked for. */
// canon:arfq6z — What each level's looks record
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type TextLookDetail = "text_tried" | "text_indexed" | "content_read" | "name_looked_up";
/** How the capture stands after the look: text over the whole, over part, or a document that holds no text, as
 *  `TextComplete` says of one read to its end; or no text possible. */
// canon:arfq6z — What each level's looks record
export type TextLookStands = "whole" | "part" | "holds_no_text" | "no_text_possible";
/** The code of the bound that stopped a look short: the document is over its kind's limit; a step was tried as often as
 *  `STEP_TRIES`, or was cut off and may not be tried again (`transcribePages`); or the kind's reader was given only so
 *  much of the text. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type TextLookBound = "document_over_limit" | "step_tries" | "text_given_in_part";

/** How often a step is tried whose failure may pass, before it is stated. */
export const STEP_TRIES: 3 = STEP_TRIESImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const ACQUISITION_PAGE_MAX: 200 = ACQUISITION_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows; `documentsNaming` alone may give one after which nothing does. It says nothing of what it
 *  passed over. */
// canon:m3nb22 — A count is a disclosure
export type AcquisitionPage<T> = { readonly items: readonly T[]; readonly next: string | null };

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
//
//   from          what happens                             to
//   (captured)    no verdict yet, or held                  held
//   held          released, no reading begun               waiting
//   held          released, a first reading was stopped    reading, going on from the last piece landed
//   held          released, read or refused before         as it stood before, a reading again going on
//   held          its bytes, altered (`file_altered`),     waiting, whatever it stood at before, and read from its
//                 are those captured again                 start: nothing read before is given
//   waiting       a step before the first piece fails      waiting, with `stalled`
//   waiting       refused before any piece lands           not_read
//   waiting       a run takes it up; first piece lands     reading, or read where it is the only piece
//   reading       a piece lands                            reading, further
//   reading       a step fails and is to be tried again    reading, with `stalled`
//   reading       its saved state no longer reads, as      reading, begun again: what landed stands until the first
//                 after a change of this program           new piece lands, and goes in that same step, but for
//                                                          what an engine read of its pages, which is kept however
//                                                          often this happens
//   reading       the last piece lands, or its reader      read; of one begun again whose reader fails, is no longer
//                 fails for good after a piece landed,     there, or can't read a page that the text before it had
//                 one of before its state was lost too     words of, the text that had come further
//   reading       its reader refuses the file whole        not_read, and pieces landed are removed
//   read          a member asks for it again               read, with `again` beside it
//   read          the saved state of a reading again no    read, `again` begun from its start, but for a model that was
//                 longer reads                             asked (`transcribePages`); the reading held stands
//   read          the reading again ends, or fails         read, `again` gone; one that failed changes nothing else
//   not_read      a member asks for it again               waiting, with `again` beside it
//   not_read      (then as `waiting`; refused once more)   not_read, `again` gone
//   any           a finding, a warning, a hold             held, a reading under way stopping where it stands
//
// "Refused before any piece lands" is a kind with no reader, an archive, a kind that cannot be told, encryption, a
// limit, damage, or a step that failed for good. A document cited and not captured is `no_capture`, and stays it.

/** How far a reading has come: of its pages, its bytes or the pictures asked for, how many are read, `null` in all
 *  until that is known; and about when it ends, `null` until enough has been read to measure by, and while it stands
 *  still (`stalled`). The instant is an estimate, always worded "about", never a promise: of a first or a whole reading it
 *  goes by how long what was read took, so where the pages left are scans it may move back. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export type Progress = {
  readonly of: "pages" | "bytes" | "pictures" | null;
  readonly read: number;
  readonly total: number | null;
  readonly about: Instant | null;
};

/** Why nothing of any document is read in this copy: no text index, or no reading listener, is registered. */
export type NothingReads = "text_index_absent" | "reading_listener_absent";

/** Why a document that waits, or a reading under way, stands still: the step that failed last, by its reader's, its
 *  worker's or its storage's code, and when it is tried next; or that this copy reads nothing, which no later try
 *  mends, so `next` is `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Stalled =
  { readonly code: ForeignCode; readonly next: Instant } | { readonly code: NothingReads; readonly next: null };

/** How much of a document read to its end was read, judged from what `unreadOf` lists and from nothing else. `whole`:
 *  all its text, nothing being listed that says text is missing (`textLost`). `partial`: pages or parts were skipped,
 *  are owed or were lost; a page was read only in part, too little of it legible or some of its characters not decoded;
 *  or it shows a picture whose words were not read, one beside a page's own text included. `none`: no text is missing
 *  and it holds none. The words are those of `found/reading`'s `Completeness`, whose `stated` is a state of its own
 *  here (`not_read`). */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
// canon:8ghvb1 — Undetermined is a first-class answer
export type TextComplete = Exclude<Completeness, "stated">;

/** Where a document's text stands. Exactly one holds.
 *
 *  `held`: it is out of use, awaiting its safety check or by it, or because this package read its file whole and found
 *  other bytes than those captured (`file_altered`), which `fileSafetyOf` may not say until its next scan: why, since
 *  when, and what could be done next. Some
 *  causes last for good; `limit` is the limit reached or the kind that could not be opened, `null` for neither. No
 *  other field of any answer then says anything of its text. `waiting`: it is released and nothing of it is read yet,
 *  since when, and what holds it up, `null` for nothing but its turn. `reading`: it is being read; what has landed is
 *  searched and can be read; it cannot be cited yet, nor is what its kind's reader finds told (`contentOf`). `read`: it
 *  was read to its end, how much of it as `TextComplete` says and `unreadOf` lists; and, of one read in part, whether
 *  pictures nobody read are among what is missing (`picturesUnread`, and `false` for every other) and whether they are
 *  all of it (`onlyPictures`), so that a report with photographs is not told as one that lost pages; and whether any of
 *  what is missing is over a limit of its reader's (`overLimit`, and `false` for every other), as a page whose content
 *  passes the most that is read of one is, so that it is told from what a later reading may read. A picture here is one
 *  beside text that was read, or one that such a page may show and nobody could tell (`picturesUndetermined`); a page
 *  with no text read of it, as every page of a scan nobody read, is a page lost or owed and never a picture, so where
 *  one is unread `onlyPictures` is `false`. `not_read`: its reading was refused whole, and why: a kind with no reader
 *  yet, an archive, whose files are documents of their own, a kind that cannot be told, encryption, a limit with its
 *  figure, damage, or a reader that failed. `no_capture`: a source cited and not captured. */
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
// canon:ve4433 — A container with no indexed unit says so on the capture
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type TextState =
  | {
      readonly text: "held";
      readonly why: HeldWhy;
      readonly since: Instant;
      readonly limit: string | null;
      readonly next: readonly NextTry[];
    }
  | { readonly text: "waiting"; readonly since: Instant; readonly stalled: Stalled | null }
  | {
      readonly text: "reading";
      readonly began: Instant;
      readonly progress: Progress;
      readonly stalled: Stalled | null;
    }
  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  | {
      readonly text: "read";
      readonly complete: TextComplete;
      readonly picturesUnread: boolean;
      readonly onlyPictures: boolean;
      // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
      readonly overLimit: boolean;
    }
  | { readonly text: "not_read"; readonly why: AsData<StatedWhy> }
  /** Its rows are held as a public register's, and are read there (`registerRegisterFiles`). */
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  | { readonly text: "register_rows" }
  | { readonly text: "no_capture" };

/** Who asked for a reading, when, and the reason they gave, which whoever sees the document may read. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export type ReadingAsked = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** A member's request to read a document again that is not finished: what of it, who asked, when and why, how far it
 *  has come and what holds it up. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export type Again = ReadingAsked & {
  readonly what: "whole" | "pages" | "pictures" | "transcription";
  readonly progress: Progress;
  readonly stalled: Stalled | null;
};

/** A reading's id, opaque. A reading of some pages made again is another reading. */
export type ReadingId = Branded<string, "ReadingId">;

/** What the record believes a document is, on each axis, each judgment with its recognizer, version, confidence and
 *  signals: a dated opinion, never authoritative over the bytes. `stack`: how a web page was built, `null` for what
 *  is no page. `format`: what the bytes are, how that was told and whether the declared type agrees, `unread` naming
 *  a type with no reader; all `null` where what they are could not be told. `kind`: what kind of document it is, the others it also is, how it is watched for change,
 *  and why where nothing recognized it, or no text could be judged. */
// canon:hgs6js — Profile
// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
// canon:1tgwkr — Derived values about a capture are dated opinions, never authoritative over the bytes
// canon:mt8rc1 — A classification is reversible: a judgment with a basis and a date, never a deletion
// canon:td0kr4 — Uncertainty is carried, not resolved
// canon:drc8qt — A document may be more than one kind at once, and a reader must be able to say so
// canon:edrfst — A content type declares its monitoring contract, and the stack does not decide it
// canon:cjsybp — The contracts are substance, membership and unmonitorable
export type DocumentProfile = {
  readonly at: Instant;
  readonly stack: AsData<ProfileRecord> | null;
  readonly format: {
    readonly format: FormatKey | null;
    readonly unread: UnreadFormat | null;
    readonly variant: string | null;
    readonly by: DetectedBy | null;
    readonly declared: DeclaredAgrees | null;
  };
  readonly kind: {
    readonly type: string | null;
    readonly version: number | string | null;
    readonly confidence: Confidence;
    readonly signals: readonly AsData<Signal>[];
    readonly also: readonly string[];
    readonly watching: Watching;
    readonly why: ClassifyWhy | "no_text" | "text_undetermined" | null;
  };
};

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
 *  its rows are held as a public register's (`registerRegisterFiles`); or it is a source cited and not captured. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type KindUntold = "held" | "waiting" | "register_rows" | "no_capture";

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents, and returns what each is, or why
 *  nothing is told of it, in the order asked, or `null` for one the call may not see or that is not held; more than
 *  that is a defect and throws. It answers the scheduler's own call as it does a member's, for the
 *  packages that watch addresses and for a search by kind or format. What it says of a document changes only as the
 *  document goes into use or out of it, as the first piece of its first reading lands, and as a reading of it ends
 *  (`readingsAfter`). */
// canon:edrfst — A content type declares its monitoring contract, and the stack does not decide it
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
export const kindsTold: (
  acquiring: Acquiring,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (KindTold | KindUntold | null)[] = kindsToldImpl;

/** A chain's steps as an op answers them: each with the fields it states and, where it covers some pages, which. */
// canon:e9kdw0 — A chain, never a token
export type ChainShown = readonly (AsData<Omit<Step, "extent">> & { readonly extent?: JsonValue })[];

/** Why a document has no chain: its reading was refused, so how its text was made was never recorded; or it was read
 *  and holds no text. */
// canon:33jd38 — A document that never reached a text surface carries no chain
export type NoChain = "never_read" | "no_text";

/** A document's reading as a whole: its id; when it ended and by which build of this program; what the document is; its
 *  title and pages where it has them; its chain, or why there is none; the cap the chain computes, `null` where the
 *  question does not apply; the highest tier that gave text, a floor that says nothing of any one page; whether a
 *  machine read or rewrote any of it, so that it is never shown as the publisher's; the counts of units given, skipped,
 *  owed and lost, and its words; `skipped` counts what the ladder was told was not read, text or not, so it may be
 *  above none where the text is `whole`: how whole it is, `TextComplete` alone says, and never these; how its text was
 *  decoded, with the parts whose own bytes say another encoding, and, for a delimited file, split; how it compares with
 *  the reading before it, `null` for a first; and who asked for it, when and why, `null` for one the system made. Its
 *  chain, cap and tier are those of the document's own text: what was read of a picture beside that text has a chain of
 *  its own (`PictureShown`), and `machineRead` counts it. */
// canon:wwq7da — Reading
// canon:7kjcr1 — Reading provenance
// canon:h12s7h — The cap is computed; a caller never declares it
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export type ReadingHeld = {
  readonly reading: ReadingId;
  readonly at: Instant;
  readonly build: string | null;
  readonly profile: DocumentProfile;
  readonly title: string | null;
  readonly pages: number | null;
  readonly chain: ChainShown | null;
  readonly noChain: NoChain | null;
  readonly cap: AsData<Cap> | null;
  readonly tier: Tier | null;
  readonly machineRead: boolean;
  readonly counts: AsData<Counters>;
  readonly words: { readonly read: number; readonly total: number | null };
  readonly encoding: AsData<TextEncodingRead> | null;
  readonly dialect: AsData<Dialect> | null;
  readonly totals: Pick<DocumentTotals, "paragraphs" | "rows" | "setAside"> | null;
  readonly compared: AsData<ProvenanceCompared> | null;
  readonly asked: ReadingAsked | null;
};

/** What is said of a document's text: the document; its capture and size, `null` where it was not captured; where its
 *  text stands; the releases of the holds that once stood on its file, each with its reasons, none for most, which
 *  whoever shows its text shows beside it; why its text could be read better than it was, none for most and for one
 *  that is out of use or not captured, which begins nothing; a request to read it again that is not finished, `null`
 *  for none; and its reading as far as it has come, `null` while it waits, is held or was not captured. While a
 *  document is read for the first time its counts, words and chain are of what has landed; one that was refused whole
 *  has what its bytes were told to be, and no chain. */
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
export type TextShown = {
  readonly document: InformationId;
  readonly capture: Sha256Hex | null;
  readonly bytes: number | null;
  readonly state: TextState;
  readonly releases: readonly AsData<HoldRelease>[];
  readonly better: readonly TextRepair[];
  readonly again: Again | null;
  readonly reading: ReadingHeld | null;
};

/** Takes a document, and answers where its text stands and its reading. Admitted to a member's session and to the
 *  assistant. */
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
export const textOf: Op<{ readonly document: string }, TextShown, ArgumentsMalformed | DocumentUnknown, "look"> =
  textOfImpl;

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents, and returns where each one's
 *  text stands, with the releases of its file's holds and why it could be read better, in the order asked, or `null`
 *  for one the call may not see or that is not held; more than that is a defect and throws. It is for a search, whose
 *  answer says of each document how far it was searched, and for whoever shows a passage. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export const textStatesOf: (
  acquiring: Acquiring,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (Pick<TextShown, "state" | "releases" | "better"> | null)[] = textStatesOfImpl;

// ---- what was not read ----

/** Why something of a document that was read is not in its text, or is there in part: a page, with the ladder's code,
 *  its worker's own code for a refusal, and whether a later reading may read it (`owed`): a page that the file's
 *  storage did not give is owed (`file-unavailable`), and so is one of whose words only some have landed
 *  (`reader-ended`, with no code of a refusal), also while the reading goes on, to the OCR worker or a model where
 *  either read it, and to a reading of the whole document where it is the file's own text; a page read in part, with
 *  how many of its pictures stand unread, whether its pictures could not be listed, so that nobody can tell whether it
 *  shows one (`picturesUndetermined`), and whether under four-fifths of its words were legible or some characters could
 *  not be decoded; a part, by its reader's code, a picture in a document without pages among them; or the rest of a
 *  document whose reader failed part way. Not every part listed means text missing: where `textLost` is `false` all its
 *  text was read, and what is told is something else: that a list's numbers, its properties, a symbol's sign or its
 *  slides' order could not be read; that a web page's menus stand among its text, or may, a tag being too long to tell;
 *  that links may be missing; or that words the file hides stand among those that show, or may; or that words struck
 *  out, which are in the text, may be deleted ones. The part's reader says which it is, and one `code` may come with
 *  either, so nobody judges it by the code. Every other item means text missing, or that some may be; `rest` is told
 *  too of what a damaged file lost, which may stand anywhere in the document, and never of what follows where the
 *  reading had come to every page, each of which then says itself why it is unread. `passageText` says of one place
 *  whether any is missing there. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
// canon:66ax1y — What an OpenDocument reader does not open, stated
// canon:8ghvb1 — Undetermined is a first-class answer
export type UnreadItem =
  | {
      readonly of: "page";
      readonly page: number;
      readonly why: PageUnread | "no-pdf-worker";
      readonly refusal: ForeignCode | null;
      readonly owed: boolean;
    }
  | {
      readonly of: "page_in_part";
      readonly page: number;
      readonly unreadPictures: number;
      readonly picturesUndetermined: boolean;
      readonly partlyLegible: boolean;
      readonly undecoded: boolean;
    }
  | {
      readonly of: "part";
      readonly code: Unread["code"];
      readonly part: string | null;
      readonly at: AsData<Extent> | null;
      readonly detail: Unread["detail"];
      readonly count: number | null;
      readonly textLost: boolean;
    }
  | { readonly of: "rest"; readonly code: "reader-ended" | ForeignCode };

/** The document has no text here: its reading was refused whole, or its rows are held as a public register's; `textOf`
 *  says which, and why. */
export type TextNotRead = "text_not_read";
/** Nothing of the document is read yet; it is asked for again once a reading has begun. `contentOf` answers it too
 *  until the first reading has ended, since the reader of a kind runs over the whole text. */
export type TextWaiting = "text_waiting";
/** Why a document in use has no text to answer from: refused whole, held as a public register's rows, still waiting, or
 *  a source never captured. */
export type NoText = TextNotRead | TextWaiting | NothingCaptured;

/** Takes a document, a position (or `null`) and a limit, and answers everything of it that was not read, and what else
 *  its reader states of it (`textLost`), in the document's order: every picture unread is here, with the page or the
 *  place that shows it, and `picturesOf` names each that can be asked for. An office file with several pictures doesn't
 *  say which of them stands where, so each place that shows one is listed until all of them are read. Of a document that
 *  is `whole`, or that holds no text, it lists only what is no text missing (`textLost`). Admitted to a member's session
 *  and to the assistant. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
export const unreadOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<UnreadItem>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = unreadOfImpl;

/** Why a picture beside a document's text is unread: nobody asked for it (`not-reached`); no OCR worker was installed;
 *  or it was asked for, and by the ladder's codes the worker failed, refused it, answered as another engine than the
 *  one the request began with, or found nothing legible, no text at all, or none above the floor. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
export type PictureUnread = Extract<
  PageUnread,
  | "not-reached"
  | "no-ocr-worker"
  | "worker-failed"
  | "refused"
  | "engine-differs"
  | "not-legible"
  | "nothing-read"
  | "below-floor"
>;

/** One picture that stands beside a document's text, whose words are not among it: its place, by which it is asked for
 *  (`RereadWhat`) and cited, being the page and rectangle it is painted at or the member of the container it is; where
 *  in the document it stands, `null` where the file ties it to no one place; and what is known of its words. `read`:
 *  they are a unit of the document's, `unit`, read by the engine named, with the chain of that unit alone, whose cap
 *  is undetermined, since an engine is measured on pages and nothing says how well it reads a picture among them;
 *  whether the file was held to its digest then; and who asked, when and why. `unread`: why, the worker's own code for
 *  a refusal, and whether asking again may read it (`owed`). One in which the engine found no text is unread for that
 *  reason, and so is a photograph that has none: that no engine found any is told, never that there is none. Words
 *  once read stand until an engine reads words there again: where it was asked for since and gave none, they are still
 *  `read`, and `triedSince` tells the last such try, `null` for none. `asked` is of the request that gave what is told
 *  beside it; every other is told by `pictureTriesOf`. `askable` says whether it can be asked for in this copy now,
 *  and why not. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:8ghvb1 — Undetermined is a first-class answer
export type PictureShown = {
  readonly picture: AsData<Extent>;
  readonly at: AsData<Extent> | null;
  readonly words:
    | {
        readonly are: "read";
        readonly unit: UnitNumber;
        readonly producer: AsData<PageProducer>;
        readonly chain: ChainShown;
        readonly cap: AsData<Cap>;
        readonly partlyLegible: boolean;
        readonly digestChecked: boolean;
        readonly asked: ReadingAsked;
        readonly triedSince: {
          readonly why: PictureUnread;
          readonly refusal: ForeignCode | null;
          readonly owed: boolean;
          readonly asked: ReadingAsked;
        } | null;
      }
    | {
        readonly are: "unread";
        readonly why: PictureUnread;
        readonly refusal: ForeignCode | null;
        readonly owed: boolean;
        readonly asked: ReadingAsked | null;
      };
  readonly askable: true | NoOcrWorker | PictureNotReadable;
};

/** Takes a document, a position (or `null`) and a limit, and answers the pictures that stand beside its text, read and
 *  unread, in the document's order. A picture that is a page's whole content is none of them, being a page (`pagesOf`);
 *  nor is one served beside a web page, which is a document of its own; and one whose bytes stand in a web page's own
 *  markup has no place it could be named by, so it is told by `unreadOf` alone. `undetermined` says that pages of the
 *  document may show pictures that could not be listed. Admitted to a member's session and to the assistant. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
export const picturesOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<PictureShown> & { readonly undetermined: boolean },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = picturesOfImpl;

/** One request for a picture beside a document's text that has ended: who asked, when and why; when it ended; the
 *  engine it was tried with, `null` where none was reached; and what it gave. `words`: their chain, the digest of
 *  their text, which is not kept once other words take its place, and whether they are the ones that stand now
 *  (`current`). `nothing`: why, and the worker's own code for a refusal; it took no words' place. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:7kjcr1 — Reading provenance
export type PictureTry = {
  readonly asked: ReadingAsked;
  readonly ended: Instant;
  readonly producer: AsData<PageProducer> | null;
  readonly gave:
    | { readonly gave: "words"; readonly chain: ChainShown; readonly digest: Sha256Hex; readonly current: boolean }
    | { readonly gave: "nothing"; readonly why: PictureUnread; readonly refusal: ForeignCode | null };
};

/** Takes a document, a picture beside its text by its place as `picturesOf` gives it, a position (or `null`) and a
 *  limit, and answers every request for that picture that has ended, newest first, those that gave nothing included.
 *  One the document's current reading no longer shows there is `picture_absent`. Admitted to a member's session and to
 *  the assistant. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:7kjcr1 — Reading provenance
export const pictureTriesOf: Op<
  {
    readonly document: string;
    readonly picture: JsonValue;
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<PictureTry>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PlaceMalformed | PictureAbsent | PositionMalformed,
  "look"
> = pictureTriesOfImpl;

/** One page's account, without its text: who produced it, its characters and glyphs, the digest of its text, what
 *  could not be decoded, and how legible it was; and, for a page an OCR engine read, whether the file it was cut from
 *  was held to its digest then, `null` for any other. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
// canon:w6j6ej — A reading names the version of the PDF worker that read it
export type PageShown = AsData<PageRecord> & { readonly digestChecked: boolean | null };

/** Takes a document, a position (or `null`) and a limit, and answers its pages' accounts, in order; none for a
 *  document without pages. Admitted to a member's session and to the assistant. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
// canon:7kjcr1 — Reading provenance
export const pagesOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<PageShown>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = pagesOfImpl;

/** One reading a document has had: its id, when it ended, its build, its chain, how whole it was (`stated`, refused
 *  whole), how it compares with the one before it, who asked for it and why, and the programs and engines it was made
 *  with; an attempt that ended in nothing is among them, with why and with those it was tried with, and took no
 *  reading's place. */
// canon:7kjcr1 — Reading provenance
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export type ReadingPast = Pick<ReadingHeld, "reading" | "at" | "build" | "chain" | "counts" | "compared" | "asked"> & {
  readonly complete: TextComplete | "stated";
  readonly producers: readonly AsData<PageProducer>[];
  readonly why: AsData<StatedWhy> | null;
  readonly current: boolean;
};

/** Takes a document, a position (or `null`) and a limit, and answers every distinct reading it has had, newest first.
 *  The text of a past reading is not kept: a digest of it, by page, says whether it was the same. A reading made
 *  before its provenance was recorded says that it is undetermined. Reading pictures beside the text makes no reading
 *  of the document, which stays the one it was; who asked for each is told there (`picturesOf`, `pictureTriesOf`).
 *  Admitted to a member's session and to the assistant. */
// canon:7kjcr1 — Reading provenance
// canon:bjba2f — The index holds the text of the capture's current chain only
export const readingsOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<ReadingPast>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | PositionMalformed,
  "look"
> = readingsOfImpl;

// ---- reading the text ----

/** A unit's number in its document's current reading. It names no order across documents. */
export type UnitNumber = Branded<number, "UnitNumber">;

/** What a unit of text is: as the readers of files tell units apart; or `picture-words`, the words an engine read in a
 *  picture that stands beside the document's text. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type ReadKind = UnitKind | "picture-words";

/** One unit of a document's text as it is read: its number; what it is and whether its text is the document's own or
 *  what the file carries beside it, a picture's words being the document's; its place, which a citation names; its
 *  text, never cut; what stands before a seam and is not in it; the numbers its lists show its paragraphs with, which
 *  are not in it either, absent where it has none; whether the file hides it, by a hidden slide, one the deck's order
 *  leaves out, a hidden shape or sheet, or words formatted as hidden (a sheet's hidden rows and columns, which stand
 *  among others that show, are told by `BesideItem`), where `false` says only that the file was not seen to hide it,
 *  never that all its words show: `unreadOf` tells of hidden words among others, of a document of which it can't be
 *  told whether any are hidden, of struck out words that may be deleted, and of a deck whose order was not read, and of
 *  a web page nobody looks; a heading's level; the table cell it stands in; where in the body a unit outside it
 *  hangs; the row numbers of a sheet's lines; who produced it, this program where it read text as text; and whether a
 *  machine read it from a picture, as it did too where the file says that an OCR program made its text layer.
 *
 *  A picture beside a page's text is a unit of its own and never part of the page's: its place is the picture's, cited
 *  as text, and stands after the page or the paragraph that shows it (`anchor`). It is hidden where the file hides that
 *  place. Where `anchor` is `null`, as of an office file with several pictures, it is so only where each place that shows
 *  one is hidden, and `false` leaves untold whether it is; `besideText` tells what the file hides. */
// canon:3qg8af — Indexed unit
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:rz3asb — A unit with no visible character is not a unit
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type UnitShown = {
  readonly unit: UnitNumber;
  readonly kind: ReadKind;
  readonly says: "document" | "envelope";
  readonly place: AsData<Extent>;
  readonly text: string;
  readonly lead: string;
  readonly numbers?: readonly ListNumber[];
  readonly hidden: boolean;
  readonly level: number | null;
  readonly cell: AsData<Extent> | null;
  readonly anchor: AsData<Extent> | null;
  readonly lineRows: readonly number[] | null;
  readonly producers: readonly AsData<PageProducer>[];
  readonly machineRead: boolean;
};

/** The most of a document one answer to the assistant holds, whatever it asks: of `readText`, the units of `pages`
 *  pages of a document with pages, and `units` of any other; of `cellsIn`, `cells`; of every other read here that is of
 *  one document and paged, `items`; and of any of them no more than `characters` of what the document says, one item at
 *  least, which of `cellsIn` is a row. An answer that ends early says where to read on, but for the facts of a document whole (`contentOf`). */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const ASSISTANT_READS: {
  readonly pages: 5;
  readonly units: 200;
  readonly cells: 2_000;
  readonly items: 50;
  readonly characters: 30_000;
} = ASSISTANT_READSImpl;

/** The place given is none that `found/passages` can read. */
export type PlaceMalformed = "place_malformed";
/** The place lies outside the document, or is of a kind this document does not have; the refusal says what it lies
 *  outside of, with the figure where there is one. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceOutside = "place_outside";
/** Why a place in a document is refused. */
export type PlaceRefused = PlaceMalformed | PlaceOutside;
/** What the detail of a `PlaceRefused` carries where a function here refuses. An op gives the bound of a
 *  `place_outside` as `kernel/ops` carries one, as `outside`, and with `place_malformed` nothing. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceFinding = {
  readonly bounds: AsData<ExtentUnreadable | Exclude<ExtentBounds, { readonly ok: true }>>;
};

/** Takes a document, where to begin (the start, after a position, or at a place in it) and a limit, and answers its
 *  units in the document's order, with whether more of it is still to be read and the releases of its file's holds. An
 *  answer ends early rather than carry more text than one answer holds, and holds one unit at least. Admitted to a
 *  member's session and to the assistant. */
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:w68hrt — Document text is visible to members only, and the public checking surface never reads it
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export const readText: Op<
  {
    readonly document: string;
    readonly from: null | { readonly after: string } | { readonly place: JsonValue };
    readonly limit: number;
  },
  AcquisitionPage<UnitShown> & {
    readonly stillReading: boolean;
    readonly releases: readonly AsData<HoldRelease>[];
  },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PlaceRefused | PositionMalformed,
  "look"
> = readTextImpl;

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` units, each named by its document and
 *  number, and returns each in the order asked, or `null` for one whose document the call may not see, is out of use,
 *  or has been read again since; more than that is a defect and throws. It is for a search, which holds addresses and
 *  no text. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export const unitsNamed: (
  acquiring: Acquiring,
  ctx: CallContext,
  units: readonly { readonly document: Id<string>; readonly unit: UnitNumber }[],
) => readonly (UnitShown | null)[] = unitsNamedImpl;

/** Takes a document, a page or a picture beside its text, by its place, and a position (or `null`) with a limit, and
 *  answers the lines an OCR engine read there, each with the engine's confidence or "none" and the rectangle it came
 *  from, of the page's image or of the picture's own; none where no engine read. The lines of a page are never those of
 *  a picture beside its text. Admitted to a member's session and to the assistant. */
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
// canon:vvz646 — Text below the OCR floor is never indexed
export const linesOf: Op<
  {
    readonly document: string;
    readonly of: { readonly page: number } | { readonly picture: JsonValue };
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<AsData<OcrLine>>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PlaceRefused | PictureAbsent | PositionMalformed,
  "look"
> = linesOfImpl;

// ---- what a document holds beside its text ----

/** One thing a document holds beside its text. `table`: a word-processing table, with its grid. `image`: a picture of
 *  the file, by its hash and part, or painted on a page. `name`: a workbook's defined name or table, and its range.
 *  `link`: a link the document makes, never followed; a web page's are capture's (`linksOf`) and are never listed here; a file attached to a PDF
 *  is one, told by its name, and of a PDF larger than is read inline it isn't said whether that file's data can be
 *  read. `envelope`: a tracked change, a comment, a hidden slide, which one the deck's order leaves out is too, a hidden
 *  shape, or a slide's notes, with its author and date as the file states them; or a workbook's hidden sheet, rows or
 *  columns, whose cells are read as any others and said to be hidden. `active`: a part that could act if the file were
 *  opened, found and never run. */
// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:vkfdk1 — What the envelope adds
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export type BesideItem =
  | {
      readonly of: "table";
      readonly place: AsData<Extent>;
      readonly rows: number | null;
      readonly columns: number | null;
    }
  | { readonly of: "image"; readonly place: AsData<Extent>; readonly digest: Sha256Hex | null }
  | { readonly of: "name"; readonly name: string; readonly place: AsData<Extent> }
  | {
      readonly of: "link";
      readonly from: AsData<Extent> | null;
      readonly partition: "anchor" | "intra" | "deferred" | "refused" | "undetermined";
      readonly target: string | null;
      readonly to: AsData<Extent> | null;
      readonly why: string | null;
    }
  | {
      readonly of: "envelope";
      readonly item:
        | "tracked-change"
        | "comment"
        | "speaker-note"
        | "hidden-slide"
        | "hidden-shape"
        | "hidden-sheet"
        | "hidden-rows"
        | "hidden-columns";
      readonly change: "insertion" | "deletion" | null;
      readonly place: AsData<Extent> | null;
      readonly at: AsData<Extent> | null;
      readonly author: string | null;
      readonly date: string | null;
      readonly text: string | null;
    }
  | { readonly of: "active"; readonly kind: string; readonly part: string | null; readonly unread: boolean };

/** Takes a document, which kind of thing to list, a position (or `null`) and a limit, and answers what the file says of
 *  itself, `null` where it says nothing or that was not looked at; whether things of that kind were looked for in all
 *  of it, `false` meaning not looked and never none present, as always of a web page's links, of every kind where a
 *  page of the document was never opened, or was lost, and of those kinds that its reader says may be missing for what
 *  `unreadOf` lists of its parts, which is every kind for a part that nobody opened; and the things, in the document's
 *  order. Where `unreadOf` says that hidden or deleted words could not be told, none listed here does not say that
 *  there are none. Admitted to a member's session and to the assistant. */
// canon:8k2bkb — The forms content takes
// canon:66ax1y — What an OpenDocument reader does not open, stated
// canon:2j973e — A container's extents have three states, and are never zero
export const besideText: Op<
  {
    readonly document: string;
    readonly what: BesideItem["of"];
    readonly after: string | null;
    readonly limit: number;
  },
  AcquisitionPage<BesideItem> & {
    readonly properties: AsData<DocumentProperties> | null;
    readonly lookedFor: boolean;
  },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = besideTextImpl;

// ---- what a document says ----

/** One thing a document's reader found in it: its kind; the key its source gives it, which stays the same from one
 *  fetch to the next; the document's own words for it; its named facts; every place it was read at, none where the
 *  container gives none; and whether a machine read any of that text from a picture, so that it is never shown as the
 *  publisher's writing. It is carried as it appears, and says nothing of who or what it is, all but what
 *  `found/jurisdictions`' `contactFinder` reads in it as a telephone number or a street address, which goes by shape
 *  and cannot tell whose. Both are left out of every thing, whoever's they are and whatever the kind of document: in an
 *  agenda, minutes or a report too a street may be the place a matter is about or somebody's home, and nothing tells
 *  which. Its label and facts then lack those words, a key that holds one is `null` and never cut, and its fact
 *  `leftOut` says which of the two was left out. The document's text keeps them, where a search finds them, and a
 *  street is told only by the words of the active profiles' language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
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
 *  or any other, and the fact `notShown` names them: what they were read from is read by `readText`. A member is given
 *  all.
 *
 *  Until the document's first reading has ended it refuses `text_waiting`, since the reader runs over the whole text.
 *  The reader is given the document's own text, and never the words an engine read in a picture beside it: so reading
 *  such a picture changes nothing here, `ofPart` says nothing of one, and what its words name is found by a search and
 *  read at the picture's place. Admitted to a member's session and to the assistant. */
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
  },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | NoText | PositionMalformed,
  "look"
> = contentOfImpl;

/** Takes the handle, the call's context, a document, a position (or `null`) and a limit, and returns what `contentOf`
 *  answers, or refuses as it does: for a package that reads on a member's behalf where no op is reached, as while they
 *  are away. */
// canon:wwq7da — Reading
export const contentRead: (
  acquiring: Acquiring,
  ctx: CallContext,
  asked: { readonly document: Id<string>; readonly after: string | null; readonly limit: number },
) => Outcome<
  AcquisitionPage<Named> & {
    readonly type: string | null;
    readonly facts: Readonly<Record<string, JsonValue>>;
    readonly factsMachineRead: boolean;
    readonly why: ContentUnread | null;
    readonly ofPart: boolean;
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
 *  says that no other document names it: one not listed may be unread, or read in part, or name it by what `Named`
 *  leaves out, or only in the words of a picture beside its text, which a search finds and this does not (`contentOf`).
 *  An answer may hold few or none and still give a place to read on after, where the search stopped short among what
 *  the call may see; what it may not see never makes it stop short. Nothing more may follow. Admitted to a member's
 *  session and to the assistant. */
// canon:9h9mg8 — From readings to entities
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:m3nb22 — A count is a disclosure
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

/** The id of a member's request to interpret a part: prefix `PART`, opaque. It is registered with the record as a row
 *  kind, so that what is drawn for the request can name it, and resolves for a call that sees the document and all the
 *  request was for. A copy put back holds no request, so an id made before resolves for nobody there. */
// canon:dcw5xt — An id carries no count and is never issued again
export const PART_ASK_ID: IdKind<"PART"> = PART_ASK_IDImpl;

/** How one kind of interpretation of a part stands: it waits its turn; it is done, with how many cells, names, dates
 *  or files it found (of a web page's, only files linked from one of its items, and none of the site's own menus)
 *  and of how many names it resolved (`null` for the other kinds), which may be none; or it could not be done, with
 *  why: no text was read at that place (`no_text`), which is never told as none found; for names, dates and an
 *  agenda's files, the reader of the document's kind gave nothing to go by, with the code `contentOf` gives (`why`),
 *  or none looks for such a thing in documents of that kind (`no_reader`); some of an agenda's links were not read,
 *  or, of a web page's, one that may belong to an item cannot be placed at it (`links-unread`), those that can being
 *  given all the same; the reader of the document's kind was given only part of the text (`contentOf`'s `ofPart`), and not
 *  all of this part, whose text is over what it takes or is missing (`text_given_in_part`), what it found being given
 *  all the same; the document no longer has that place since it was read again (`place_gone`); the program ended at every try (`reader-ended`); or the code of the package that
 *  said so. One not done is tried again whenever somebody opens, cites or asks for the part again. While the
 *  document is out of use, or its text was not read, it waits, and until its first reading has ended all but its
 *  cells does. */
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
 *  opening, so where `dates` is among the kinds somebody cited the part or asked for it, and that much is told. This
 *  package answers no date: each is given to `substrate/time` with every request and finding it was drawn for, and who
 *  sees it is said there.
 *
 *  Names, dates and an agenda's files are each tied to a passage, and none can be cited before the document's first
 *  reading has ended (`citedFacts`); so until then these kinds wait, and `cells` alone does not. When a document is
 *  read again, each part interpreted is interpreted once more from the new reading, for the reasons it already has, on
 *  the pages that were read again; meanwhile it reads `waiting`. What was drawn from the earlier reading stays where it
 *  is held, at the passage it was drawn from, and is moved nowhere; each name, date and membership the new reading no
 *  longer gives is marked so by the package that holds it, which this one tells, but for one at a place whose text the
 *  document's reader was not given whole this time, which says nothing of whether it still stands there. */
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
 *  this copy (`acquisitionRebuild`): it waits while the document is held or not read, and goes on when that ends.
 *  Called again for the same finding and part it adds nothing, and has tried again what is `not_done`. A call made for
 *  a member who is away cites nothing, so one is a defect and throws. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:p832q6 — No transaction spans two scopes
export const interpretCited: (
  acquiring: Acquiring,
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

/** Answers the words a question or a project states itself in, for a call that may see it, or `null` where the call
 *  may not or they cannot be read. */
export type PurposeWordsReader = (ctx: CallContext, purpose: Purpose) => readonly string[] | null;
/** A reader of those words is already registered. */
export type PurposeWordsRegistered = "purpose_words_registered";
/** Takes the handle and the reader the package that keeps questions and projects offers, and registers it; there is
 *  one. Until it is, `proposedParts` refuses. */
export const registerPurposeWords: (
  acquiring: Acquiring,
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
/** The file could not be read for its cells. */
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
 *  asked for (`cells_unreadable`, and `over-limit` for the part), though its text is read whole. Admitted to a member's session and to
 *  the assistant. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export const cellsIn: Op<
  { readonly document: string; readonly part: JsonValue; readonly fromRow: number | null },
  { readonly cells: readonly CellShown[]; readonly nextRow: number | null },
  | ArgumentsMalformed
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | PartNotInterpreted
  | NotCells
  | CellsUnreadable
  | FilesUnavailable,
  "look"
> = cellsInImpl;

// ---- reading again ----

/** What of a document is read again. `unread`: the pages a later reading may read and none has; where one of them is
 *  not a picture to be read, the whole document is, as for `whole`. `pages`: these pages, each a picture, by the OCR
 *  worker, what an engine or a model read of them being replaced. `pictures`: these pictures that stand beside its
 *  text, each by its place as `picturesOf` gives it, or every one of them that none has read and asking may read
 *  (`unread`), by the OCR worker, one call each; what an engine read of one before is replaced once words are read
 *  there again, and stands otherwise. `whole`: all of it, by today's readers, keeping what an engine or a model read of
 *  its pictures; a page of whose words only some have landed (`reader-ended`) is asked of the OCR worker anew, and
 *  keeps them where that gives none. */
// canon:r1hpby — Pages the OCR worker did not reach are read on a later request, which asks only for those
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type RereadWhat =
  | { readonly again: "unread" }
  | { readonly again: "pages"; readonly pages: readonly number[] }
  | { readonly again: "pictures"; readonly pictures: readonly JsonValue[] | "unread" }
  | { readonly again: "whole" };

/** That a member was shown what a reading again, or a transcription, would take, as an opaque value to give back as
 *  they ask for it. It is of those documents, those pages and those readings alone. */
export type CostSeen = Branded<string, "CostSeen">;

/** One document of a request to read again, and what of it. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export type RereadAsked = { readonly document: string; readonly what: RereadWhat };
/** The most documents one request names. */
export const REREAD_DOCUMENTS_MAX: 200 = REREAD_DOCUMENTS_MAXImpl;
/** The request names no document, one twice, or more than `REREAD_DOCUMENTS_MAX`. */
export type DocumentsMalformed = "documents_malformed";

/** What a reading again would take, of one document or of all a request names: the pages it reads, and how many of them
 *  the OCR worker is asked for, one call each; the pictures beside text it is asked for, one call each; about how many
 *  seconds, `null` until this copy has measured one; and whether passages cited could then be marked as resting on an
 *  earlier reading (`stales`), which the first reading of a picture never does. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export type RereadCost = {
  readonly pages: number;
  readonly ocrPages: number;
  readonly pictures: number;
  readonly about: number | null;
  readonly stales: boolean;
};

/** The copy has no OCR worker, and pages were asked for that only it reads. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export type NoOcrWorker = "no_ocr_worker";
/** Nothing of the document is owed a later reading; or it is a public register's kept file, of which nothing is read
 *  again, whatever was asked for. */
export type NothingUnread = "nothing_unread";
/** A page asked for is one the document does not have. */
export type PageAbsent = "page_absent";
/** A page asked for is no picture: its text is its own, or is there and could not be decoded. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PageNotAPicture = "page_not_a_picture";
/** The pictures asked for are none, one of them twice, or more than `ACQUISITION_PAGE_MAX` by their places. */
export type PicturesMalformed = "pictures_malformed";
/** A place asked for as a picture names none that stands beside the document's text. */
export type PictureAbsent = "picture_absent";
/** The picture is a page's whole content, or stands beside no more than a page number: the page is asked for. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PictureIsPage = "picture_is_page";
/** No engine here can be given the picture: it is of an encrypted document, of a kind that is not decoded, or one of
 *  several at one place, which are not told apart. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PictureNotReadable = "picture_not_readable";
/** The document is being read, for the first time or again; it is asked for once that ends. */
export type ReadingUnderWay = "reading_under_way";
/** What was asked for, or a document in it, changed since the cost was shown, so the value given back is not of what
 *  would be done now. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export type CostChanged = "cost_changed";

/** Why a reading again cannot begin, whoever asks. */
export type RereadRefused =
  | NoOcrWorker
  | NothingUnread
  | PageAbsent
  | PageNotAPicture
  | PlaceMalformed
  | PicturesMalformed
  | PictureAbsent
  | PictureIsPage
  | PictureNotReadable
  | ReadingUnderWay;

/** Takes documents and what of each to read again, and answers what each would take, or why it would be refused, in the
 *  order asked; what all that would be read take together; and the value to give back. It begins nothing. Admitted to a
 *  member's session. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export const rereadCost: Op<
  { readonly documents: readonly RereadAsked[] },
  {
    readonly each: readonly ItemOutcome<
      RereadCost,
      DocumentUnknown | DocumentNotInUse | NothingCaptured | RereadRefused
    >[];
    readonly all: RereadCost;
    readonly seen: CostSeen;
  },
  ArgumentsMalformed | NotASession | DocumentsMalformed,
  "look"
> = rereadCostImpl;

/** Takes documents and what of each to read again, as `rereadCost` was given them, the value it answered and one
 *  reason, and asks for the readings, answering of each where its text then stands, or why it was refused, as the cost
 *  said. Where any would now be answered otherwise than the member was shown, `cost_changed` refuses all and none is
 *  begun. They go on in the background, each by itself, and no document tells that others were asked for with it; the
 *  reason is told on each, so it is written for the readers of all.
 *
 *  Pages read again take the place of those pages alone, each as it lands. A whole reading waits beside the one held,
 *  which is searched and read until the new one has landed to its end and then gives way to it in one step; one that is
 *  refused, or fails, changes nothing, and so does one that could not read a page the reading held has words of,
 *  because its file, a reader or a worker failed or is no longer there: so a document is never emptied by being read
 *  again. Of a page read again alone whose new words are more than one step lands, the old ones go with the first of
 *  the new, and until the last it is told as unread (`reader-ended`). The new reading has its own chain; content that
 *  rests on the old one is marked as doing so, moved nowhere, and still resolves. What parts were interpreted, and what
 *  members stated, follow as `InterpretedPart` and `StatedReading` say. Who asked, when, why and under which engine is
 *  kept, a failed attempt's too, and told to whoever sees the document (`readingsOf`).
 *
 *  A picture beside the document's text is read by itself: its words become a unit of their own, searched and cited as
 *  any, at the picture's place, with a chain of their own. Nothing else of the document changes: not its reading, its
 *  chain, what its kind's reader found (`contentOf`), the text of the page that shows it, or any passage cited from it.
 *  A picture read again, its chain being another, marks what was cited from that picture alone. One the engine could
 *  not read, or found no text in, changes nothing but what is said of it (`PictureShown`): words read of it before
 *  stand, with their chain. A picture whose words nobody read has no chain, and is refused as a text citation.
 *
 *  Admitted to a session of a member who holds contribute, at the reasoned rung. No machine asks for one, and nothing
 *  here reads a document again by itself, for a better reader or for anything else but a step that failed. */
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
// canon:tkrg69 — Calibration is the content axis's staleness rule
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export const readAgain: Op<
  {
    readonly documents: readonly RereadAsked[];
    readonly seen: string;
    readonly reason: string;
  },
  readonly ItemOutcome<
    Pick<TextShown, "state" | "again">,
    DocumentUnknown | DocumentNotInUse | NothingCaptured | RereadRefused
  >[],
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentsMalformed | CostChanged | WordsMalformed,
  "authored"
> = readAgainImpl;

// ---- a page transcribed by a model ----

/** What a transcription is asked for: the document, its pages, the project it is for, `null` for none, and the account
 *  that is to pay, as the assistant's packages name one. */
export type TranscriptionAsk = {
  readonly document: Id<string>;
  readonly pages: readonly number[];
  readonly project: Id<string> | null;
  readonly account: string;
};

/** One page's picture, as it is given to a transcriber: the page, and its pixels as a picture file. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export type PagePicture = {
  readonly page: number;
  readonly bytes: Uint8Array;
  readonly mediaType: "image/png" | "image/jpeg";
};

/** The transcriber `slice/assistant` offers. `quote` judges an ask in the member's own call, without a picture:
 *  whether a model may be asked, by this member, for this project, on this account, and what it would cost, as that
 *  package states it; or its code. `transcribe` is given the pictures and nothing else of the document, in the
 *  scheduler's call, judges the ask anew, and answers the model's name and version with each page's text as the model
 *  gave it, or its code and whether trying again may succeed. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export type Transcriber = {
  readonly quote: (ctx: CallContext, ask: TranscriptionAsk) => Promise<Outcome<JsonValue, ForeignCode>>;
  readonly transcribe: (
    ctx: CallContext,
    ask: TranscriptionAsk & { readonly member: Actor },
    pictures: readonly PagePicture[],
  ) => Promise<
    Outcome<
      {
        readonly model: string;
        readonly version: string;
        readonly pages: readonly { readonly page: number; readonly text: string }[];
      },
      ForeignCode,
      { readonly again: boolean }
    >
  >;
};

/** A transcriber is already registered. */
export type TranscriberRegistered = "transcriber_registered";
/** Takes the handle and the transcriber, and registers it; there is one. Until it is, every transcription is
 *  refused. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const registerTranscriber: (
  acquiring: Acquiring,
  transcriber: Transcriber,
) => Outcome<true, TranscriberRegistered> = registerTranscriberImpl;

/** No transcriber is registered: this copy has no assistant. */
export type NoTranscriber = "no_transcriber";
/** A page asked for has text already, its own or an engine's or a model's; the OCR worker reads first where there is
 *  one. One of whose words only some have landed (`reader-ended`) is not refused so. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
export type PageHasText = "page_has_text";
/** The project is not one the caller has joined: one that does not exist and one they may not see answer alike. */
export type ProjectNotJoined = "project_not_joined";

/** Takes a document, pages of it, a project (or `null`) and an account, and answers what having a model transcribe
 *  them would take, as the assistant's package states it, with the value to give back; or why it would be refused, by
 *  a code here or by that package's own. Nothing is sent. Admitted to a member's session. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
export const transcriptionCost: Op<
  {
    readonly document: string;
    readonly pages: readonly number[];
    readonly project: string | null;
    readonly account: string;
  },
  { readonly pages: number; readonly quote: JsonValue; readonly seen: CostSeen },
  | ArgumentsMalformed
  | NotASession
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | NoTranscriber
  | PageAbsent
  | PageNotAPicture
  | PageHasText
  | ProjectNotJoined
  | ReadingUnderWay
  | ForeignCode,
  "look"
> = transcriptionCostImpl;

/** Takes the same with the value that says its cost was shown, and has a model transcribe the pages, answering where
 *  the text then stands. The pictures of those pages leave the team for the account's provider, which cannot be taken
 *  back. The text is searched and cited as any page's, labeled as a model's, with a cap that is undetermined until that
 *  model's accuracy is measured. A page the model gave nothing for stays unread, and so does one that another model, or
 *  another version, answered for than the pages sent just before it, whose text is then not kept. A transcription cut
 *  off when its pictures may already have gone to the model, and before the answer was kept, or whose answer went with
 *  a saved state that no longer reads before all of it landed, is not asked again by itself, since it may have been
 *  paid for. The request then ends: pages whose text was kept stand, and each other stays unread for the reason it had
 *  (`unreadOf`), but one of whose words only some were kept, which is `reader-ended`. `again` is `null`, `readingsOf`
 *  tells the attempt with who asked and `reader-ended`, and the member who asked is told that it stopped short. Of a
 *  copy made before the request ended, the pages are told as they stand once it is put back: `readingsOf` tells the
 *  reading, with who asked, as one that ended with what it had given, where text of any page had landed, and no attempt
 *  where none had. A member may ask again, for a cost shown anew. No answer here names the project; the reason is told
 *  to whoever sees the document. Admitted to a session of a member who holds contribute, at the reasoned rung. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const transcribePages: Op<
  {
    readonly document: string;
    readonly pages: readonly number[];
    readonly project: string | null;
    readonly account: string;
    readonly seen: string;
    readonly reason: string;
  },
  TextShown,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | NoTranscriber
  | PageAbsent
  | PageNotAPicture
  | PageHasText
  | ProjectNotJoined
  | ReadingUnderWay
  | CostChanged
  | WordsMalformed
  | ForeignCode,
  "authored"
> = transcribePagesImpl;

// ---- readings a machine proposes, and readings members state ----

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

/** What a reading apart from the document's own says of it. `names`: what it names. `table`: how the text in a
 *  rectangle of a page stands as a table, each cell's words being the page's own. `cleaned`: the text of a place
 *  cleaned or normalized, which is a further derivation: it is never shown as the document's words, never quoted as
 *  them, and never a transcription. */
// canon:0z3x76 — What the assistant may propose in extraction
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export type ReadingContent =
  | { readonly of: "names"; readonly names: readonly NameStated[] }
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
 *  found (`openReadingProposals`). It goes to the members' list of work, where a member does it or hands it to the
 *  assistant by starting a run; nothing here starts one. Admitted to a session of a member who holds contribute. Rung:
 *  reversible. */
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
/** The most cells one proposed table has. */
export const TABLE_CELLS_MAX: 2_000 = TABLE_CELLS_MAXImpl;
/** The longest cleaned text one proposal carries, in characters. */
export const CLEANED_MAX: 20_000 = CLEANED_MAXImpl;
/** The most parts one proposal names for interpreting. */
export const PARTS_MAX: 50 = PARTS_MAXImpl;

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
  /** A thing of the kind `person` holds, in its key, its label or a fact, what `found/jurisdictions`' `contactFinder`
   *  reads as a telephone number or a street address, whoever's it is. Neither is taken into the record; the document
   *  keeps it. A thing of any other kind is not judged, since an office's number and address are nobody's own. The
   *  quote is the document's and is not judged. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  | "phone_in_text"
  | "street_address_in_text";

/** Why what a proposal holds is refused: as names are, a table's cells and a part's words being held to the document's
 *  as a name's are; or for one of these. */
export type ContentRefused =
  | NamesRefused
  /** Its place is no rectangle of a page; or it has no cell or more than `TABLE_CELLS_MAX`, or two of its cells
   *  overlap or one stands outside the table. */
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
 *  earns, none for the other contents. Admitted to a member's session and to the assistant. */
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
  | PurposeUnknown,
  "propose"
> = proposeReadingImpl;

/** A proposed reading not yet decided: as the work kernel shapes one, with what each name earns, and the cap its chain
 *  computes, `null` for parts to interpret. Who proposed it is given for a member's alone: that a machine did is always
 *  said, and which run never, whoever asks. The request it answers is given to who made that request. */
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type ReadingProposed = Omit<OpenProposal<ReadingProposal>, "by"> & {
  readonly by: Actor | null;
  readonly grades: readonly NameGrade[];
  readonly cap: AsData<Cap> | null;
};

/** Takes a request and a document, each `null` for any, a position and a limit, and answers the proposals not yet
 *  decided whose document the call may see and use, newest first. Parts proposed for a question or project are left
 *  out, unsaid, for a call that does not see all they are for. Admitted to a member's session and to the assistant. */
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const openReadingProposals: Op<
  OpenProposalsAsked & { readonly document: string | null },
  AcquisitionPage<ReadingProposed>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = openReadingProposalsImpl;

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
    | (Exclude<ReadingContent, { readonly of: "names" }> & {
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

/** No proposal of that id waits to be decided, or it is of a document, or for a question or project, the call may not
 *  see; they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and does what it proposes, the uptake kept: names, a table or a cleaned text
 *  become the member's stated reading, names being then resolved as an interpreted part's are; and parts are
 *  interpreted as though the member had asked (`interpretPart`). It answers what it made. A document read again since
 *  keeps the proposal only where its words stand where they stood; while its text cannot be judged it is refused with why
 *  (`NoText`), and the proposal waits. Admitted to a session of a member who holds
 *  contribute, at the reversible rung. */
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
 *  proposes is done, it is no longer among those open and is never taken up, and it is kept with who set it aside, when
 *  and why. Refused, as its acceptance is, where it is not held, is already taken up or set aside, or is of what the
 *  caller may not see. Admitted to a session of a member who holds contribute, at the reasoned rung. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const declineReading: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown,
  "authored"
> = declineReadingImpl;

/** Takes a document, what the member says it names and what justifies it, such as an interview with an authority, and
 *  holds it as their assertion, answering it: its standing is theirs, never this copy's. Its quotes are held to the
 *  document's words as a proposal's are. Admitted to a session of a member who holds contribute, at the reasoned rung,
 *  the justification being the reason. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const stateReading: Op<
  { readonly document: string; readonly names: readonly NameStated[]; readonly justification: string },
  StatedReading,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | PlaceRefused
  | NamesRefused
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
 *  Admitted to a member's session, at the reasoned rung. */
export const withdrawStated: Op<
  { readonly stated: string; readonly reason: string },
  StatedWithdrawn,
  ArgumentsMalformed | NotASession | StatedUnknown | WordsMalformed,
  "authored"
> = withdrawStatedImpl;

/** Takes a document, a position (or `null`) and a limit, and answers the readings members stated of it, newest first,
 *  those withdrawn included. Admitted to a member's session and to the assistant. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const statedReadings: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  AcquisitionPage<StatedReading>,
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | PositionMalformed,
  "look"
> = statedReadingsImpl;

// ---- two captures of one address ----

/** What changed between two documents of one address, by layers, each settling the question where it can: the verdict;
 *  whether it is meaningful, `null` where nothing may be claimed; how significant; the changes, each of the one catalog
 *  with its details; what connects; what was confirmed unchanged, a change elsewhere notwithstanding; the kind of
 *  document; the pages whose text differs, `null` where the documents have none or that cannot be said, as where any of
 *  either's own text is missing; why; where the
 *  reasoning stopped, and its trail. Two readings made by different readers are said to be so (`readersDiffer`), since
 *  a difference may then be the readers'. A change that rests, or may rest, on words a machine read from a picture says
 *  so in its detail (`machineRead: true`), and so does what was confirmed. What `Named` leaves out is in none of this;
 *  a change in that alone is told without its words. */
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
};

/** The two documents are not of one address; or the address of one was cut back as a paid result's is, and names no one
 *  document. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressesDiffer = "addresses_differ";

/** Takes two documents of one address, the earlier first, and answers what changed between them, worked out now and
 *  kept nowhere. Where nothing is certain it reports the difference rather than say there is none. Both must be in use.
 *  The same bytes need no reading. Of different bytes, one whose reading was refused whole, as a kind with no reader,
 *  is compared by its bytes alone, and the difference is told as one nobody could read; one being read again is
 *  compared by the reading held; and one never read to its end is refused until it is. Where either is a list read in
 *  part (`KindTold`'s `in_part`), the two are compared by their substance alone, so that no entry is told as gone that
 *  was only not read. Two texts that read alike are told as unchanged only where neither has text missing (`textLost`);
 *  else what is missing may differ, and the verdict is `undetermined`. The words an engine read in a picture beside the
 *  text are left out of both, so that a picture read in one of them alone is no change; where the words read in the
 *  pictures of both differ, the two are told neither as unchanged nor as routine, and where nothing else settles it the
 *  verdict is `undetermined`. A public register's kept file is compared by its bytes alone, as one refused whole is.
 *  Whoever watches the address records what was observed. Admitted to a member's session, to the assistant and to the
 *  scheduler. */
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

// ---- for what cites a document ----

/** What a citation's place is judged against, and its content's address is taken from: the document's capture; its
 *  current reading; the facts of its container; its chain, `null` for one with no text; and each picture beside its
 *  text whose words were read, by its place, with the chain of those words. A place that is such a picture cited as
 *  text is judged by that chain and by no other, and every other place by the document's, which no picture's reading
 *  moves, since no other place gives a picture's words (`passageText`). A picture cited as text that is not among
 *  `pictures` has no chain, and is refused. The rule that refuses an embedded image cited as text rests on no chain
 *  covering one; here a picture whose words were read has a chain of its own, and is not refused. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
// canon:2j973e — A container's extents have three states, and are never zero
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export type CitedFacts = {
  readonly capture: Sha256Hex;
  readonly reading: ReadingId;
  readonly facts: DocumentFacts;
  readonly chain: Chain | null;
  readonly pictures: readonly { readonly place: Extent; readonly chain: Chain }[];
};

/** Takes the handle and a document, and returns what a citation of it is judged against, or refuses. Until a
 *  document's first reading has ended it refuses `ReadingUnderWay`, since the chain, and with it the address of every
 *  passage, is not yet the document's; while one is read again the reading held answers. Internal: it applies no
 *  sight and does not ask whether the document is in use, for `slice/content`, which answers the record's passage
 *  reader after the record applied both. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export const citedFacts: (acquiring: Acquiring, document: Id<string>) => Outcome<CitedFacts, NoText | ReadingUnderWay> =
  citedFactsImpl;

/** The passage holds more text than one answer carries; the detail says how many characters. */
export type PassageOver = "passage_over";
/** The place is cited as bytes, such as a picture, and has no text of its own; or it is a picture cited as text whose
 *  words were not read. */
// canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
export type PlaceNotText = "place_not_text";

/** The text of a passage: its text, from the units it covers, in order; whether each is the document's own or the
 *  envelope's; how much of what stands at the place was read; the cap its chain computes there; and whether a machine
 *  read any of it.
 *
 *  `read` is judged as `TextComplete` is, for the place alone. `whole`: nothing that stands there is missing, so that where
 *  there are no `parts` the place holds no text. `in_part`: there is text, and more is missing there, or may be: some was
 *  over a limit, was not legible or not decoded; a picture shown there has words nobody read; or the document lost text
 *  that nobody can place. `not_read`: no text was read there, and some is missing or may be, as on a page nobody opened,
 *  so that nothing says whether it holds any. It says nothing against the words given, which are as they were read.
 *  While a document is read for the first time no place is `whole`. A picture that the file ties to no place is told of
 *  the document, and of a place without text, and of no other. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:8ghvb1 — Undetermined is a first-class answer
export type PassageText = {
  readonly reading: ReadingId;
  readonly parts: readonly Pick<UnitShown, "kind" | "says" | "place" | "text" | "machineRead">[];
  readonly read: "whole" | "in_part" | "not_read";
  readonly cap: Cap | null;
  readonly machineRead: boolean;
};

/** Takes the handle, the call's context, a document and a place in it, and returns the text there in the document's
 *  current reading, or refuses. A rectangle of a page gives the lines or words the reading places inside it, and where
 *  it places none, the whole page's text, which `parts` says by its place. The words an engine read in a picture
 *  beside the text are given at the picture's own place, cited as text, and at no other: not at a page or a rectangle
 *  of one, a slide, a paragraph or a cell that shows it, nor at the whole document. So reading a picture changes the
 *  words, the cap and `machineRead` of no place but its own; of a place that shows it, it may change `read` alone. Where
 *  no text stands there `parts` is empty, and `read` tells a place that holds none from one that was not read: whoever
 *  shows or keeps the passage says which. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
// canon:wmpx5f — A one-figure summary of a mixed document takes its weakest page, and is only a floor
export const passageText: (
  acquiring: Acquiring,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
) => Outcome<
  PassageText,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText | PassageOver,
  { readonly characters?: number } & Partial<PlaceFinding>
> = passageTextImpl;

/** One piece of the text at a place, as `PassageText` gives it, and whether the file hides it, as `UnitShown` says. */
export type PassagePart = PassageText["parts"][number] & { readonly hidden: boolean };
/** Takes what `passageText` takes, and returns the pieces of the text there, however long it is, read one after another
 *  as they are walked, with how much of what stands there was `read`, as `PassageText` says; or refuses. A picture whose
 *  words were not read has none, and is not refused, but `not_read`, as any other place where nothing was read is. They
 *  are walked at once, with no waiting between them, since a reading may be replaced meanwhile. It is for the package that
 *  keeps the words of a passage with it, and compares them with another document's. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export const passageParts: (
  acquiring: Acquiring,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
) => Outcome<
  Iterable<PassagePart> & Pick<PassageText, "read">,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText,
  Partial<PlaceFinding>
> = passagePartsImpl;

/** Takes the handle, and returns the reader `substrate/ties` is given (`registerTextReader`) of whether a document's
 *  text holds a value exactly as written, the words an engine read in a picture beside it included: `null` where what
 *  is read does not hold it and the text is not read to its end, or some of it is missing (`textLost`), a picture
 *  included. So reading a picture may settle what was `null`, and unsettles nothing by itself. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const textReader: (acquiring: Acquiring) => TextReader = textReaderImpl;

// ---- the slots that follow a reading ----

/** One unit as the text index is given it, with what a search may know it by that is not in its text: its `lead`, and
 *  the `numbers` its lists show its paragraphs with, each at its paragraph's place in the text; whether the file hides
 *  it, as `UnitShown` says; and whether a machine read it from a picture. */
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type UnitIndexed = {
  readonly unit: UnitNumber;
  readonly kind: ReadKind;
  readonly says: "document" | "envelope";
  readonly place: Extent;
  readonly text: string;
  readonly lead: string;
  readonly numbers?: readonly ListNumber[];
  readonly hidden: boolean;
  readonly machineRead: boolean;
};

/** The text index as `slice/find` offers it. Each function joins the transaction given and awaits nothing; a throw
 *  undoes the batch, which is tried again. `take` is given units of a reading as they land, at most
 *  `limit.reading.batch_units` at once, the words of a picture under the reading they stand beside. `drop` is given
 *  units that are gone. `current` says which one reading of a document a search answers from this commit on, or `null`
 *  for none, as while it is out of use: units of any other are answered by no search. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
// canon:sp4px8 — The text index is kept inside the protected store
export type TextIndex = {
  readonly take: (tx: Transaction, document: Id<string>, reading: ReadingId, units: readonly UnitIndexed[]) => void;
  readonly drop: (tx: Transaction, document: Id<string>, units: readonly UnitNumber[]) => void;
  readonly current: (tx: Transaction, document: Id<string>, reading: ReadingId | null) => void;
};
/** A text index is already registered. */
export type TextIndexRegistered = "text_index_registered";
/** Takes the handle and the text index, and registers it; there is one. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
export const registerTextIndex: (acquiring: Acquiring, index: TextIndex) => Outcome<true, TextIndexRegistered> =
  registerTextIndexImpl;

/** The document's current reading is no longer the one the position given is in: its units are asked for from the
 *  start. */
export type ReadingReplaced = "reading_replaced";
/** A position among a document's units, opaque: its reading, and a place in the document's order. It names no unit, so
 *  it holds where the unit last given is gone, as when a picture was read again. */
export type UnitsPosition = Branded<string, "UnitsPosition">;
/** One batch of a document's units as its index holds them: the reading they are of; whether more of it is still to
 *  land, which `take` will bring; how many units are held of it now in all; the units, in the document's order; and the
 *  position to read on after, or `null` when no more follow in this order. */
export type UnitsHeld = {
  readonly reading: ReadingId;
  readonly landing: boolean;
  readonly held: number;
  readonly units: readonly UnitIndexed[];
  readonly next: UnitsPosition | null;
};

/** Takes the handle, a document, the position to read on after (`null` for the start) and a limit, held to
 *  `limit.reading.batch_units`, and returns the units of the document's current reading, or refuses. Each unit that is
 *  held from the first batch to the last is given once. One that lands or goes meanwhile, before the position or after
 *  it, reaches the index by `take` or `drop` as at any other time; one taken so may be given here too, with the same
 *  number, and is one unit. It is for the text
 *  index alone, which makes itself again from what is held here, as after a restore: `readingsAfter`, from its start,
 *  names the documents; and an index told by `current` of a reading of which it has fewer units than `held` says asks
 *  for them here. Internal: it takes no context and applies no sight, which the index does. A document out of use gives
 *  none here either: the index holds nothing of it until `current` names its reading again, and then asks. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:bjba2f — The index holds the text of the capture's current chain only
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export const unitsHeld: (
  acquiring: Acquiring,
  document: Id<string>,
  after: UnitsPosition | null,
  limit: number,
) => Outcome<UnitsHeld, DocumentUnknown | DocumentNotInUse | NoText | ReadingReplaced> = unitsHeldImpl;

/** Answers whether a document is a kept file of a public register, whose rows the package that brings registers in
 *  keeps. */
export type RegisterFiles = (document: Id<string>) => boolean;
/** Register files are already registered. */
export type RegisterFilesRegistered = "register_files_registered";
/** Takes the handle and the reader the package that brings public registers in offers, and registers it; there is one.
 *  A document it holds is never read into the text of the record, and its state says so (`register_rows`). Until it is
 *  registered a kept file is read as any delimited file is. */
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const registerRegisterFiles: (
  acquiring: Acquiring,
  holds: RegisterFiles,
) => Outcome<true, RegisterFilesRegistered> = registerRegisterFilesImpl;

/** What reading a document serves now: a project's open gap, an aspiration in force, or neither. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export type Serves = "objective_gap" | "aspiration" | null;
/** Answers what reading a document serves now, for the order of work alone: no answer here tells it. */
export type WorkOrder = (document: Id<string>) => Serves;
/** A reader of what work serves is already registered. */
export type WorkOrderRegistered = "work_order_registered";
/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, no document serves either, and what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerWorkOrder: (acquiring: Acquiring, order: WorkOrder) => Outcome<true, WorkOrderRegistered> =
  registerWorkOrderImpl;

/** That a document's current reading is another than it was: the one before, `null` for a first, and the one now, each
 *  with its chain; and the pages it differs on, `null` where the document has none or all may differ. Or that pictures
 *  beside its text were read while its reading stayed the one it was: `before` and `now` are then the same, `pages`
 *  names none, and `pictures` names each, with the chain of its words before, `null` where none had read it, and now.
 *  Of a whole reading made again, `pictures` names only those it no longer finds at their places, whose words went with
 *  them and whose chain is now `null`: the others keep their words and their chains. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
export type ReadingChanged = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly before: { readonly reading: ReadingId; readonly chain: Chain | null } | null;
  readonly now: { readonly reading: ReadingId; readonly chain: Chain | null };
  readonly pages: readonly number[] | null;
  readonly pictures: readonly { readonly place: Extent; readonly before: Chain | null; readonly now: Chain | null }[];
};
/** What `slice/content` does as a document's reading changes: it marks what rests on the earlier chain. It joins the
 *  transaction in which the change is made and awaits nothing; a throw undoes the change, which is tried again. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export type ReadingListener = (tx: Transaction, changed: ReadingChanged) => void;
/** A reading listener is already registered. */
export type ReadingListenerRegistered = "reading_listener_registered";
/** Takes the handle and the listener, and registers it; there is one. Every other package follows `readingsAfter`. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const registerReadingListener: (
  acquiring: Acquiring,
  listener: ReadingListener,
) => Outcome<true, ReadingListenerRegistered> = registerReadingListenerImpl;

/** A position in a feed of this package's, read back only by the feed that gave it. Positions only increase. */
export type AcquisitionFeedPosition = Branded<number, "AcquisitionFeedPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the readings that ended
 *  since, in order, with the position to read on from: the document, its current reading, `null` where its reading
 *  was refused whole, and the one it took the place of, `null` for none. A request for pictures beside a document's
 *  text is among them once it ends, the reading being then the same before and after. It is for the packages that act
 *  on what a document says. Internal: it applies no sight, and a document in it may be out of use by the time it is
 *  read. */
export const readingsAfter: (
  acquiring: Acquiring,
  after: AcquisitionFeedPosition | null,
  limit: number,
) => {
  readonly readings: readonly {
    readonly position: AcquisitionFeedPosition;
    readonly document: Id<string>;
    readonly reading: ReadingId | null;
    readonly before: ReadingId | null;
    readonly at: Instant;
  }[];
  readonly next: AcquisitionFeedPosition | null;
} = readingsAfterImpl;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground, the member and what the litigation hold's check answered of the document, and removes all that is held here
 *  of it, leaving a tombstone for each table: its text and that text's place in the index, its readings past and
 *  present, what they name, proposals and stated readings with their quotes, and what was interpreted. It is given to
 *  capture's `registerDocumentForgetter`, where a refusal is thrown, so that nothing is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetText: (
  acquiring: Acquiring,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<true, GroundIncomplete> = forgetTextImpl;

/** Takes the handle, the call's context and at most `LOOKS_PAGE_MAX` captures, and returns each as the log's
 *  `textStates` asks for it, in the order given: the capture, when the record first held it so far as the call may
 *  see, and whether a reading of it is held, since every attempt at a text leaves one. */
// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
export const captureAsked: (
  acquiring: Acquiring,
  ctx: CallContext,
  captures: readonly Sha256Hex[],
) => readonly SubjectAsked<CaptureSubject>[] = captureAskedImpl;

// ---- how faithful an engine is ----

/** A calibration's id kind: prefix `CAL`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CALIBRATION_ID: IdKind<"CAL"> = CALIBRATION_IDImpl;
/** A calibration's id. */
export type CalibrationId = Id<"CAL">;

/** How a calibration stands to the one it took the place of: the engine measures `worse`, `better` or the `same`; or
 *  the two cannot be compared (`incomparable`), as where their probes differ. A letter lost, or undetermined where
 *  there was one, is worse. */
export type Drift = "worse" | "better" | "same" | "incomparable";

/** A dated measurement of how faithful one engine at one version is: when; the letter its measurer gave it, `null`
 *  for an honest undetermined; the probe, its inputs and its scores; the decision the measurement was made for;
 *  whether its figure across documents is accuracy or agreement between engines; who recorded it, as the system saw
 *  them; the one it took the place of, with the drift; and the one that took its, `null` while it is live. */
// canon:8yraw6 — Calibration
// canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
// canon:cqntre — A calibration's letter is recorded by whoever measured it, never computed from its scores
// canon:8g2e71 — A step's fidelity is measured only where it informs a material decision, and each calibration names that decision
// canon:gfgrvv — A fidelity figure across many documents is agreement between engines, not accuracy, unless it says accuracy
// canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
export type Calibration = {
  readonly calibration: CalibrationId;
  readonly engine: string;
  readonly version: string;
  readonly at: Instant;
  readonly letter: CapLetter | null;
  readonly probe: string;
  readonly inputs: JsonValue;
  readonly scores: JsonValue;
  readonly figures: "accuracy" | "agreement";
  readonly decision: string;
  readonly by: Actor;
  readonly recorded: Instant;
  readonly supersedes: { readonly calibration: CalibrationId; readonly drift: Drift } | null;
  readonly supersededBy: CalibrationId | null;
};

/** How long after its last measurement an engine's next is owed: thirty days, chosen and not measured. */
// canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
export const PROBE_CADENCE_DAYS: 30 = PROBE_CADENCE_DAYSImpl;

/** An engine whose measuring the team turned on: its version; the probe; since when it is owed, `null` while it is
 *  not: at once for one with no live calibration of that version, else `PROBE_CADENCE_DAYS` after the last or earlier by
 *  a signal; and the
 *  signals not yet answered. */
// canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
// canon:153d8a — The recalibration consumer never manufactures a measurement
// canon:aqe6nw — What a consumer costs a team
export type CalibratedEngine = {
  readonly engine: string;
  readonly version: string;
  readonly probe: string;
  readonly owedSince: Instant | null;
  readonly nextDue: Instant;
  readonly signals: readonly { readonly source: string; readonly at: Instant; readonly probeBy: Instant }[];
};

/** Takes an engine (or `null` for all), a position (or `null`) and a limit, and answers its calibrations, newest
 *  first, and the engines whose measuring is on. Admitted to a member's session. */
// canon:8yraw6 — Calibration
export const calibrations: Op<
  { readonly engine: string | null; readonly after: string | null; readonly limit: number },
  AcquisitionPage<Calibration> & { readonly engines: readonly CalibratedEngine[] },
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = calibrationsImpl;

/** Takes the handle, an engine and a version, and returns the engine's live calibration where it is of that version,
 *  or `null`, never the nearest. The ladder reads it for an engine it met, and the composition root for the
 *  spreadsheet engine's agreement. */
// canon:23q1dy — Asking which calibration is live for an engine version answers that calibration or nothing, never the nearest
// canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
export const liveCalibration: (acquiring: Acquiring, engine: string, version: string) => Calibration | null =
  liveCalibrationImpl;

/** The engine, version, probe, decision or source is blank or longer than 200 characters, or the inputs or scores are
 *  empty. */
// canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
export type MeasurementMalformed = "measurement_malformed";
/** The letter is none of the capture scale's, nor `null`. */
export type LetterMalformed = "letter_malformed";
/** The measurement is dated later than now, or earlier than the one that is live. */
export type MeasurementMisdated = "measurement_misdated";
/** The call asks that grades already given be changed, up or down, which no calibration does. */
// canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
export type CannotRegrade = "cannot_regrade";

/** Takes a measurement somebody made, and records it as the engine's live calibration, answering it with how many of
 *  the documents the caller may see rest on the one it took the place of, where it is worse. It changes no chain, cap
 *  or grade given before, in either direction; what is read from then on carries it. It answers the engine's signals
 *  given up to the instant it was made, and none given later, since it measured the engine as it was before them; and
 *  it turns its measuring on where it was off. Where it was on, it stays on for the version and by the probe it was turned
 *  on with, so that a measurement of another version leaves that one owed; `measureEngine` turns it to another. Admitted to a session of a member who holds contribute, at the
 *  reasoned rung, the decision being the reason: provisional, while which capability it needs is open. */
// canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
// canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
// canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
// canon:8arjxb — The capability needed for the provenance and calibration acts
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
export const recordCalibration: Op<
  {
    readonly engine: string;
    readonly version: string;
    readonly at: string;
    readonly letter: string | null;
    readonly probe: string;
    readonly inputs: JsonValue;
    readonly scores: JsonValue;
    readonly figures: "accuracy" | "agreement";
    readonly decision: string;
    readonly regrade?: JsonValue;
  },
  { readonly calibration: Calibration; readonly restingOnWorse: number },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | MeasurementMalformed
  | LetterMalformed
  | InstantMalformed
  | MeasurementMisdated
  | CannotRegrade,
  "authored"
> = recordCalibrationImpl;

/** Takes an engine, its version and its probe, and turns the engine's measuring on, or off for a `null` probe,
 *  answering how it stands. Until a team does this nothing is owed and nothing wakes for it. Admitted to a session of
 *  a member who holds contribute, at the reversible rung; provisional as `recordCalibration` is. */
// canon:aqe6nw — What a consumer costs a team
// canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
// canon:8arjxb — The capability needed for the provenance and calibration acts
export const measureEngine: Op<
  { readonly engine: string; readonly version: string; readonly probe: string | null },
  CalibratedEngine | null,
  ArgumentsMalformed | NotASession | CapabilityMissing | MeasurementMalformed,
  "authored"
> = measureEngineImpl;

/** The engine's measuring is not on. */
export type EngineUnmeasured = "engine_unmeasured";
/** A signal carries a letter or scores, which only a measurement does. */
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
export type SignalNotMeasurement = "signal_not_measurement";

/** Takes an engine, where it was announced that the engine may have changed, and by when to measure it (`null` for
 *  now), and brings its next measurement forward to then, never back. Admitted to a session of a member who holds
 *  contribute, on the ground that it records an observation; provisional as `recordCalibration` is. */
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
// canon:8arjxb — The capability needed for the provenance and calibration acts
export const signalEngine: Op<
  {
    readonly engine: string;
    readonly source: string;
    readonly probeBy: string | null;
    readonly letter?: JsonValue;
    readonly scores?: JsonValue;
  },
  CalibratedEngine,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | MeasurementMalformed
  | InstantMalformed
  | EngineUnmeasured
  | SignalNotMeasurement,
  "authored"
> = signalEngineImpl;

/** A document whose text rests on a calibration a worse one took the place of: the document, both calibrations, and
 *  the letter each gave. The worse one is the last after it that can be compared with it (`Drift`), so that a later one
 *  by another probe ends nothing. Its own chain and cap stand as they were. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export type RestsOnWorse = {
  readonly document: InformationId;
  readonly engine: string;
  readonly was: { readonly calibration: CalibrationId; readonly letter: CapLetter | null };
  readonly now: { readonly calibration: CalibrationId; readonly letter: CapLetter | null };
};

/** Takes an engine (or `null` for all), a position (or `null`) and a limit, and answers the documents that rest on a
 *  measurement since found worse, worked out as it is read. A document read again, or whose engine is measured better
 *  again, is no longer one. Admitted to a member's session. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
// canon:tkrg69 — Calibration is the content axis's staleness rule
export const restingOnWorse: Op<
  { readonly engine: string | null; readonly after: string | null; readonly limit: number },
  AcquisitionPage<RestsOnWorse>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = restingOnWorseImpl;

// ---- what members are told ----

/** What an item about a reading says: that it finished, or stopped, with all its text read, in part or refused, and
 *  whether pictures nobody read are among what is missing; and that somebody asked for it, that it took long, or that
 *  it stopped short. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export type ReadingItemCode =
  | "read_whole"
  | "read_in_part"
  | "holds_no_text"
  | "not_read"
  | "pictures_unread"
  | "asked"
  | "took_long"
  | "stopped_short";
/** What an item about a calibration says: that an engine measures worse than the documents that rest on it say, by
 *  which measurement. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export type CalibrationItemCode = "engine_measures_worse" | "by_measurement";

/** The kinds of item acquisition puts before members, for the composition root to bind to the catalog.
 *
 *  A Noticed item once a reading ends, or stops for good, that a member asked for; or a document's first reading that
 *  went on for more than ten minutes, or, however soon, stopped short: refused whole, but for an archive, whose files
 *  are documents of their own; or ended with pages that a later reading may read, as where there is no OCR worker, or
 *  with the rest of it lost. Pictures unread beside a document's own text, which are read only when somebody asks for
 *  them, are stated on the document and are no stopping short. It is told to the member who asked, or who brought the
 *  document in, alone, and only while they may see it. A first reading that ends soon and stops at nothing raises none.
 *
 *  A To-do for each engine that measures worse, whose instances are the documents that rest on the earlier
 *  measurement and that the member may see, addressed to nobody yet. `readAgain` is offered; it leaves by the general
 *  "resolve", and by itself once no document rests on it. A member who sees none of them is told nothing. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const ACQUISITION_ITEMS: readonly [ItemKind<ReadingItemCode>, ItemKind<CalibrationItemCode>] =
  ACQUISITION_ITEMSImpl;
