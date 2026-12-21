// The watchdog and the operating signal: when the watchdog re-arms, that it runs no work, and when the scheduler
// reads as stalled. The watchdog's cycle is the interval between its own runs, so each case first runs it a cycle
// apart.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { fire, health, watch } from "../../contract.ts";
import { consumer, HOUR, MINUTE, ms, NOW, register, type TestConsumer, type World, world } from "./support.ts";

const CYCLE = 5 * MINUTE;

/** A world with one consumer whose owed row was due at the wake given, and whose watchdog has run twice, a cycle
 *  apart, the second time a cycle before now, with no alarm set. */
async function watched(
  state: DurableObjectState,
  wake: number | null = NOW - 3 * CYCLE,
): Promise<World & { readonly ledger: TestConsumer }> {
  const w = world(state);
  let done = false;
  const ledger = consumer("ledger", {
    due: () => (done ? null : wake),
    wake: () => (done ? null : wake),
    run: () => {
      done = true;
      return { endedRows: true };
    },
  });
  register(w.hold("slice-operations"), ledger);
  for (const ran of [NOW - 2 * CYCLE, NOW - CYCLE]) {
    w.clock.set(ran);
    await watch(w.scheduler);
  }
  await state.storage.deleteAlarm();
  w.clock.set(NOW);
  w.alarm.log.length = 0;
  ledger.wakes = 0;
  return { ...w, ledger };
}

export const Cases = casesObject({
  // canon:p1ge9z — Owed work never runs on a fixed-interval trigger; the one allowed is a watchdog that runs no work
  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "the watchdog re-arms a missing alarm and runs no work; the alarm it sets runs the work": async (state) => {
    const w = await watched(state);
    assert.deepEqual(await watch(w.scheduler), { rearmed: true });
    assert.equal(await state.storage.getAlarm(), NOW);
    assert.equal(w.ledger.runs.length, 0, "it never runs owed work");
    await fire(w.scheduler);
    assert.equal(w.ledger.runs.length, 1, "the alarm it set runs the work");
  },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "the watchdog re-arms a spent alarm, and leaves a live one alone, asking no consumer anything, after a recent firing":
    async (state) => {
      const spent = await watched(state);
      await state.storage.setAlarm(NOW - 7 * HOUR);
      assert.deepEqual(await watch(spent.scheduler), { rearmed: true });
      assert.equal(await state.storage.getAlarm(), NOW);
      await state.storage.deleteAll();
      const live = await watched(state);
      await fire(live.scheduler);
      live.ledger.wakes = 0;
      live.alarm.log.length = 0;
      await state.storage.setAlarm(NOW + CYCLE + MINUTE);
      live.clock.set(NOW + CYCLE);
      assert.deepEqual(await watch(live.scheduler), { rearmed: false });
      assert.deepEqual(live.alarm.writes(), []);
      assert.equal(live.ledger.wakes, 0, "no consumer was asked its wake");
    },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "a live alarm with work owed and no firing completed for two cycles is re-armed to now; with nothing owed it is not":
    async (state) => {
      const owed = await watched(state);
      await state.storage.setAlarm(NOW + MINUTE);
      assert.deepEqual(await watch(owed.scheduler), { rearmed: true });
      assert.equal(await state.storage.getAlarm(), NOW);
      await state.storage.deleteAll();
      const quiet = await watched(state, NOW + HOUR);
      await state.storage.setAlarm(NOW + MINUTE);
      assert.deepEqual(await watch(quiet.scheduler), { rearmed: false }, "a quiet instance is not stalled");
      assert.deepEqual(quiet.alarm.writes(), []);
    },

  // canon:wc98ny — While a firing runs, the alarm is never read or set in the past
  "the watchdog called while a firing runs reads and sets no alarm": async (state) => {
    const w = await watched(state, null);
    const answers: unknown[] = [];
    register(
      w.hold("slice-assistant"),
      consumer("reap", {
        due: () => NOW,
        wake: () => NOW + HOUR,
        run: async () => {
          answers.push(await watch(w.scheduler));
          return { endedRows: false };
        },
      }),
    );
    await fire(w.scheduler);
    assert.deepEqual(answers, [{ rearmed: false }]);
    assert.deepEqual(w.alarm.log, [["set", NOW + HOUR]]);
  },

  // canon:p1ge9z — Owed work never runs on a fixed-interval trigger; the one allowed is a watchdog that runs no work
  "the watchdog repeated or late changes nothing the first call did not": async (state) => {
    const w = await watched(state);
    await watch(w.scheduler);
    const writes = w.alarm.writes().length;
    w.clock.set(NOW + 1000);
    assert.deepEqual(await watch(w.scheduler), { rearmed: false }, "the alarm it set is live");
    w.clock.set(NOW + 2000);
    assert.deepEqual(await watch(w.scheduler), { rearmed: false });
    assert.equal(w.alarm.writes().length, writes, "one effective set");
    assert.equal(w.ledger.runs.length, 0);
  },

  // canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
  "the scheduler is stalled when work has been owed two cycles with no firing completed in them": async (state) => {
    const never = await watched(state);
    assert.deepEqual(await health(never.scheduler), { stalled: true, lastCompleted: null });
    await state.storage.deleteAll();
    const recent = await watched(state, NOW - CYCLE);
    assert.equal((await health(recent.scheduler)).stalled, false, "owed under two cycles");
    await state.storage.deleteAll();
    const nothing = await watched(state, NOW + CYCLE);
    assert.equal((await health(nothing.scheduler)).stalled, false, "nothing owed");
  },

  // canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
  "a firing's completion is recorded, and the scheduler reads as stalled once none completes for two cycles while work is owed":
    async (state) => {
      const w = await watched(state);
      const stuck = consumer("stuck", {
        due: () => NOW - 3 * CYCLE,
        wake: () => NOW - 3 * CYCLE,
        run: () => ({ endedRows: true }),
      });
      register(w.hold("slice-assistant"), stuck);
      w.clock.set(NOW + 10 * 1000);
      await fire(w.scheduler);
      w.clock.set(NOW + CYCLE);
      const after = await health(w.scheduler);
      assert.deepEqual(
        [after.stalled, ms(after.lastCompleted)],
        [false, NOW + 10 * 1000],
        "a firing completed a cycle ago",
      );
      w.clock.set(NOW + 10 * 1000 + 2 * CYCLE);
      assert.equal(
        (await health(w.scheduler)).stalled,
        true,
        "owed for cycles, and the last firing ended two cycles ago",
      );
    },

  // canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
  "before the watchdog has run twice, its cycle is not known and nothing reads as stalled": async (state) => {
    const w = world(state);
    register(w.hold("slice-operations"), consumer("ledger", { due: () => NOW - HOUR, wake: () => NOW - HOUR }));
    assert.deepEqual(await health(w.scheduler), { stalled: false, lastCompleted: null });
    await watch(w.scheduler);
    assert.equal((await health(w.scheduler)).stalled, false);
  },
});
