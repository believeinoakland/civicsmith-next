// The contract of `intake/acquisition`: the reading of captured documents, once each is released for use. It drives
// `found/reading`'s ladder over this program's readers and the workers, and lands each piece in `intake/text`, which
// keeps it, and what the reader of the document's kind found in `intake/interpretation`. It says why a document waits,
// how far a reading has come and what holds it up; reads again, reads a picture that stands beside a document's text, or
// has a page transcribed, only at a member's request; keeps how faithful each engine was measured to be; and tells
// members how a reading they asked for ended. It changes nothing of a capture. It lives in the corpus.
//
// Everything is kept for a document, never for bytes alone: two documents of the same bytes are read apart, and no
// answer about the one tells that the other is held. A document the call may not see answers exactly as one that is not
// held, in every item that takes a context, and is left out of every list and count. A document held out of use gives
// nothing of its text, whatever was read before; each item asks `intake/file-safety` anew at each call.
//
// A call made for a member who is away reads here as that member would, and keeps nothing: every act is an op, which
// such a call does not reach.

import type { OcrClient } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import type { StatedWhy } from "@civicsmith/found-reading";
import type { CapLetter } from "@civicsmith/found-text-chain";
import type {
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  InformationId,
  NothingCaptured,
  PositionMalformed,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { AsData, FileSafety, HeldWhy, HoldRelease, NextTry } from "@civicsmith/intake-file-safety";
import type { KindLanding } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type {
  AcquisitionPage,
  NoOcrWorker,
  NoText,
  NothingReads,
  PictureAbsent,
  PictureNotReadable,
  PlaceMalformed,
  ReadingAsked,
  ReadingHeld,
  ReadingUnderWay,
  RegistrationRefused,
  TextComplete,
  TextKeeping,
  TextLanding,
} from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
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
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { AiId, Estimate, Recipient } from "@civicsmith/slice-ai-catalog";
import type { Looks } from "@civicsmith/slice-looks";
import { liveCalibration as liveCalibrationImpl } from "./src/calibrations.ts";
import {
  ACQUISITION_PACKAGE as ACQUISITION_PACKAGEImpl,
  CALIBRATION_ID as CALIBRATION_IDImpl,
  calibrations as calibrationsImpl,
  measureEngine as measureEngineImpl,
  PROBE_CADENCE_DAYS as PROBE_CADENCE_DAYSImpl,
  REREAD_DOCUMENTS_MAX as REREAD_DOCUMENTS_MAXImpl,
  readAgain as readAgainImpl,
  recordCalibration as recordCalibrationImpl,
  rereadCost as rereadCostImpl,
  restingOnWorse as restingOnWorseImpl,
  STEP_TRIES as STEP_TRIESImpl,
  signalEngine as signalEngineImpl,
  textOf as textOfImpl,
  transcribePages as transcribePagesImpl,
  transcriptionCost as transcriptionCostImpl,
} from "./src/declare.ts";
import { ACQUISITION_ITEMS as ACQUISITION_ITEMSImpl } from "./src/items.ts";
import { ACQUISITION_READINGS as ACQUISITION_READINGSImpl } from "./src/readings.ts";
import { acquisitionRebuild as acquisitionRebuildImpl } from "./src/rebuilding.ts";
import { textStatesOf as textStatesOfImpl } from "./src/standing.ts";
import { registerWorkOrder as registerWorkOrderImpl, startAcquisition as startAcquisitionImpl } from "./src/start.ts";
import { registerTranscriber as registerTranscriberImpl } from "./src/transcribing.ts";

// ---- binding ----

/** What acquisition declares to the store and to ops: its name, the corpus, its tables, its id kind `CAL` and its
 *  dependencies. Every row about a document names it, so a purge of the document takes them all; calibrations, their
 *  subjects and their signals name none and are exempt from purge. The calibrations, and which readings rest on which,
 *  are exported; what is waiting, with every request, never is, in either kind of a team's copy. No table here says who
 *  a source is. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACQUISITION_PACKAGE: PackageDeclaration<CorpusScope> = ACQUISITION_PACKAGEImpl;

/** What acquisition's exported rows say to whoever checks an export: that they name nothing a check follows. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACQUISITION_READINGS: OwnerReadings = ACQUISITION_READINGSImpl;

/** Takes the handle, and returns what acquisition does over its own tables once a team's copy is put back, after
 *  `textRebuild` of `intake/text` and `interpretationRebuild` of `intake/interpretation`: it has every document whose
 *  first reading has not ended, begun or not, read from its start, at once or when it comes into use. Where a reading
 *  again was under way, the reading held stands; where that was of some pages, it ends with those that had landed, and the
 *  reader of the document's kind runs over the whole anew. A member's request never leaves a copy, so none comes back. */
export const acquisitionRebuild: (acquiring: Acquiring) => OwnerRebuild = acquisitionRebuildImpl;

/** Acquisition's handle, given by the composition root to the packages that depend on it. */
export type Acquiring = Branded<object, "Acquiring">;

/** What acquisition is given at startup: its store handle; the handles of capture, of what is held and withheld of a
 *  document, of file safety, of the log of looks and of text; the two holds by which a reading is landed in
 *  `intake/text` and `intake/interpretation`, which no other package is given; the clients of the PDF worker and the
 *  OCR worker, each `null` where the team's copy has none; this program's build, `null` where its deployment states
 *  none; its holds on ops, the record, the scheduler and the catalog of items, the last bound with `ACQUISITION_ITEMS`;
 *  the readers of the contribute capability and of a member's place in a project; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type AcquisitionStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly looks: Looks;
  readonly text: TextKeeping;
  readonly landing: TextLanding;
  readonly kinds: KindLanding;
  readonly pdf: PdfWorker | null;
  readonly ocr: OcrClient | null;
  readonly build: string | null;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what acquisition is given; registers its consumers and the producers of `ACQUISITION_ITEMS`; gives the log of
 *  looks its frontier's channel `held` at the content level, and its reader of what could be read better there; answers
 *  `intake/interpretation` what it asks of this package (`registerAbove` of `intake/interpretation`); gives
 *  `intake/withholding` what forgets a document that is removed (`registerDocumentForgetter`), being its work, its
 *  requests and what its readings rest on; provides every op below; and returns the handle, or refuses. Called once by
 *  the composition root, at startup, after `startInterpretation` of `intake/interpretation`, which then fills the slots
 *  below and those of the other two. While no text index or no reading listener is registered, no document is read, and
 *  each that waits says so (`Stalled`).
 *
 *  `text-reading` follows `useChangesAfter` of `intake/file-safety`. A document's own capture that came into use is
 *  read, once, and one that returned to use has its text searched again without being read again (`tellIndex` of
 *  `intake/text`), but for one whose bytes had been altered; one that went out of use leaves the index in that run. It
 *  follows `factsChanged` of `intake/capture` too: a document already read that has become a public register's file
 *  (`registerRegisterFiles` of `intake/text`) has its text cleared. Once a day it has what is kept of
 *  expunged documents looked through (`tiesKept` of `intake/text`). It drives each reading a step at a time, keeping
 *  the ladder's state between steps, so one cut short goes on where it stood, or, where that state no longer reads,
 *  from its start. `text-asked` does what a member asked for: a reading again, a picture's reading, a page's
 *  transcription. It is a consumer of its own, so that what somebody waits for is not held up by a long backlog of
 *  first readings; and of what one member asked for, one picture or page is read at a time, so that a report full of
 *  pictures holds up no other request. `text-calibration` finds the engines whose probe is owed; it runs none and
 *  records none.
 *
 *  A worker is given a file only by `objectForUse` of `intake/file-safety`, asked again for every call. A PDF larger
 *  than is read inline (`boundOf("pdf", "bytes")` of `found/runtime-limits`) is never held whole: it is read, by this
 *  program as any other, from a copy without the data of its pictures and attached files, whose places and names are
 *  told all the same. One still larger than that without them, or whose opening ended the program at every try, is read
 *  a page at a time; its links are then not looked for (`besideText` of `intake/text`), and its title may not be told.
 *  The pages of an encrypted one are the PDF worker's, at any size, where the file says how many it has. No floor is
 *  set on an engine's confidence: what it read above the legibility limit is kept, shown and labeled. A step whose
 *  failure may pass is tried at most `STEP_TRIES` times within an hour, each wait longer than the last, and is then
 *  stated; a program the platform ended counts as a try. A model asked for a transcription is not asked again after
 *  such an end (`transcribePages`). A worker that does not answer is waited for once, not page by page. One that
 *  the platform ended on what it was asked, and that still says its version, does answer, and only of such a one is the
 *  ladder told `ended` (`StepFailed` of `found/reading`), never by an HTTP status alone: it asks the PDF worker for the
 *  range by halves, so that a page which ends a worker alone is settled as that and costs no other its text. What a finished reading still owes is read only when a member asks.
 *
 *  A worker's answer that the file is not the bytes captured is put, with its instant, to `judgeBytes` of
 *  `intake/file-safety`, which alone judges and keeps it. Where they are the captured ones, the worker erred, and the
 *  step is tried again as any that may pass; while they are being judged the reading stands still, and no try is
 *  counted. Where they are not, the document is out of use from that answer on (`file_altered`), its text is cleared
 *  (`voidText` of `intake/text`, `voidKind` of `intake/interpretation`), as it is after file safety found the same by
 *  itself. That package reads such a file again each day until it is the captured one (`startFileSafety` of
 *  `intake/file-safety`); and once the document is in use again it is read from its start, for nobody can tell which
 *  bytes were read before. Whether it is, is asked in the commit that clears it too, so that one back by then is not
 *  left waiting for a change that has passed. What a member had an engine or a model read of it is asked for again. A
 *  request to read all of it or some of its pages again, that was open, goes on as one for the whole of it, and whoever
 *  asked for pictures beside its text, or for a transcription, is told that it stopped short.
 *
 *  Whatever lands does so in a transaction of this package's that asks first whether its row still holds the work,
 *  under this run's claim: a run that came too late writes nothing. A piece of a reading lands a batch in each
 *  (`landPiece` of `intake/text`), with the row moved on; one of more than a batch is kept with the ladder's state from
 *  the first to the last, so that a call that dies between them goes on with the same words and has no engine asked
 *  again. With a page's words is written which calibration they rest on, from the chain (`calibration`), in place of
 *  what the page rested on before; it counts while that text is the one told, and goes with it. A reading ends in one
 *  transaction: the reader of its kind has run before it over the text that will then be the one read (`bodyText` of
 *  `intake/text`, then `readAsKind` of `intake/interpretation`; neither where the document is refused whole), and in it
 *  `endBody` of `intake/text` ends the text, `landKind` of `intake/interpretation` lands what was found where `took`
 *  says that it is newly the one read, `stateContentHash` of `intake/capture` then states the digest of that text, or
 *  of the table a delimited file or a workbook holds, and the row goes. A picture's words land with `followPicture` of
 *  `intake/interpretation`, and a document's text is cleared with what was found in it, each likewise in one.
 *
 *  Each consumer takes a claim, which expires by itself, before it begins; and writes what completes a reading last.
 *  Where more is due than a batch, each takes what serves an objective's open gap first, then an aspiration in force,
 *  as `registerWorkOrder`'s reader says, then what has waited longest; what has waited longer than a day goes before
 *  all three. One with nothing to do wants no wake.
 *
 *  Every attempt at a document's text is given to the log of looks in the transaction that ends it, under an
 *  `extraction`, at the content level, and its indexing under a `derivation`, each saying how the capture stands after
 *  it. The codes these carry are `TextLookDetail`, and `TextLookBound` of `intake/text`. All of this is done in the
 *  consumers' calls and none of it in a member's, so all are the system's own looks. A text could be read better for
 *  the reasons of `TextRepair`; being on that list has nothing read. */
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
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:tkrg69 — Calibration is the content axis's staleness rule
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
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
 *  beside its text that nobody read, and asking may read one of them (`owed` and `askable` of `PictureShown` of
 *  `intake/text`), so that a photograph an engine found no text in keeps no document here; it was read by an earlier
 *  version of its readers, or refused, or its rest left unread, for want of a reader this copy now has, the PDF worker
 *  for an encrypted file among them; or it rests on a calibration since found worse. The log's reader of repairs
 *  answers these at the content level. */
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:twvbj2 — On the content axis, the engine version is what makes a held result out of date
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export type TextRepair = "pages_now_readable" | "pictures_now_readable" | "readers_newer" | "calibration_worse";

/** The code of a look's detail: a document's text was tried, or its indexing. Each carries, as the value `stands`, a
 *  `TextLookStands` of `intake/text`; the first the numbers of pages `read` and `unread` where the document has pages, and
 *  of `pictures` read where those were what was asked for. The meaning level's codes are `KindLookDetail` of
 *  `intake/interpretation`. */
// canon:arfq6z — What each level's looks record
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type TextLookDetail = "text_tried" | "text_indexed";

/** How often a step is tried whose failure may pass, before it is stated. */
export const STEP_TRIES: 3 = STEP_TRIESImpl;

// ---- where a document's text stands ----
//
// What a document's text is told as is worked out from three things, each kept once: whether its file is in use
// (`useOf` of `intake/file-safety`), what is held of it (`textsHeld` of `intake/text`), and the row of work here.
//
//   from          what happens                             to
//   (captured)    no verdict yet, or held                  held
//   held          released, no reading begun               waiting
//   held          released, a first reading was stopped    reading, going on from the last piece landed
//   held          released, read or refused before         as it stood before, a reading again going on
//   held          released, after its bytes were altered   waiting, whatever it stood at before, and read from its
//                 (`file_altered`)                         start: nothing read before is given
//   waiting       a step before the first piece fails      waiting, with `stalled`
//   waiting       refused before any piece lands           not_read
//   waiting       a run takes it up; first piece lands     reading, or read where it is the only piece
//   reading       a piece lands                            reading, further
//   reading       a step fails and is to be tried again    reading, with `stalled`
//   reading       its saved state no longer reads, as      reading, begun again beside what landed, which is told until
//                 after a change of this program           the new one has come as far
//   reading       the last piece lands, or its reader      read; of one begun again that never came as far as the text
//                 fails for good after a piece landed      before it, that text
//   reading       its reader refuses the file whole        not_read, and pieces landed are removed
//   read          a member asks for it again               read, with `again` beside it
//   read          the saved state of a reading again no    read, `again` begun from its start, but for a model that was
//                 longer reads                             asked (`transcribePages`); the reading held stands
//   read          the reading again ends, or fails         read, `again` gone; one that failed changes nothing else
//   not_read      a member asks for it again               waiting, with `again` beside it
//   not_read      (then as `waiting`; refused once more)   not_read, `again` gone
//   any           it is found to be a register's file      register_rows
//   any           a finding, a warning, a hold             held, a reading under way stopping where it stands
//
// "Refused before any piece lands" is a kind with no reader, an archive, a kind that cannot be told, encryption, a
// limit, damage, or a step that failed for good. A document cited and not captured is `no_capture`, and stays it.
//
// A document has at most one piece of work here, its first reading or one request, for `reading_under_way` refuses a
// second. Which state it is in, what moves it on, and what is counted:
//
//   work          what happens                             then
//   (none)        it comes into use and nothing is read    waits, as a first reading
//   (none)        a member asks to read it again           waits, with who asked and why; one refused whole is begun
//                                                          in that act (`beginBody`), and reads `waiting` from then on
//   waits         a run claims it                          goes
//   goes          what a step gave lands                   goes, no try counted any more; a request of which a page or a
//                                                          picture has now been read lets the others go first
//   goes          a step fails and may pass, or the run    goes, `stalled`, one try more; the claim expires by itself,
//                 dies                                     and it is taken up where the saved state stands
//   goes          that was the last of `STEP_TRIES`        goes: the step is stated, and what follows it is read
//   goes          only its end is left, and that was the   ended without its kind's reader (`reader_failed`); while even
//                 last try                                 that cannot be written, it is tried once a day
//   goes          the bytes are being judged               goes, `stalled`, no try counted
//   waits, goes   the document goes out of use             waits, no try counted, and goes on once it is back
//   waits, goes   the saved state no longer reads, or the  a first reading, one of the whole or of pages: begun again; a
//                 text answers `landing_over`              transcription: (none), stopped short
//   waits, goes   the bytes were altered                   (none) while it is out of use, but that a request for the
//                                                          whole or for pages is kept; then waits, as a first reading,
//                                                          with who asked; for pictures, or of a model: stopped short
//   waits, goes   it is found to be a register's file      (none), a request stopped short
//   goes          it ends, whatever it gave                (none), and whoever is to be told is told
//   any           it is expunged, or a copy is put back    (none); of a copy, what `acquisitionRebuild` says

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

/** Why a document that waits, or a reading under way, stands still: the step that failed last, by its reader's, its
 *  worker's or its storage's code, and when it is tried next, `under_way` while file safety judges whether the file's
 *  bytes are those captured; or that this copy reads nothing, which no later try mends, so `next` is `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Stalled =
  { readonly code: ForeignCode; readonly next: Instant } | { readonly code: NothingReads; readonly next: null };

/** Where a document's text stands. Exactly one holds.
 *
 *  `held`: it is out of use, awaiting its safety check or by it, `file_altered` among the causes: why, since when, and
 *  what could be done next, as `useOf` of `intake/file-safety` says. Some causes last for good; `limit` is the limit
 *  reached or the kind that could not be opened, `null` for neither. No other field of any answer then says anything of
 *  its text. `waiting`: it is released and nothing of it is read yet, since when, and what holds it up, `null` for
 *  nothing but its turn. `reading`: it is being read; what has landed is searched and can be read; it cannot be cited
 *  yet, nor is what its kind's reader finds told (`contentOf` of `intake/interpretation`). `read`: it was read to its
 *  end, how much of it as `TextComplete` of `intake/text` says and `unreadOf` of `intake/text` lists; and, of one read
 *  in part, by `TextHeld` of `intake/text`, whether pictures nobody read are among what is missing or are all of it, so
 *  that a report with photographs is not told as one that lost pages, and whether any of it is over a limit of its
 *  reader's, so that it is told from what a later reading may read. `not_read`: its reading was refused whole, and why:
 *  a kind with no reader yet, an archive, whose files are documents of their own, a kind that cannot be told,
 *  encryption, a limit with its figure, damage, or a reader that failed. `no_capture`: a source cited and not
 *  captured. */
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
  /** Its rows are held as a public register's, and are read there (`registerRegisterFiles` of `intake/text`). */
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  | { readonly text: "register_rows" }
  | { readonly text: "no_capture" };

/** A member's request to read a document again that is not finished: what of it, who asked, when and why, how far it
 *  has come and what holds it up. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export type Again = ReadingAsked & {
  readonly what: "whole" | "pages" | "pictures" | "transcription";
  readonly progress: Progress;
  readonly stalled: Stalled | null;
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

/** Takes the handle, the call's context and at most `ACQUISITION_PAGE_MAX` documents (`intake/text`), and returns where
 *  each one's text stands, with the releases of its file's holds, why it could be read better and its reading, each as
 *  `textOf` says it, in the order asked, or `null` for one the call may not see or that is not held; more than that is
 *  a defect and throws. It is for a search, whose answer says of each document how far it was searched, for whoever
 *  shows a passage, and for whoever waits for a text to compare. A document that is `waiting` or `reading` ends as `read` or `not_read` by itself,
 *  however often a step fails, but where `stalled` says that this copy reads nothing (`next` is `null`). No text will
 *  ever come by itself of one that is `not_read`, `register_rows` or `no_capture`, nor of one `held` as `encrypted`,
 *  `unscannable` or `too_large`: whoever waits for it takes it as one that cannot be read. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export const textStatesOf: (
  acquiring: Acquiring,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (Pick<TextShown, "state" | "releases" | "better" | "reading"> | null)[] = textStatesOfImpl;

// ---- reading again ----

/** What of a document is read again. `unread`: the pages a later reading may read and none has; where one of them is
 *  not a picture to be read, the whole document is, as for `whole`. `pages`: these pages, each a picture, by the OCR
 *  worker, what an engine or a model read of them being replaced. `pictures`: these pictures that stand beside its
 *  text, each by its place as `picturesOf` of `intake/text` gives it, or every one of them that none has read and
 *  asking may read (`unread`), by the OCR worker, one call each; what an engine read of one before is replaced once
 *  words are read there again, and stands otherwise. `whole`: all of it, by today's readers, keeping what an engine or
 *  a model read of its pictures; a page of whose words only some have landed (`reader-ended`) is asked of the OCR
 *  worker anew, and keeps them where that gives none. */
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
 *  earlier reading (`stales`), which the first reading of a picture never does. `pages` and `ocrPages` are `null` where
 *  nobody knows how many there are, as of a document that was refused whole, and then of all that are asked for with it;
 *  `ocrPages` is 0 where there is no OCR worker. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export type RereadCost = {
  readonly pages: number | null;
  readonly ocrPages: number | null;
  readonly pictures: number;
  readonly about: number | null;
  readonly stales: boolean;
};

/** Nothing of the document is owed a later reading; or it is a public register's kept file, of which nothing is read
 *  again, whatever was asked for. */
export type NothingUnread = "nothing_unread";

/** A page asked for is one the document does not have. */
export type PageAbsent = "page_absent";

/** A page asked for is no picture: its text is its own, or is there and could not be decoded; or the file was not given
 *  for it, and nothing says that it is one. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PageNotAPicture = "page_not_a_picture";

/** The pictures asked for are none, one of them twice, or more than `ACQUISITION_PAGE_MAX` of `intake/text` by their
 *  places. */
export type PicturesMalformed = "pictures_malformed";

/** The picture is a page's whole content, or stands beside no more than a page number: the page is asked for. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type PictureIsPage = "picture_is_page";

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
 *  members stated, follow as `InterpretedPart` of `intake/interpretation` and `StatedReading` of
 *  `intake/interpretation` say. Who asked, when, why and under which engine is kept, a failed attempt's too, and told
 *  to whoever sees the document (`readingsOf` of `intake/text`).
 *
 *  A picture beside the document's text is read by itself: its words become a unit of their own, searched and cited as
 *  any, at the picture's place, with a chain of their own. Nothing else of the document changes: not its reading, its
 *  chain, what its kind's reader found (`contentOf` of `intake/interpretation`), the text of the page that shows it, or
 *  any passage cited from it. A picture read again, its chain being another, marks what was cited from that picture
 *  alone. One the engine could not read, or found no text in, changes nothing but what is said of it (`PictureShown` of
 *  `intake/text`): words read of it before stand, with their chain. A picture whose words nobody read has no chain, and
 *  is refused as a text citation.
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

/** What a transcription would take, as `slice/assistant` states it before anything is sent: the AI that would be asked;
 *  who receives the pictures; and what it is estimated to take. The account that pays is the one the member named. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
export type TranscriptionQuote = {
  readonly ai: AiId;
  readonly recipient: Recipient;
  readonly takes: Estimate;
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
  readonly quote: (ctx: CallContext, ask: TranscriptionAsk) => Promise<Outcome<TranscriptionQuote, ForeignCode>>;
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
  { readonly pages: number; readonly quote: AsData<TranscriptionQuote>; readonly seen: CostSeen },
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
 *  model, at the version that answered, has a live calibration, whose letter what it reads from then on carries. A page
 *  the model gave nothing for stays unread, and so does one that another model, or another version, answered for than
 *  the pages the ladder asked for together with it, whose text is then not kept. Pages it asked for apart may each be of
 *  another version, each under its own calibration. A transcription cut off when its pictures may already have gone to the model, and before the answer was kept,
 *  or whose answer went with a saved state that no longer reads before all of it landed, is not asked again by itself,
 *  since it may have been paid for. The request then ends: pages whose text was kept stand, and each other stays unread
 *  for the reason it had (`unreadOf` of `intake/text`), but one of whose words only some were kept, which is
 *  `reader-ended`. `again` is `null`, `readingsOf` of `intake/text` tells the attempt with who asked and
 *  `reader-ended`, and the member who asked is told that it stopped short. Of a copy made before the request ended, the
 *  pages are told as they stand once it is put back: `readingsOf` tells the reading, with who asked, as one that ended
 *  with what it had given, where text of any page had landed, and no attempt where none had. A member may ask again,
 *  for a cost shown anew. No answer here names the project; the reason is told to whoever sees the document. Admitted
 *  to a session of a member who holds contribute, at the reasoned rung. */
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

// ---- the order of work ----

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
 *  empty or longer than 250,000 characters as JSON; the refusal tells which, as the fact `field` (`RefusalFact` of
 *  `kernel/ops`), and of one too long its `size` and the `bound`. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
// canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
export type MeasurementMalformed = "measurement_malformed";

/** The letter is none of the capture scale's, nor `null`. */
export type LetterMalformed = "letter_malformed";

/** The measurement is dated later than now, or earlier than the one that is live; the refusal tells which, as the fact
 *  `latest` or `earliest`, the instant it can't be dated after, or before. */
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
 *  answering how it stands. Turned off, its signals go unanswered and are kept no longer; turned on again it is owed at
 *  once, or by its last measurement, and never since an instant before that act. Until a team does this nothing is owed
 *  and nothing wakes for it. Admitted to a session of a member who holds contribute, at the reversible rung;
 *  provisional as `recordCalibration` is. */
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
 *  it stopped short: a first reading as `ACQUISITION_ITEMS` says; and one asked for that failed, could not take the
 *  place of the reading held, gave nothing or left what was asked for undone, which how the document then stands does
 *  not tell. */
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
