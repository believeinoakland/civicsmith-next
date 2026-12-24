// The contract of `substrate/calendar`: what is due, expected or late. Declared flows, their stages and how often one
// was met late; due dates and the rules they are counted by; members' confirmation of the local calendar and offices;
// bodies' recurrences and the meetings they lead one to expect; and what came overdue.
//
// What happened, and when, is `substrate/time`'s: dated facts, events, their order and the timeline. For now this
// contract only passes items on from `substrate/time`: each is declared, explained, bound and started in that package,
// and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Time as Calendar } from "@civicsmith/substrate-time";

// ---- the slots time declares ----

export type { InForce, InForceResolver, LiveDeadline, LiveDeadlineSource } from "@civicsmith/substrate-time";
export { registerGoverningLines, registerInForceResolver, registerLiveDeadlines } from "@civicsmith/substrate-time";

// ---- progressions ----

export type {
  BasisMissing,
  Decision,
  Definition,
  DefinitionBasis,
  DocumentNotInUse,
  Instance,
  ProgressionKey,
  ProgressionUnknown,
  Stage,
  StageFull,
  StageHolds,
  StageReading,
  StageRequired,
  StagesMalformed,
  StageTiming,
  StageUndetermined,
  StageUnknown,
  VersionNotCurrent,
} from "@civicsmith/substrate-time";
export {
  decideQuestion,
  declareProgression,
  dischargeStage,
  instancesFor,
  placeInStage,
  readInstance,
  readProgression,
} from "@civicsmith/substrate-time";

// ---- how often a stage was met late ----

export type { LateStageAsked, LateStageCase, LateStageCount, LateStageMeasure } from "@civicsmith/substrate-time";
export { LATE_STAGE, lateStage } from "@civicsmith/substrate-time";

// ---- due dates ----

export type { DueAsk, DueDate, NothingOwed, RuleUnknown, Venue, VenueUnknown } from "@civicsmith/substrate-time";
export { dueDate, proposeDeadline } from "@civicsmith/substrate-time";

// ---- local facts ----

export type {
  DeadlinesRead,
  FactUnknown,
  FactValueRefused,
  LocalFact,
  LocalFactAct,
  LocalFactPath,
  RuleDue,
} from "@civicsmith/substrate-time";
export { actOnLocalFact, factsDue, localFact, rulesDue } from "@civicsmith/substrate-time";

// ---- a body's recurrence ----

export type {
  ExpectedMeetings,
  MeetingSight,
  Recurrence,
  RecurrenceId,
  RecurrenceMalformed,
  RecurrenceUnknown,
} from "@civicsmith/substrate-time";
export { expectedMeetings, holdRecurrence, withdrawRecurrence } from "@civicsmith/substrate-time";

// ---- the overdue scan's output ----

export type {
  OverdueDerivation,
  OverduePosition,
  OverdueRaised,
  SuccessorOverdueCode,
} from "@civicsmith/substrate-time";
export { overdueRaised, registerTimeItems, TIME_ITEMS } from "@civicsmith/substrate-time";
