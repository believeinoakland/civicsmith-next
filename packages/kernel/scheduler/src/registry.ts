// Making the scheduler, binding a package to it, and the registry its consumers join.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import {
  type Clock,
  type HeadScope,
  type PackageDeclaration,
  type PackageName,
  type PackageStore,
  parsePackageName,
  type SchedulerMemoryHeld,
  schedulerMemory,
} from "@civicsmith/kernel-store";
import type {
  AlarmHost,
  BudgetMalformed,
  ConsumerDescription,
  ConsumerName,
  ConsumerNameMalformed,
  ConsumerNameTaken,
  ConsumerSpec,
  Phase,
  PhaseMalformed,
  RegistryClosed,
  Scheduler,
  SchedulerHold,
  SchedulerPackageBound,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { Hold, SchedulerState } from "./state.ts";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`scheduler: ${name} is not a package's name`);
  return parsed.value;
}

// canon:hjt309 — The scheduler keeps no table of its own, raises no item for members, and holds no notification kind
export const SCHEDULER_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: named("@civicsmith/kernel-scheduler"),
  scope: "head",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
  ]),
});

// canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
// canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
export function createScheduler(
  ops: PackageOps,
  credential: unknown,
  clock: Clock,
  alarm: AlarmHost,
  store: PackageStore,
  budgetMilliseconds: number,
): Outcome<Scheduler, BudgetMalformed | SchedulerMemoryHeld, { readonly heldBy?: PackageName }> {
  if (!Number.isSafeInteger(budgetMilliseconds) || budgetMilliseconds <= 0) return refuse("budget_malformed");
  const memory = schedulerMemory(store);
  if (!memory.ok) return memory;
  const state = new SchedulerState(ops, credential, clock, alarm, memory.value, budgetMilliseconds);
  return accept(state as unknown as Scheduler);
}

// canon:ef105m — One alarm; each registration names its scope
export function bindSchedulerPackage(
  scheduler: Scheduler,
  declaration: PackageDeclaration,
): Outcome<SchedulerHold, SchedulerPackageBound> {
  const state = SchedulerState.of(scheduler);
  if (state.packages.has(declaration.name)) return refuse("scheduler_package_bound");
  const hold = new Hold(state, declaration);
  state.packages.set(declaration.name, hold);
  return accept(hold as unknown as SchedulerHold);
}

// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
export function parsePhase(value: unknown): Outcome<Phase, PhaseMalformed> {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? accept(value as Phase)
    : refuse("phase_malformed");
}

const CONSUMER_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// canon:4ec1yr — Every consumer registers, and order is kept by declared phase
// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
// canon:ef105m — One alarm; each registration names its scope
export function registerConsumer(
  hold: SchedulerHold,
  consumer: ConsumerSpec,
): Outcome<
  ConsumerName,
  ConsumerNameMalformed | ConsumerNameTaken | RegistryClosed,
  { readonly heldBy?: PackageName }
> {
  const { scheduler, declaration } = Hold.of(hold);
  if (scheduler.closed) return refuse("registry_closed");
  if (typeof consumer.name !== "string" || !CONSUMER_NAME.test(consumer.name)) {
    return refuse("consumer_name_malformed");
  }
  const taken = scheduler.consumers.get(consumer.name);
  if (taken !== undefined) return refuse("consumer_name_taken", { heldBy: taken.owner });
  // A phase is made only by `parsePhase`; one cast from a number is the caller's defect.
  if (parsePhase(consumer.phase).ok === false) throw new TypeError("scheduler: a phase is made only by parsePhase");
  const name = consumer.name as ConsumerName;
  scheduler.consumers.set(name, {
    name,
    owner: declaration.name,
    scope: declaration.scope,
    phase: consumer.phase,
    spec: consumer,
  });
  return accept(name);
}

// canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
// canon:m7q03v — What hangs on the alarm
export function registry(scheduler: Scheduler): readonly ConsumerDescription[] {
  return Object.freeze(
    SchedulerState.of(scheduler)
      .ordered()
      .map(({ name, owner, phase, scope }) => Object.freeze({ name, owner, phase, scope })),
  );
}
