// Making the scheduler, binding packages to it, and the registry: who may register, when, under what name, and in
// what order the registry lists them.
import assert from "node:assert/strict";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { bindPackage, type PackageStore, schedulerMemory } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindSchedulerPackage,
  createScheduler,
  DUE_GRACE_MILLISECONDS,
  registerConsumer,
  registry,
  SCHEDULER_PACKAGE,
  start,
} from "../../contract.ts";
import {
  alarmOver,
  consumer,
  declaration,
  pkg,
  refusedWith,
  register,
  storeOver,
  testClock,
  value,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:hjt309 — The scheduler keeps no table of its own, raises no item for members, and holds no notification kind
  "the scheduler declares a head-scope package with no tables and no id kinds": (state) => {
    assert.equal(SCHEDULER_PACKAGE.name, pkg("kernel-scheduler"));
    assert.equal(SCHEDULER_PACKAGE.scope, "head");
    assert.deepEqual([SCHEDULER_PACKAGE.tables, SCHEDULER_PACKAGE.idKinds], [[], []]);
    const store = storeOver(state, testClock());
    value(bindPackage(store, SCHEDULER_PACKAGE));
    const tables = state.storage.sql.exec("select name from sqlite_master where name like '%scheduler%'").toArray();
    assert.deepEqual(tables, [], "binding it creates no table");
  },

  "a budget that is not a positive whole number of milliseconds is refused": (state) => {
    const clock = testClock();
    const handle = value(bindPackage(storeOver(state, clock), SCHEDULER_PACKAGE)) as PackageStore;
    const ops = value(bindOpsPackage(createOps(clock), SCHEDULER_PACKAGE));
    for (const budget of [0, -5, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      refusedWith(createScheduler(ops, "credential", clock, alarmOver(state), handle, budget), "budget_malformed");
    }
    value(createScheduler(ops, "credential", clock, alarmOver(state), handle, 1));
  },

  // canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
  "a scheduler whose memory another package already holds is refused, naming that package": (state) => {
    const clock = testClock();
    const store = storeOver(state, clock);
    const other = value(bindPackage(store, declaration("kernel-other", "head"))) as PackageStore;
    value(schedulerMemory(other));
    const handle = value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore;
    const ops = value(bindOpsPackage(createOps(clock), SCHEDULER_PACKAGE));
    const made = createScheduler(ops, "credential", clock, alarmOver(state), handle, 1000);
    refusedWith(made, "scheduler_memory_held");
    assert.equal(made.ok ? null : made.heldBy, pkg("kernel-other"));
  },

  "a package is bound to the scheduler once": (state) => {
    const { scheduler } = world(state);
    value(bindSchedulerPackage(scheduler, declaration("intake-capture")));
    refusedWith(bindSchedulerPackage(scheduler, declaration("intake-capture")), "scheduler_package_bound");
  },

  "a consumer's name is lower-case words of letters and digits joined by hyphens": (state) => {
    const w = world(state);
    const hold = w.hold("intake-capture");
    for (const name of ["", "Drain", "drain_requests", "-drain", "drain-", "drain--requests", "drain requests"]) {
      refusedWith(registerConsumer(hold, consumer(name)), "consumer_name_malformed");
    }
    assert.equal(register(hold, consumer("drain-requests-2")), "drain-requests-2");
  },

  // canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
  "a name already registered is refused, naming the package that holds it, from its own package or another": (
    state,
  ) => {
    const w = world(state);
    const capture = w.hold("intake-capture");
    const assistant = w.hold("slice-assistant");
    register(capture, consumer("drain"));
    for (const hold of [capture, assistant]) {
      const again = registerConsumer(hold, consumer("drain"));
      refusedWith(again, "consumer_name_taken");
      assert.equal(again.ok ? null : again.heldBy, pkg("intake-capture"));
    }
    assert.deepEqual(
      registry(w.scheduler).map((c) => c.name),
      ["drain"],
    );
  },

  // canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
  "no consumer registers once the scheduler has started": async (state) => {
    const w = world(state);
    const hold = w.hold("intake-capture");
    register(hold, consumer("before"));
    await start(w.scheduler);
    refusedWith(registerConsumer(hold, consumer("after")), "registry_closed");
    refusedWith(registerConsumer(w.hold("slice-assistant"), consumer("later")), "registry_closed");
    assert.deepEqual(
      registry(w.scheduler).map((c) => c.name),
      ["before"],
    );
  },

  // canon:v685eg — Every consumer registers once, at start, with its phase; the registry is ordered by phase, then by name
  // canon:4ec1yr — Every consumer registers, and order is kept by declared phase
  "the registry is ordered by phase, then by name, never by the order of registering": (state) => {
    const w = world(state);
    const assistant = w.hold("slice-assistant");
    const capture = w.hold("intake-capture");
    register(assistant, consumer("ai-run-wake", { phase: 3 }));
    register(capture, consumer("capture-request-drain", { phase: 2 }));
    register(assistant, consumer("ai-run-reap", { phase: 2 }));
    register(capture, consumer("selection-sweep", { phase: 0 }));
    assert.deepEqual(
      registry(w.scheduler).map((c) => [c.name, c.phase]),
      [
        ["selection-sweep", 0],
        ["ai-run-reap", 2],
        ["capture-request-drain", 2],
        ["ai-run-wake", 3],
      ],
    );
  },

  // canon:ef105m — One alarm; each registration names its scope
  "each registration names its owner and the scope of its owner's declaration": (state) => {
    const w = world(state);
    register(w.hold("intake-capture", "corpus"), consumer("drain"));
    register(w.hold("slice-publication", "published"), consumer("publish-at-time"));
    register(w.hold("slice-inquiry", "project"), consumer("dated-waits"));
    assert.deepEqual(
      registry(w.scheduler).map((c) => [c.name, c.owner, c.scope]),
      [
        ["dated-waits", pkg("slice-inquiry"), "project"],
        ["drain", pkg("intake-capture"), "corpus"],
        ["publish-at-time", pkg("slice-publication"), "published"],
      ],
    );
  },

  // canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
  "the grace is 250 milliseconds": () => {
    assert.equal(DUE_GRACE_MILLISECONDS, 250);
  },
});
