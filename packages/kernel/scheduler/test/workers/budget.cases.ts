// A firing's budget: when it runs out no further consumer starts and the next firing begins after the last one that
// ran; a call that outlasts it is neither abandoned nor started twice; and a restart re-derives what was in flight.
// Only counts and order are asserted: a call that outlasts the budget waits on a gate the case opens.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FiringReport, fire, type SchedulerHold, start } from "../../contract.ts";
import { consumer, gate, ms, NOW, register, settle, type TestConsumer, testClock, world } from "./support.ts";

const BUDGET = 30;

/** A consumer due until its work has finished; its work waits for the gate when given, and throws when told to. */
function untilDone(
  hold: SchedulerHold,
  name: string,
  options: { readonly wait?: Promise<void>; readonly fail?: boolean } = {},
): TestConsumer {
  let finished = false;
  const made = consumer(name, {
    due: () => (finished ? null : NOW),
    wake: () => (finished ? null : NOW),
    run: async () => {
      if (options.wait) await options.wait;
      finished = true;
      if (options.fail) throw new Error(`${name} broke`);
      return { endedRows: true };
    },
  });
  register(hold, made);
  return made;
}

const names = (report: FiringReport) => ({
  ran: report.ran,
  threw: report.threw,
  inFlight: report.inFlight,
  budgetSpent: report.budgetSpent,
});

export const Cases = casesObject({
  // canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
  // canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
  "a call that outlasts the budget stops the firing, and the next firing begins at the consumer after it": async (
    state,
  ) => {
    const w = world(state, { budget: BUDGET });
    const hold = w.hold("intake-capture");
    const held = gate();
    const scan = untilDone(hold, "a-scan", { wait: held.promise });
    const reading = untilDone(hold, "b-reading");
    const first = await fire(w.scheduler);
    assert.deepEqual(names(first), { ran: [], threw: [], inFlight: ["a-scan"], budgetSpent: true });
    assert.equal(reading.runs.length, 0, "the budget was spent: reading did not start in the same firing");
    assert.equal(ms(first.next), NOW, "reading still wants its turn");
    const second = await fire(w.scheduler);
    assert.deepEqual(names(second), { ran: ["b-reading"], threw: [], inFlight: ["a-scan"], budgetSpent: false });
    assert.equal(scan.runs.length, 1, "the call in flight was not started again");
    held.open();
    await settle();
  },

  // canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
  "no consumer is always last, and none runs twice in a firing": async (state) => {
    const w = world(state, { budget: BUDGET });
    const hold = w.hold("intake-capture");
    const held = gate();
    const all = [
      untilDone(hold, "a"),
      untilDone(hold, "b-slow", { wait: held.promise }),
      untilDone(hold, "c"),
      untilDone(hold, "d"),
    ];
    await fire(w.scheduler);
    assert.deepEqual(
      all.map((c) => c.runs.length),
      [1, 1, 0, 0],
    );
    const second = await fire(w.scheduler);
    assert.deepEqual(second.ran, ["c", "d"], "the second firing began at c; a had finished and is not due");
    const third = await fire(w.scheduler);
    assert.deepEqual(third.ran, [], "a firing that reached every due consumer leaves the order as it is");
    assert.deepEqual(
      all.map((c) => c.runs.length),
      [1, 1, 1, 1],
    );
    held.open();
    await settle();
  },

  // canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
  "when the budget is used up between consumers, the next firing begins at the first left unstarted": async (state) => {
    const clock = testClock();
    const w = world(state, { budget: 1000, clock });
    const hold = w.hold("intake-capture");
    const heavy = consumer("a-heavy", {
      due: () => "every_firing",
      wake: () => NOW + 60_000,
      run: () => {
        clock.advance(1000);
        return { endedRows: false };
      },
    });
    const light = consumer("b-light", { due: () => "every_firing" });
    const last = consumer("c-last", { due: () => "every_firing" });
    for (const made of [heavy, light, last]) register(hold, made);
    const first = await fire(w.scheduler);
    assert.deepEqual(names(first), { ran: ["a-heavy"], threw: [], inFlight: [], budgetSpent: true });
    const second = await fire(w.scheduler);
    assert.deepEqual(second.ran, ["b-light", "c-last", "a-heavy"], "it began at b-light and wrapped");
    assert.equal(second.budgetSpent, false, "no due consumer was left unstarted");
    const third = await fire(w.scheduler);
    assert.deepEqual(names(third), { ran: ["a-heavy"], threw: [], inFlight: [], budgetSpent: true });
  },

  // canon:vq4ks2 — A firing has a time budget shared by its consumers, and the next firing starts after the last one that ran
  "a firing whose consumers all end within the budget runs them all, in order, and spends no budget": async (state) => {
    const w = world(state, { budget: BUDGET });
    const hold = w.hold("intake-capture");
    for (const name of ["one", "three", "two"]) untilDone(hold, name);
    const report = await fire(w.scheduler);
    assert.deepEqual(names(report), { ran: ["one", "three", "two"], threw: [], inFlight: [], budgetSpent: false });
    assert.equal(report.next, null);
  },

  // canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
  "a call in flight is not asked whether it is due again; its result is taken by the firing after it settles": async (
    state,
  ) => {
    const w = world(state, { budget: BUDGET });
    const hold = w.hold("intake-capture");
    const held = gate();
    const scan = untilDone(hold, "a-scan", { wait: held.promise });
    untilDone(hold, "b-reading");
    await fire(w.scheduler);
    const dues = scan.dues;
    await fire(w.scheduler);
    await fire(w.scheduler);
    assert.deepEqual([scan.runs.length, scan.dues], [1, dues], "started once, and not asked while in flight");
    held.open();
    await settle();
    const taken = await fire(w.scheduler);
    assert.deepEqual(names(taken), { ran: ["a-scan"], threw: [], inFlight: [], budgetSpent: false });
    assert.equal(scan.runs.length, 1, "a finished consumer is not due, so it did not run again");
  },

  // canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
  // canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
  "a late call that rejects is reported as thrown by the firing that takes it, and its settling arms the alarm": async (
    state,
  ) => {
    const w = world(state, { budget: BUDGET });
    const hold = w.hold("intake-capture");
    const held = gate();
    untilDone(hold, "a-scan", { wait: held.promise, fail: true });
    untilDone(hold, "b-reading");
    await fire(w.scheduler);
    await fire(w.scheduler);
    assert.equal(await state.storage.getAlarm(), null, "the scan in flight wants no wake, the reading is done");
    held.open();
    await settle();
    await settle();
    assert.equal(await state.storage.getAlarm(), NOW, "its settling armed the alarm for the firing that takes it");
    const next = await fire(w.scheduler);
    assert.deepEqual(names(next), { ran: [], threw: ["a-scan"], inFlight: [], budgetSpent: false });
  },

  // canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
  // canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
  "a late call that settles while a later firing runs its consumers is taken and reported by that firing": async (
    state,
  ) => {
    const w = world(state, { budget: BUDGET });
    const hold = w.hold("intake-capture");
    const held = gate();
    untilDone(hold, "a-slow", { wait: held.promise, fail: true });
    let second = false;
    let done = false;
    register(
      hold,
      consumer("b-other", {
        due: () => (second && !done ? NOW : null),
        run: async () => {
          held.open();
          await settle();
          done = true;
          return { endedRows: true };
        },
      }),
    );
    assert.deepEqual((await fire(w.scheduler)).inFlight, ["a-slow"]);
    second = true;
    const report = await fire(w.scheduler);
    assert.deepEqual(names(report), { ran: ["b-other"], threw: ["a-slow"], inFlight: [], budgetSpent: false });
    assert.equal(report.next, null, "both are done");
  },

  // canon:rbd7r8 — A consumer's call that outlasts the budget is neither abandoned nor started twice
  "a late call that settles as a later firing sets the alarm arms the alarm when that firing ends": async (state) => {
    const w = world(state, { budget: BUDGET });
    const held = gate();
    untilDone(w.hold("intake-capture"), "a-slow", { wait: held.promise, fail: true });
    await fire(w.scheduler);
    const remove = w.alarm.remove;
    w.alarm.remove = async () => {
      held.open();
      await settle();
      await remove();
    };
    const report = await fire(w.scheduler);
    assert.deepEqual(names(report), { ran: [], threw: [], inFlight: [], budgetSpent: false });
    assert.equal(ms(report.next), NOW, "the settled call armed the alarm");
    assert.equal(await state.storage.getAlarm(), NOW);
    const taken = await fire(w.scheduler);
    assert.deepEqual(names(taken), { ran: [], threw: ["a-slow"], inFlight: [], budgetSpent: false });
  },

  // canon:8eyzpk — What the scheduler remembers between firings is re-derived from storage at every run
  // canon:dvbx9r — A firing is idempotent on re-entry
  "after a restart, a call that was in flight died with its instance: its consumer is asked afresh and runs again":
    async (state) => {
      const before = world(state, { budget: BUDGET });
      untilDone(before.hold("intake-capture"), "a-scan", { wait: new Promise<void>(() => {}) });
      const cut = await fire(before.scheduler);
      assert.deepEqual(cut.inFlight, ["a-scan"]);
      const after = world(state, { budget: BUDGET });
      const scan = untilDone(after.hold("intake-capture"), "a-scan");
      assert.equal(ms(await start(after.scheduler)), NOW, "the start re-derives the alarm for the work still owed");
      const report = await fire(after.scheduler);
      assert.deepEqual(names(report), { ran: ["a-scan"], threw: [], inFlight: [], budgetSpent: false });
      assert.equal(scan.runs.length, 1);
    },
});
