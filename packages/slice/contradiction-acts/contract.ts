// The contract of `slice/contradiction-acts`: what is done with two assertions that may conflict. Which pairs are put side
// by side, how a pair is judged, what an AI must have shown before its judgments and recommendations count, and every
// act by which a member decides a candidate or explores it as a question.
//
// What a candidate is, how it stands, its marks and what a case must disclose of it are `slice/contradiction`'s. For now
// this contract has its own declaration, readings, start and handle, and passes the rest on from there: each of those
// items is declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of
// them takes it from here, and gives it this package's handle.

import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ContributeReader, PositionReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, MeaningScope, OwnerReadings, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { Contents } from "@civicsmith/slice-content";
import type { Contradictions } from "@civicsmith/slice-contradiction";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import { CONTRADICTION_ACTS_PACKAGE as CONTRADICTION_ACTS_PACKAGEImpl } from "./src/declare.ts";
import { CONTRADICTION_ACTS_READINGS as CONTRADICTION_ACTS_READINGSImpl } from "./src/readings.ts";
import { startContradictionActs as startContradictionActsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `slice/contradiction`'s. */
export const CONTRADICTION_ACTS_PACKAGE: PackageDeclaration<MeaningScope> = CONTRADICTION_ACTS_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTRADICTION_ACTS_READINGS: OwnerReadings = CONTRADICTION_ACTS_READINGSImpl;

export { CONTRADICTION_REBUILD } from "@civicsmith/slice-contradiction";

/** This package's handle, given by the composition root to the packages that depend on this one. For now it is
 *  contradiction's own. */
export type ContradictionActs = Contradictions;

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; the handle of
 *  `slice/contradiction`, by which the items below are served for now; the handles of the packages that tell what pairs
 *  are formed from, or by which what shows a difference is found; authority's readers of who may contribute and of where
 *  a member stands in a project; the scheduler's own context, admitted by the composition root once the whole Durable
 *  Object is started; and the clock. The holds on the work kernel bound with `CONTRADICTION_WORK`, on the items bound
 *  with `CONTRADICTION_ITEMS`, and on the questions a candidate is taken up as are given to `slice/contradiction` alone,
 *  which receives that work, makes those items and opens those questions until this package's code is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContradictionActsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly contradictions: Contradictions;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly entities: Entities;
  readonly money: Money;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
};

/** Takes what this package is given, and returns its handle, which is contradiction's own, since every item passed on
 *  here reads and changes what contradiction keeps. It registers nothing, provides no op and refuses nothing. Called
 *  once by the composition root, at startup, after `slice/contradiction`. */
export const startContradictionActs: (start: ContradictionActsStart) => Outcome<ContradictionActs, never> =
  startContradictionActsImpl;

// ---- pairing ----

export type { JudgedNoConflict, KeyReport, Pair } from "@civicsmith/slice-contradiction";
export { KEYS_AWAITING_TEST, PAIRING_KEYS, PAIRS_MAX, pairsToCompare } from "@civicsmith/slice-contradiction";

// ---- judging a pair ----

export type {
  JudgedSide,
  JudgeUntested,
  JudgmentProposal,
  LabelMisplaced,
  PairAsked,
  PairsOver,
  PairToJudge,
  PairUnformed,
  QuoteAbsent,
} from "@civicsmith/slice-contradiction";
export {
  askForJudgments,
  flagCandidate,
  JUDGMENT_WORK,
  MACHINE_INSTRUCTIONS,
  pairsToJudge,
  proposeJudgment,
} from "@civicsmith/slice-contradiction";

// ---- whether the machine's work is measured ----

export type { Measured, MeasuredReader, MeasuredRegistered } from "@civicsmith/slice-contradiction";
export { FALSE_CONFLICTS_MAX, RESPECTS_NAMED_MIN, registerMeasured } from "@civicsmith/slice-contradiction";

// ---- what the machine recommends ----

export type { RecommendationProposal, RecommendationUnknown, RespectTaken } from "@civicsmith/slice-contradiction";
export {
  askForRespects,
  CONTRADICTION_WORK,
  howJudgmentsFared,
  openRecommendations,
  RECOMMENDATION_WORK,
  recommendRespects,
  setAsideRecommendation,
} from "@civicsmith/slice-contradiction";

// ---- what a member does with a candidate ----

export type {
  CandidateClosed,
  CandidateTakenUp,
  EvidenceAsked,
  KindUnfit,
  LegShowsNothing,
  NotAContradiction,
  NotALead,
  NothingToReopen,
  NotPlurality,
  NotStanding,
  NoWrongSide,
  OnlyALead,
  RealInTheRecord,
  RespectLookedInto,
  RespectUnknown,
  ShowsNothing,
  SideNotHeld,
  SideUncitable,
  TurnedOut,
  WordsMissing,
} from "@civicsmith/slice-contradiction";
export {
  concludeCandidate,
  contradictionQuestion,
  dismissLead,
  exploreRespect,
  reopenCandidate,
  sayHowTheyDiffer,
  sayNoDifference,
  sayOneIsWrong,
  takeUpCandidate,
} from "@civicsmith/slice-contradiction";

// ---- what members are told ----

export type { CandidateCode } from "@civicsmith/slice-contradiction";
export { CONTRADICTION_ITEMS } from "@civicsmith/slice-contradiction";
