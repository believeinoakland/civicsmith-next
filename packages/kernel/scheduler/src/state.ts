// The scheduler at run time: what the composition root gave it, its registry, the packages bound to it, and the calls
// of this instance that outlasted a firing's budget.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageDeclaration, PackageName, SchedulerMemory, Scope } from "@civicsmith/kernel-store";
import type { AlarmHost, ConsumerName, ConsumerRun, ConsumerSpec, Phase } from "../contract.ts";
import { epochOf } from "./time.ts";

/** A registered consumer: its spec, its owner and the scope its work belongs to. */
export type Consumer = {
  readonly name: ConsumerName;
  readonly owner: PackageName;
  readonly scope: Scope;
  readonly phase: Phase;
  readonly spec: ConsumerSpec;
};

/** A consumer's call that outlasted a firing's budget: the promise of this instance running it, the instant it began,
 *  the wake asked before it began, and, once it settles, its outcome and the arming its settling made. */
export type LateCall = {
  readonly began: number;
  readonly wakeBefore: number | null;
  readonly running: Promise<ConsumerRun>;
  settled: { readonly ran: ConsumerRun } | { readonly threw: true } | null;
  armed: Promise<void> | null;
};

/** The scheduler at run time. Everything it holds lives as long as the composition root holds it, which is one start
 *  of the instance; what must outlive that is in its memory. */
export class SchedulerState {
  readonly ops: PackageOps;
  readonly credential: unknown;
  readonly clock: Clock;
  readonly alarm: AlarmHost;
  readonly memory: SchedulerMemory;
  readonly budget: number;
  readonly packages = new Map<PackageName, Hold>();
  readonly consumers = new Map<string, Consumer>();
  /** The calls of this instance that outlasted a firing's budget and whose result no firing has taken yet. A call is
   *  a promise of this instance, so a new instance starts with none: the call died with the one that made it. */
  readonly late = new Map<string, LateCall>();
  closed = false;
  /** The firing running now in this instance, if any; a firing asked for meanwhile runs after it. */
  firing: Promise<unknown> | null = null;
  /** When `heal` last looked at the alarm in this instance; it looks at most once in five seconds. */
  lastHeal: number | null = null;

  constructor(
    ops: PackageOps,
    credential: unknown,
    clock: Clock,
    alarm: AlarmHost,
    memory: SchedulerMemory,
    budget: number,
  ) {
    this.ops = ops;
    this.credential = credential;
    this.clock = clock;
    this.alarm = alarm;
    this.memory = memory;
    this.budget = budget;
  }

  /** Returns the value as a scheduler, or throws: one not made by `createScheduler` is a defect. */
  static of(value: unknown): SchedulerState {
    if (value instanceof SchedulerState) return value;
    throw new TypeError("scheduler: a scheduler is made only by createScheduler");
  }

  /** The registry in its order: by phase, then by name. */
  // canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
  ordered(): Consumer[] {
    return [...this.consumers.values()].sort(
      (a, b) => a.phase - b.phase || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
    );
  }

  /** Whether the consumer's call of this instance is still running. */
  running(name: string): boolean {
    const call = this.late.get(name);
    return call !== undefined && call.settled === null;
  }

  now(): number {
    return this.clock.now();
  }
}

/** A package's hold at run time: the scheduler and the package's declaration. */
export class Hold {
  readonly scheduler: SchedulerState;
  readonly declaration: PackageDeclaration;

  constructor(scheduler: SchedulerState, declaration: PackageDeclaration) {
    this.scheduler = scheduler;
    this.declaration = declaration;
    Object.freeze(this);
  }

  /** Returns the value as a package's hold, or throws: one not made by `bindSchedulerPackage` is a defect. */
  static of(value: unknown): Hold {
    if (value instanceof Hold) return value;
    throw new TypeError("scheduler: a package's hold is made only by bindSchedulerPackage");
  }
}

/** A consumer's wake asked now, in milliseconds, or `null` for none. A wake that throws is the owner's defect; it is
 *  read as none so one owner cannot keep every other consumer's wake from the alarm, and is reported by the caller
 *  that can report it. */
export function wakeOf(consumer: Consumer, now: Instant): { readonly at: number | null; readonly threw: boolean } {
  try {
    const wake = consumer.spec.wake(now);
    return { at: wake === null ? null : epochOf(wake), threw: false };
  } catch {
    return { at: null, threw: true };
  }
}
