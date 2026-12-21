// Helpers shared by the scheduler's cases in workerd: a scheduler over the case's own object with a clock the case
// moves, an alarm over the object's own alarm that logs every call, the ops it is admitted through, and consumers whose
// wake, due and work a case sets and whose calls it reads.
import assert from "node:assert/strict";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  bindOpsPackage,
  createOps,
  type Ops,
  registerClassResolver,
  registerSightProducer,
} from "@civicsmith/kernel-ops";
import {
  bindPackage,
  type Clock,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  type SchedulerMemory,
  type Scope,
  type Store,
  schedulerMemory,
} from "@civicsmith/kernel-store";
import {
  type AlarmHost,
  bindSchedulerPackage,
  type ConsumerName,
  type ConsumerRun,
  type ConsumerSpec,
  createScheduler,
  parsePhase,
  registerConsumer,
  SCHEDULER_PACKAGE,
  type Scheduler,
  type SchedulerHold,
} from "../../contract.ts";

// Far ahead of the real clock, so the object's real alarm, set at instants near it, never fires during a case.
export const NOW = Date.UTC(2090, 0, 2, 9, 30);
export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith<T, C extends string, D extends object>(outcome: Outcome<T, C, D>, code: C): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code });
}

export const at = (epochMilliseconds: number): Instant => instantAt(epochMilliseconds, "millisecond");
export const ms = (instant: Instant | null): number | null => (instant === null ? null : Date.parse(instant));

/** A clock that stands still until a case moves it. */
export type TestClock = Clock & { set(epochMilliseconds: number): void; advance(milliseconds: number): void };

export function testClock(start = NOW): TestClock {
  let now = start;
  return {
    now: () => now,
    set(epochMilliseconds) {
      now = epochMilliseconds;
    },
    advance(milliseconds) {
      now += milliseconds;
    },
  };
}

/** The object's own alarm, logging each call, so a case reads what was set and when. */
export type LoggedAlarm = AlarmHost & {
  readonly log: (["get"] | ["set", number] | ["remove"])[];
  writes(): (["set", number] | ["remove"])[];
};

export function alarmOver(state: DurableObjectState): LoggedAlarm {
  const log: LoggedAlarm["log"] = [];
  return {
    log,
    async get() {
      log.push(["get"]);
      return await state.storage.getAlarm();
    },
    async set(instant) {
      log.push(["set", instant]);
      await state.storage.setAlarm(instant);
    },
    async remove() {
      log.push(["remove"]);
      await state.storage.deleteAlarm();
    },
    writes() {
      return log.filter((entry): entry is ["set", number] | ["remove"] => entry[0] !== "get");
    },
  };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));

/** A package's declaration with no tables, in the scope given. */
export const declaration = (name: string, scope: Scope = "corpus"): PackageDeclaration => ({
  name: pkg(name),
  scope,
  tables: [],
  idKinds: [],
  dependsOn: [],
});

/** The credential the scheduler is admitted by in these cases, as the composition root would give it. */
export const CREDENTIAL = "scheduler-credential";

/** Ops whose resolver admits the scheduler's credential to the scheduler's class and refuses every other with
 *  `credential_unknown`, with sight of every project. */
function opsFor(clock: Clock, admits: boolean): Ops<"credential_unknown", never> {
  const ops = createOps<"credential_unknown", never>(clock);
  if (!admits) return ops;
  value(
    registerClassResolver(ops, async (presented) =>
      presented === CREDENTIAL
        ? {
            ok: true,
            value: { caller: value(parseActor("scheduler")), class: "scheduler", actsFor: null, session: null },
          }
        : { ok: false, code: "credential_unknown" },
    ),
  );
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: "all", skeleton: [], administers: false } })));
  return ops;
}

/** The store over the case's own object, opened as at one start of the instance. */
export function storeOver(state: DurableObjectState, clock: Clock): Store {
  return value(
    openStore(state.storage, value(parseStoreName("oakland-team")), clock, { fill: (b) => crypto.getRandomValues(b) }),
  );
}

/** The scheduler's memory in the case's own object, reached as at another start of the instance, so a case reads what
 *  the scheduler kept or writes what a later start finds. */
export function memoryOver(state: DurableObjectState): SchedulerMemory {
  const handle = value(bindPackage(storeOver(state, testClock()), SCHEDULER_PACKAGE)) as PackageStore;
  return value(schedulerMemory(handle));
}

export type World = {
  readonly scheduler: Scheduler;
  readonly clock: TestClock;
  readonly alarm: LoggedAlarm;
  /** Binds a package to the scheduler and returns its hold. */
  hold(name: string, scope?: Scope): SchedulerHold;
};

/** A scheduler over the case's own object, as the composition root makes it at one start of the instance: the store
 *  opened, the scheduler's package bound to the store and to ops, and the scheduler created with the credential. */
export function world(
  state: DurableObjectState,
  options: {
    readonly budget?: number;
    readonly clock?: TestClock;
    readonly admits?: boolean;
    readonly credential?: unknown;
  } = {},
): World {
  const clock = options.clock ?? testClock();
  const store = storeOver(state, clock);
  const handle = value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore;
  const ops = opsFor(clock, options.admits ?? true);
  const pkgOps = value(bindOpsPackage(ops, SCHEDULER_PACKAGE));
  const alarm = alarmOver(state);
  const scheduler = value(
    createScheduler(pkgOps, options.credential ?? CREDENTIAL, clock, alarm, handle, options.budget ?? 10 * SECOND),
  );
  return {
    scheduler,
    clock,
    alarm,
    hold: (name, scope) => value(bindSchedulerPackage(scheduler, declaration(name, scope))),
  };
}

/** What a test consumer answers: its wake and due in milliseconds (`null` for none), and its work. */
export type Plan = {
  readonly phase?: number;
  readonly wake?: (now: number) => number | null;
  readonly due?: (now: number) => number | "every_firing" | null;
  readonly run?: (began: number) => ConsumerRun | Promise<ConsumerRun>;
  readonly holdsItself?: boolean;
};

/** A consumer and what was asked of it: the instants its work began, and how often its wake and due were asked. */
export type TestConsumer = ConsumerSpec & { readonly runs: number[]; wakes: number; dues: number };

export function consumer(name: string, plan: Plan = {}): TestConsumer {
  const made: TestConsumer = {
    name,
    phase: value(parsePhase(plan.phase ?? 1)),
    runs: [],
    wakes: 0,
    dues: 0,
    holdsItself: plan.holdsItself ?? false,
    wake: (now) => {
      made.wakes++;
      const wake = plan.wake ? plan.wake(Date.parse(now)) : null;
      return wake === null ? null : at(wake);
    },
    due: (now) => {
      made.dues++;
      const due = plan.due ? plan.due(Date.parse(now)) : null;
      return due === null || due === "every_firing" ? due : at(due);
    },
    run: async (_ctx, began) => {
      made.runs.push(Date.parse(began));
      return plan.run ? await plan.run(Date.parse(began)) : { endedRows: false };
    },
  };
  return made;
}

/** Registers the consumer through the hold and returns its name. */
export const register = (hold: SchedulerHold, spec: ConsumerSpec): ConsumerName => value(registerConsumer(hold, spec));

/** A promise opened from outside. */
export function gate(): { readonly promise: Promise<void>; open(): void; fail(): void } {
  let open = () => {};
  let fail = () => {};
  const promise = new Promise<void>((resolve, reject) => {
    open = resolve;
    fail = () => reject(new Error("the gate failed"));
  });
  return { promise, open, fail };
}

/** Lets every promise already settled run its handlers. */
export const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
