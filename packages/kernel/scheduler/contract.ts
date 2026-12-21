// The contract of `kernel/scheduler`: the one alarm, the registry its consumers join, and the firing that runs them.
// The scheduler imports none of its consumers: each owner registers its own consumer through its hold, stating its
// wake, its due, its phase and its work. It keeps no table and holds no cadence.

import type { Branded, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { AdmissionUnready, CallContext, ForeignCode, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Clock,
  HeadScope,
  PackageDeclaration,
  PackageName,
  PackageStore,
  SchedulerMemoryHeld,
  Scope,
} from "@civicsmith/kernel-store";
import {
  arm as armImpl,
  heal as healImpl,
  health as healthImpl,
  start as startImpl,
  watch as watchImpl,
} from "./src/alarm.ts";
import { fire as fireImpl } from "./src/firing.ts";
import {
  bindSchedulerPackage as bindSchedulerPackageImpl,
  createScheduler as createSchedulerImpl,
  parsePhase as parsePhaseImpl,
  registerConsumer as registerConsumerImpl,
  registry as registryImpl,
  SCHEDULER_PACKAGE as SCHEDULER_PACKAGEImpl,
} from "./src/registry.ts";

// ---- what the scheduler is given ----

/** The runtime's one alarm on the storage object the instance runs in, given by the composition root, which alone
 *  reaches the runtime's bindings. Instants are milliseconds since the epoch. */
// canon:g6ht20 — Alarm
export interface AlarmHost {
  /** Returns the instant the alarm is set for, or `null` when none is set. */
  get(): Promise<number | null>;
  /** Sets the alarm to the instant given, replacing any set. */
  set(at: number): Promise<void>;
  /** Deletes the alarm; an idle instance holds none. */
  remove(): Promise<void>;
}

// ---- the scheduler and a package's hold ----

/** What the scheduler declares to ops: its name, the head scope, no tables, and its dependencies. The composition root
 *  binds it to ops, whose hold `createScheduler` takes. */
// canon:hjt309 — The scheduler keeps no table of its own, raises no item for members, and holds no notification kind
export const SCHEDULER_PACKAGE: PackageDeclaration<HeadScope> = SCHEDULER_PACKAGEImpl;

/** The scheduler: the registry, the alarm and the firing. Held by the composition root alone, which calls `start`,
 *  `fire`, `watch` and `heal` on it. */
export type Scheduler = Branded<object, "Scheduler">;

/** The budget given is not a positive whole number of milliseconds. */
export type BudgetMalformed = "budget_malformed";

/** Takes the scheduler's own ops hold, the credential the composition root gives it (as presented, from outside; it
 *  is resolved by ops to the scheduler's class), the clock, the alarm, the scheduler's own store handle and a firing's
 *  time budget in milliseconds, and returns a scheduler with an empty registry; or refuses. It takes what it remembers
 *  between firings from the handle (the store's `schedulerMemory`), one value beside the alarm, and re-derives its
 *  state from that value at the start of every run, never trusting its own memory of it; the store's refusal, when
 *  another package already holds that value, is passed on with its detail. It sets and runs nothing. */
// canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
// canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
// canon:8eyzpk — What the scheduler remembers between firings is re-derived from storage at every run
export const createScheduler: (
  ops: PackageOps,
  credential: unknown,
  clock: Clock,
  alarm: AlarmHost,
  store: PackageStore,
  budgetMilliseconds: number,
) => Outcome<Scheduler, BudgetMalformed | SchedulerMemoryHeld, { readonly heldBy?: PackageName }> = createSchedulerImpl;

/** A package's hold on the scheduler: it registers that package's consumers and arms the alarm for them. Held by that
 *  package alone. */
export type SchedulerHold = Branded<object, "SchedulerHold">;

/** A package of that name is already bound to the scheduler. */
export type SchedulerPackageBound = "scheduler_package_bound";

/** Takes the scheduler and a package's declaration (the same value the store binds), and returns the package's hold,
 *  or refuses. The scope every consumer registered through the hold names is the declaration's. Called once per
 *  package by the composition root, at startup. */
// canon:ef105m — One alarm; each registration names its scope
export const bindSchedulerPackage: (
  scheduler: Scheduler,
  declaration: PackageDeclaration,
) => Outcome<SchedulerHold, SchedulerPackageBound> = bindSchedulerPackageImpl;

// ---- a consumer ----

/** A consumer's name: lower-case words of `[a-z0-9]` joined by hyphens, unique in the registry. Made only by
 *  `registerConsumer`. */
// canon:887rjt — Consumer
export type ConsumerName = Branded<string, "ConsumerName">;

/** A consumer's phase: a whole number from 0. The registry is ordered by phase, then by name. Made by `parsePhase`. */
// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
export type Phase = Branded<number, "Phase">;

/** A value given as a phase is not a whole number from 0. */
export type PhaseMalformed = "phase_malformed";

/** Takes a value and returns it as a phase, or refuses it. */
export const parsePhase: (value: unknown) => Outcome<Phase, PhaseMalformed> = parsePhaseImpl;

/** The consumer is due at every firing: it is cheap and does nothing on an empty subject. */
// canon:fgp5z2 — A firing, step by step
export type EveryFiring = "every_firing";

/** How long after a firing's moment a consumer's due instant may fall and the consumer still be due at that firing:
 *  an alarm may fire a little early. */
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
export const DUE_GRACE_MILLISECONDS: 250 = 250;

/** What a consumer's run reports: whether it ended any of its rows. A run that ended rows is not held, even when its
 *  wake did not advance. */
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
export type ConsumerRun = { readonly endedRows: boolean };

/** A consumer as its owner registers it: its name; its phase; its wake, the instant it next wants the alarm or `null`
 *  for none; its due, the instant from which it should run, or every firing, or `null` when not due; its work, given
 *  the scheduler's call context and the instant its own work began; and whether it holds itself, keeping its own rule
 *  for a wake that does not advance in place of the scheduler's. Wake and due are asked afresh from the owner's
 *  durable state each time; every cadence, batch size and delay they encode is the owner's. */
// canon:mx4jbd — A consumer declares when it wakes, whether it is due, and what to do; the work is its owner's
// canon:cfey59 — Every consumer states its own due; the scheduler supplies none
// canon:xpmx3r — Every cadence, batch size and delay belongs to the consumer's owner
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:3sp61h — The scheduler tells each consumer the instant its own work began, and records it
export type ConsumerSpec = {
  readonly name: string;
  readonly phase: Phase;
  readonly wake: (now: Instant) => Instant | null;
  readonly due: (now: Instant) => Instant | EveryFiring | null;
  readonly run: (ctx: CallContext, began: Instant) => Promise<ConsumerRun>;
  readonly holdsItself: boolean;
};

/** The name is not lower-case words of `[a-z0-9]` joined by hyphens. */
export type ConsumerNameMalformed = "consumer_name_malformed";
/** A consumer of that name is already registered; the detail names its owner. */
// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
export type ConsumerNameTaken = "consumer_name_taken";
/** The scheduler has started: a consumer registers only at start, before `start` is called. */
// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
export type RegistryClosed = "registry_closed";

/** Takes a package's hold and a consumer, and registers the consumer under that package, naming the package's scope;
 *  returns its name, or refuses. Called once per consumer at startup. */
// canon:4ec1yr — Every consumer registers, and order is kept by declared phase
// canon:ef105m — One alarm; each registration names its scope
export const registerConsumer: (
  hold: SchedulerHold,
  consumer: ConsumerSpec,
) => Outcome<
  ConsumerName,
  ConsumerNameMalformed | ConsumerNameTaken | RegistryClosed,
  { readonly heldBy?: PackageName }
> = registerConsumerImpl;

/** A registered consumer as the registry lists it: its name, its owner, its phase and the scope its work belongs to. */
// canon:ef105m — One alarm; each registration names its scope
export type ConsumerDescription = {
  readonly name: ConsumerName;
  readonly owner: PackageName;
  readonly phase: Phase;
  readonly scope: Scope;
};

/** Takes the scheduler and returns every registered consumer in registry order: by phase, then by name. The registry is
 *  the authority on what hangs on the alarm. */
// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
// canon:m7q03v — What hangs on the alarm
export const registry: (scheduler: Scheduler) => readonly ConsumerDescription[] = registryImpl;

// ---- reconciling and arming ----

/** Takes the scheduler, closes its registry, re-derives what it remembers from its memory, releases every held
 *  consumer, and reconciles: asks every consumer's wake afresh and sets the alarm to the earliest, or deletes it when
 *  none wants one. Returns the instant the alarm is set for, or `null`. Called by the composition root at every start
 *  of the instance; it runs no consumer's work. */
// canon:446hnh — At a start the instance reconciles the alarm from durable state
// canon:ah7f0t — Reconcile
// canon:2nt1gv — A reconcile weighs every consumer's wake, not only those that just ran
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export const start: (scheduler: Scheduler) => Promise<Instant | null> = startImpl;

/** Takes a package's hold, asks the wakes of that package's consumers afresh, releases those of them that are held,
 *  and sets the alarm to the earliest of them when it is earlier than the alarm set, or when none is set or the one set
 *  is spent (one the platform no longer runs); it never moves a live alarm later, and runs and writes no consumer's
 *  work. Called by an owner after an act that created work
 *  for its consumer. Made inside a firing, it weighs no wake and changes nothing: the firing's own reconcile weighs
 *  every wake. Returns the instant the alarm is set for, or `null`. */
// canon:h8yhzs — Arming the alarm
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
// canon:wmgaph — Arming only schedules: it may pull the alarm earlier, never later, and runs and writes nothing
// canon:wc98ny — While a firing runs, the alarm is never read or set in the past
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
export const arm: (hold: SchedulerHold) => Promise<Instant | null> = armImpl;

// ---- a firing ----

/** What a firing did: the moment it began; the consumers that ran, in order; those that threw, each under its own
 *  name; those held because their wake did not advance and is already past; those whose call outlasted the budget and
 *  is still in flight; whether the budget ran out before every due consumer started; the code the scheduler's own
 *  admission was refused with, when it was and so no consumer ran; and the instant the alarm was set for at the end,
 *  or `null` when it was deleted. */
// canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
export type FiringReport = {
  readonly began: Instant;
  readonly ran: readonly ConsumerName[];
  readonly threw: readonly ConsumerName[];
  readonly held: readonly ConsumerName[];
  readonly inFlight: readonly ConsumerName[];
  readonly budgetSpent: boolean;
  readonly admission: AdmissionUnready | ForeignCode | null;
  readonly next: Instant | null;
};

/** Takes the scheduler and runs one firing: makes the scheduler's call context through ops from its credential; asks
 *  every consumer whether it is due at the firing's moment plus the grace; runs the due ones in registry order, from
 *  the consumer after the last one the previous firing ran, each within what is left of the budget, telling each the
 *  instant its work began; never starts a consumer whose earlier call is still in flight, and takes that call's result
 *  when it settles; reports a consumer that throws and goes on; holds a consumer whose wake did not advance and is
 *  already past, unless it ended rows or holds itself; and then sets the alarm outright to the earliest wake any
 *  consumer not held wants, or deletes it. A held consumer's wake is left out of every reconcile, so it cannot keep the
 *  alarm firing; it is released when its wake changes, at an arming made outside a firing, and at a start. A firing
 *  whose own admission is refused runs no consumer, sets the alarm only to a wake still to come, and does not count as
 *  completed, so the refusal cannot keep the alarm firing and the watchdog sees the stall. A firing run again, or cut
 *  and restarted, leaves the same result. Called by the composition root when the alarm fires. */
// canon:06a5jy — Firing
// canon:mgrwrm — Due
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
// canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
// canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
// canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
// canon:wc98ny — While a firing runs, the alarm is never read or set in the past
// canon:3sp61h — The scheduler tells each consumer the instant its own work began, and records it
// canon:dvbx9r — A firing is idempotent on re-entry
// canon:fgp5z2 — A firing, step by step
export const fire: (scheduler: Scheduler) => Promise<FiringReport> = fireImpl;

// ---- keeping the alarm alive ----

/** What the watchdog did: whether it re-armed the alarm. */
export type WatchReport = { readonly rearmed: boolean };

/** Takes the scheduler and checks that the alarm is alive: records that the watchdog ran, and re-arms the alarm only
 *  when none is set, when the alarm is spent, or when work is owed and no firing has completed for two cycles. It runs
 *  no consumer's work and reads no consumer's data, and is harmless repeated or late. Called by the composition root
 *  from the one fixed-interval trigger. */
// canon:p1ge9z — Owed work never runs on a fixed-interval trigger; the one allowed is a watchdog that runs no work
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export const watch: (scheduler: Scheduler) => Promise<WatchReport> = watchImpl;

/** Takes the scheduler and, at most once in five seconds, heals a missing or spent alarm, and arms the alarm when a
 *  consumer's wake that has already come is earlier than the alarm set. Returns the instant the alarm is set for, or
 *  `null`. Called by the composition root on any request that reaches the instance. */
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export const heal: (scheduler: Scheduler) => Promise<Instant | null> = healImpl;

/** Whether the scheduler is healthy: whether work is owed with no firing completed in two cycles, and the instant the
 *  last firing completed (or `null`). A signal for operating the instance, logged and never shown to anyone. */
export type Health = { readonly stalled: boolean; readonly lastCompleted: Instant | null };

/** Takes the scheduler and returns its health, read from its memory. */
// canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
export const health: (scheduler: Scheduler) => Promise<Health> = healthImpl;
