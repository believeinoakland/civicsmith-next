// The contract of `substrate/calendar`: what is due, expected or late. Declared flows, their stages and how often one
// was met late; due dates and the rules they are counted by; members' confirmation of the local calendar and offices;
// bodies' recurrences and the meetings they lead one to expect; and what came overdue.
//
// What happened, and when, is `substrate/time`'s: dated facts, events, their order and the timeline. For now this
// package declares itself and is started, and has nothing of its own beyond that: every other item is passed on from
// `substrate/time`, where it is declared, explained and bound, and where what it holds is kept. Whoever needs one of
// these items takes it from here, by this package's own handle.

import type { DimensionHold } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, MeaningScope, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import { CALENDAR_PACKAGE as CALENDAR_PACKAGE_DECLARED } from "./src/declare.ts";
import { startCalendar as startCalendarImpl } from "./src/start.ts";

// ---- binding ----

/** What calendar declares to the store and to ops: its name, the meaning scope and its dependencies. It has no table
 *  and no id kind yet: what the items below hold is in `substrate/time`'s. */
export const CALENDAR_PACKAGE: PackageDeclaration<MeaningScope> = CALENDAR_PACKAGE_DECLARED;

/** Calendar's handle: given by the composition root to the packages that depend on calendar, and through which the
 *  slots below are filled. For now it is `substrate/time`'s own. */
export type Calendar = Time;

/** What calendar is given at startup: its store handle; its holds on ops, the dimension registry, the record and the
 *  scheduler; the handles of entities, time and traverse; the jurisdiction reader; and the clock. */
export type CalendarStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what calendar is given, and returns the handle, or refuses. It registers nothing and provides no op yet, so
 *  it refuses nothing: `substrate/time`'s `startTime` does both for the items below. Called once, at startup, after
 *  `startTime`. */
export const startCalendar: (
  start: CalendarStart,
) => Outcome<
  Calendar,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startCalendarImpl;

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
