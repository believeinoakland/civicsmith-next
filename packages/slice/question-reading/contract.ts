// The contract of `slice/question-reading`: what a question is worth, and what a member reads of it. What a leg may
// rest on, what it has earned and what became of it; the strength that follows and what would change it; the chains
// between questions; every read of a question, its history and what rests on it; and the record's flag on one.
//
// The question itself, as it is kept and written, is `slice/inquiry`'s, and the acts on its evidence are
// `slice/citing`'s. For now this contract has its own declaration, start and handle, and passes the rest on from
// `slice/inquiry`: each of those items is declared, explained, bound and provided in that package, and this one keeps
// nothing. Whoever needs one of them takes it from here, and gives it this package's handle.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Capturing } from "@civicsmith/intake-capture";
import type { Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import type { ContributeReader, PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold, DimensionsReader } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Contents } from "@civicsmith/slice-content";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { Publication } from "@civicsmith/slice-publication";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import { QUESTION_READING_PACKAGE as QUESTION_READING_PACKAGEImpl } from "./src/declare.ts";
import { QUESTION_READING_READINGS as QUESTION_READING_READINGSImpl } from "./src/readings.ts";
import { startQuestionReading as startQuestionReadingImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `slice/inquiry`'s. */
export const QUESTION_READING_PACKAGE: PackageDeclaration<MeaningScope> = QUESTION_READING_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const QUESTION_READING_READINGS: OwnerReadings = QUESTION_READING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that read a question or ask what one is worth.
 *  For now it is inquiry's own. */
export type QuestionReading = Inquiries;

/** What this package is given at startup: its store handle; its holds on ops, on the scheduler and, for reading, on the
 *  record; its hold on the registry of dimensions, with that registry's reader; inquiry's handle, by which the items
 *  below are served for now; the handles of the packages whose records a leg rests on or is judged by; authority's
 *  readers of what may be told of a project and of who may contribute; the team's jurisdiction, in whose zone a day is
 *  read; the clock and the randomness; and the scheduler's own context, admitted by the composition root once the whole
 *  Durable Object is started. It registers no dimension with its hold yet: the question's is inquiry's. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type QuestionReadingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly dimension: DimensionHold;
  readonly dimensions: DimensionsReader;
  readonly inquiries: Inquiries;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly sources: Sources;
  readonly publication: Publication;
  readonly entities: Entities;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly analysis: Analysis;
  readonly fence: ProjectFence;
  readonly position: PositionReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** Takes what this package is given, and returns its handle, which is inquiry's own, since every item passed on here
 *  reads what inquiry keeps. It registers nothing, provides no op and refuses nothing. Called once by the composition
 *  root, at startup, after `slice/inquiry` and before `slice/citing`; the root then gives the readers at the end of
 *  this contract to the packages that ask for them. */
export const startQuestionReading: (start: QuestionReadingStart) => Outcome<QuestionReading, never> =
  startQuestionReadingImpl;

// ---- a page of an answer ----

export type { InquiryPage, PositionMalformed } from "@civicsmith/slice-inquiry";
export { INQUIRY_PAGE_MAX } from "@civicsmith/slice-inquiry";

// ---- what a leg may rest on ----

export type {
  AcceptanceAbsent,
  BearingUnsaid,
  CircleFound,
  ConnectionUnderived,
  LegUncitable,
  LegUnknown,
  LettersRefused,
  LettersStated,
  LetterUnearned,
  RestsAsked,
  TargetLimited,
  TargetRefused,
  TargetRetired,
  TargetUnknown,
} from "@civicsmith/slice-inquiry";

// ---- hunches as they stand ----

export type { HunchClearedShown, HunchHeld } from "@civicsmith/slice-inquiry";
export { hunchesToClear } from "@civicsmith/slice-inquiry";

// ---- legs grouped, as asked ----

export type { GroundAsked, GroupingRefused, LegTwiceGrouped } from "@civicsmith/slice-inquiry";

// ---- a leg as it is read ----

export type {
  BasisShown,
  ConnectedThrough,
  Earning,
  GroundShown,
  LegCondition,
  LegConditionCode,
  LegMove,
  LegShown,
} from "@civicsmith/slice-inquiry";

// ---- reading strength ----

export type {
  AxisShown,
  LegReadingShown,
  OriginsShown,
  SetShown,
  StrengthShown,
  StructureUnstated,
} from "@civicsmith/slice-inquiry";
export { strengthOf, whatIf } from "@civicsmith/slice-inquiry";

// ---- a question's own conclusion ----

export type { OwnConclusion } from "@civicsmith/slice-inquiry";

// ---- projects that draw on a question ----

export type { DrawingShown } from "@civicsmith/slice-inquiry";
export { drawingsOf } from "@civicsmith/slice-inquiry";

// ---- reading questions ----

export type { QuestionAct, QuestionListed, QuestionShown, RestingLeg } from "@civicsmith/slice-inquiry";
export { INQUIRY_FIND_FIELDS, questionHistory, questions, readQuestion, restingOn } from "@civicsmith/slice-inquiry";

// ---- for the packages above ----

export type { BasisHeld, Chain, ChainAsked, FindingResolved } from "@civicsmith/slice-inquiry";
export { basesHeld, chainOf } from "@civicsmith/slice-inquiry";

// ---- the record's flag on a question ----

export type { FlagEvent, FlagMoved, FlagStamp, QuestionFlag } from "@civicsmith/slice-inquiry";
export { flagOf, settleFlag } from "@civicsmith/slice-inquiry";

// ---- the slots, and the readers others ask for ----

export type { AcceptedFinding, AcceptedFindingReader, AcceptedFindingsRegistered } from "@civicsmith/slice-inquiry";
export {
  citedReader,
  purposeWordsReader,
  questionCheck,
  registerAcceptedFindings,
  restingReader,
} from "@civicsmith/slice-inquiry";
