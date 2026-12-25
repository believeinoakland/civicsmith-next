// The contract of `substrate/money-sums`: money facts taken together for a question. Whether facts may be added, refusing
// across axes by name; two readings reconciled by naming what differs; what was committed and paid on a contract, and a
// debt's schedule; checks of amounts over one contract or one declared flow; and detectors, whose results reach members
// only as "Noticed".
//
// A money fact, what its source says of it, and its place in a trail or an attribution are `substrate/money`'s. For now
// this contract has its own declaration, readings, start and handle, and passes the rest on from there: each of those
// items is declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of
// them takes it from here, and gives it this package's handle.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, MeaningScope, OwnerReadings, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money, TeamFiscalYearReader } from "@civicsmith/substrate-money";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import { MONEY_SUMS_PACKAGE as MONEY_SUMS_PACKAGEImpl } from "./src/declare.ts";
import { MONEY_SUMS_READINGS as MONEY_SUMS_READINGSImpl } from "./src/readings.ts";
import { startMoneySums as startMoneySumsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `substrate/money`'s. */
export const MONEY_SUMS_PACKAGE: PackageDeclaration<MeaningScope> = MONEY_SUMS_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const MONEY_SUMS_READINGS: OwnerReadings = MONEY_SUMS_READINGSImpl;

/** This package's handle, given by the composition root to the packages that read detectors' results, and through which
 *  the slot below is filled. For now it is money's own. */
export type MoneySums = Money;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of money, by which the items below are served for now, and of entities, time and traverse; the jurisdiction reader;
 *  the team's fiscal-year reader, the same that money is given; the contribute reader; and the clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type MoneySumsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly money: Money;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly fiscalYear: TeamFiscalYearReader;
  readonly contribute: ContributeReader;
  readonly clock: Clock;
};

/** Takes what this package is given, and returns its handle, which is money's own, since every item passed on here reads
 *  and changes what money keeps. It registers nothing, provides no op and refuses nothing: money provides the ops below
 *  and runs the detectors. Called once by the composition root, at startup, after `startMoney`. */
export const startMoneySums: (start: MoneySumsStart) => Outcome<MoneySums, never> = startMoneySumsImpl;

// ---- the slot, and what is offered to the slots of other packages ----

export { contractMoneyReader, registerPositionReader } from "@civicsmith/substrate-money";

// ---- totals and reconciling ----

export type { FactsOver, ReconcileDimension, Reconciled, SumAxis, Summable } from "@civicsmith/substrate-money";
export { reconcile, summable } from "@civicsmith/substrate-money";

// ---- what an act is given ----

export type { CitesAsked, ConditionAsked, ParameterAsked, PopulationAsked } from "@civicsmith/substrate-money";

// ---- amount checks ----

export type {
  AmountCheck,
  AmountCheckName,
  AmountCheckUndetermined,
  CheckParameter,
  InstanceUnknown,
  Noticed,
  ParameterUnknown,
} from "@civicsmith/substrate-money";
export { contractChecks, flowChecks, stateCheckParameter } from "@civicsmith/substrate-money";

// ---- detectors ----

export type {
  Detector,
  DetectorId,
  DetectorUnknown,
  GateMalformed,
  NotAContributor,
  NotAnAdministrator,
  Population,
  PopulationRefused,
  PositionsUnreadable,
  RecipeMalformed,
} from "@civicsmith/substrate-money";
export {
  defineDetector,
  detectorNoticedBy,
  detectorResults,
  detectors,
  recordDetectorGate,
  switchDetector,
} from "@civicsmith/substrate-money";
