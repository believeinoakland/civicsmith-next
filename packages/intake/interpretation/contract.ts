// The contract of `intake/interpretation`: what a document's text means. What the reader of its kind found, and which
// documents name something; the parts interpreted, and for whom; the readings a machine proposes and those members
// state; and what changed between two captures of one address.
//
// The text itself is `intake/text`'s, and the work of reading is `intake/acquisition`'s. For now this contract has its
// own declaration, start and handle, and passes the rest on from `intake/acquisition`: each of those items is declared,
// explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes it from
// here, and gives it this package's handle.

import type { Acquiring, ViewReader } from "@civicsmith/intake-acquisition";
import type { Capturing } from "@civicsmith/intake-capture";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ContributeReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import { INTERPRETATION_PACKAGE as INTERPRETATION_PACKAGEImpl } from "./src/declare.ts";
import { INTERPRETATION_READINGS as INTERPRETATION_READINGSImpl } from "./src/readings.ts";
import { startInterpretation as startInterpretationImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus and its dependencies. It has no table and
 *  no id kind yet: what the items below read and keep is in `intake/acquisition`'s. */
export const INTERPRETATION_PACKAGE: PackageDeclaration<CorpusScope> = INTERPRETATION_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INTERPRETATION_READINGS: OwnerReadings = INTERPRETATION_READINGSImpl;

/** This package's handle, given by the composition root to the packages that ask what a document says or have it
 *  interpreted. For now it is acquisition's own. */
export type Interpreting = Acquiring;

export type { ViewReader } from "@civicsmith/intake-acquisition";

/** What this package is given at startup: its store handle; the handles of capture, of what is held and withheld of a
 *  document, of file safety, of text, of the log of looks and of acquisition, by which the items below are served for
 *  now; its holds on ops, the record and the scheduler; the readers of the active profiles and of the contribute
 *  capability; the clock and the randomness. The hold on the work kernel bound with `READING_WORK` is given to
 *  `intake/acquisition` alone, which receives that work until its code is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InterpretationStart = {
  readonly store: PackageStore;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly looks: Looks;
  readonly acquiring: Acquiring;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly view: ViewReader;
  readonly contribute: ContributeReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given, and returns its handle, which is acquisition's own, since every item passed on here
 *  reads what acquisition keeps. It registers nothing, provides no op and refuses nothing. Called once by the
 *  composition root, at startup, after `startText` of `intake/text`. */
export const startInterpretation: (start: InterpretationStart) => Outcome<Interpreting, never> =
  startInterpretationImpl;

// ---- the choice: what is always read, and what only when asked ----

export type { AlwaysRead, InterpretKind } from "@civicsmith/intake-acquisition";
export { WHAT_IS_READ } from "@civicsmith/intake-acquisition";

// ---- where a document's text stands ----

export type { KindTold, KindUntold } from "@civicsmith/intake-acquisition";
export { kindsTold } from "@civicsmith/intake-acquisition";

// ---- what a document says ----

export type { ContentUnread, DocumentNaming, Named } from "@civicsmith/intake-acquisition";
export { contentOf, contentRead, documentsNaming } from "@civicsmith/intake-acquisition";

// ---- interpreting a part ----

export type {
  CellShown,
  CellsUnreadable,
  InterpretedFor,
  InterpretedPart,
  InterpretStands,
  NotCells,
  PartNotInterpreted,
  PartProposed,
  PurposeWordsReader,
  PurposeWordsRegistered,
  WordsUnreadable,
} from "@civicsmith/intake-acquisition";
export {
  cellsIn,
  interpretCited,
  interpretedParts,
  interpretPart,
  openPart,
  PART_ASK_ID,
  proposedParts,
  registerPurposeWords,
} from "@civicsmith/intake-acquisition";

// ---- readings a machine proposes, and readings members state ----

export type {
  ContentRefused,
  NameGrade,
  NameStated,
  NamesRefused,
  PartsToInterpret,
  ProgramMisstated,
  ProposalUnknown,
  ReadingContent,
  ReadingProposal,
  ReadingProposed,
  ReadingTaken,
  ReadingUptake,
  ReadingWork,
  Stands,
  StatedReading,
  StatedReadingId,
  StatedUnknown,
  StatedWithdrawn,
  TableCellStated,
} from "@civicsmith/intake-acquisition";
export {
  acceptReading,
  askForReading,
  CLEANED_MAX,
  declineReading,
  NAMES_MAX,
  openReadingProposals,
  PARTS_MAX,
  proposeReading,
  READING_WORK,
  statedReadings,
  stateReading,
  TABLE_CELLS_MAX,
  withdrawStated,
} from "@civicsmith/intake-acquisition";

// ---- two captures of one address ----

export type { AddressesDiffer, ChangeShown } from "@civicsmith/intake-acquisition";
export { compareCaptures } from "@civicsmith/intake-acquisition";
