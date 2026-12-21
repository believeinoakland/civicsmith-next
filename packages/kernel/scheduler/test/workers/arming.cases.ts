// Reconciling at a start, arming after an act that creates work, and healing the alarm on a request: what each sets,
// what each leaves alone, and that none runs a consumer's work.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { arm, fire, heal, start } from "../../contract.ts";
import { consumer, HOUR, MINUTE, ms, NOW, register, SECOND, type TestConsumer, world } from "./support.ts";

/** A consumer whose one owed row was due at the wake given, and is done once it runs. */
function owed(wake: number): TestConsumer {
  let done = false;
  return consumer("ledger", {
    due: () => (done ? null : wake),
    wake: () => (done ? null : wake),
    run: () => {
      done = true;
      return { endedRows: true };
    },
  });
}

export const Cases = casesObject({
  // canon:wmgaph — Arming only schedules: it may pull the alarm earlier, never later, and runs and writes nothing
  // canon:h8yhzs — Arming the alarm
  "an arming sets the alarm when none is set, pulls it earlier, and never pushes it later": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-inquiry");
    let wake: number | null = NOW + 5000;
    const debt = consumer("bias-debt", { due: () => NOW, wake: () => wake });
    register(hold, debt);
    assert.equal(ms(await arm(hold)), NOW + 5000, "none set: set");
    wake = NOW + 9000;
    assert.equal(ms(await arm(hold)), NOW + 5000, "a later wake never pushes it later");
    wake = NOW + 1000;
    assert.equal(ms(await arm(hold)), NOW + 1000, "a sooner wake pulls it earlier");
    wake = null;
    assert.equal(ms(await arm(hold)), NOW + 1000, "no wake wanted: the alarm set is left for the firing to weigh");
    assert.equal(await state.storage.getAlarm(), NOW + 1000);
    assert.deepEqual(debt.runs, [], "no work ran, though the consumer was due");
  },

  // canon:wmgaph — Arming only schedules: it may pull the alarm earlier, never later, and runs and writes nothing
  "an arming answers the alarm as it stands and writes nothing when the alarm set is already sooner": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-assistant");
    register(hold, consumer("reap", { due: () => NOW, wake: () => NOW + 10 }));
    await state.storage.setAlarm(NOW + 3);
    assert.equal(ms(await arm(hold)), NOW + 3);
    assert.deepEqual(w.alarm.writes(), []);
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  "an arming weighs the wakes of its own package's consumers, asked afresh, and runs none of them": async (state) => {
    const w = world(state);
    const capture = w.hold("intake-capture");
    const other = consumer("other", { due: () => NOW, wake: () => NOW + 2 });
    register(w.hold("slice-assistant"), other);
    let wake: number | null = null;
    const drain = consumer("drain", { due: () => NOW, wake: () => wake });
    register(capture, drain);
    assert.equal(await arm(capture), null, "its consumer has no work yet");
    wake = NOW + 7;
    assert.equal(ms(await arm(capture)), NOW + 7, "the act created work: the alarm is armed at its wake");
    assert.deepEqual(w.alarm.writes(), [["set", NOW + 7]]);
    assert.deepEqual([drain.runs, other.runs, other.wakes], [[], [], 0], "another package's consumer is not asked");
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "an arming releases its own package's held consumers and no other's": async (state) => {
    const w = world(state);
    const mine = w.hold("slice-operations");
    const theirs = w.hold("slice-assistant");
    const past = NOW - MINUTE;
    const a = consumer("a-stuck", { due: () => past, wake: () => past });
    const b = consumer("b-stuck", { due: () => past, wake: () => past });
    register(mine, a);
    register(theirs, b);
    assert.deepEqual((await fire(w.scheduler)).held, ["a-stuck", "b-stuck"]);
    w.clock.set(NOW + 1000);
    assert.equal(ms(await arm(mine)), NOW + 1000, "released, its past wake is armed at now");
    w.clock.set(NOW + 2000);
    const next = await fire(w.scheduler);
    assert.deepEqual([a.runs.length, b.runs.length], [2, 1]);
    assert.deepEqual(next.held, ["a-stuck"]);
  },

  // canon:wc98ny — While a firing runs, the alarm is never read or set in the past
  "an arming made inside a firing reads and sets no alarm, and the firing's end weighs the work it announced": async (
    state,
  ) => {
    const w = world(state);
    const hold = w.hold("slice-inquiry");
    let wake: number | null = null;
    const answers: unknown[] = [];
    register(hold, consumer("later", { phase: 2, wake: () => wake }));
    register(
      hold,
      consumer("ticker", {
        phase: 1,
        due: () => NOW,
        run: async () => {
          wake = NOW - 30 * SECOND;
          answers.push(await arm(hold));
          wake = NOW + 5000;
          answers.push(await arm(hold));
          return { endedRows: false };
        },
      }),
    );
    const report = await fire(w.scheduler);
    assert.deepEqual(answers, [null, null], "inside the firing the platform holds no alarm");
    assert.deepEqual(w.alarm.log, [["set", NOW + 5000]], "only the firing's end set the alarm, never in the past");
    assert.equal(ms(report.next), NOW + 5000, "the work made during the firing is the next alarm");
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  // canon:wmgaph — Arming only schedules: it may pull the alarm earlier, never later, and runs and writes nothing
  "an arming over a spent alarm sets the alarm at the wake, so the instance wakes for the work": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-operations");
    const ledger = consumer("ledger", { due: () => NOW + SECOND, wake: () => NOW + SECOND });
    register(hold, ledger);
    await start(w.scheduler);
    await state.storage.setAlarm(NOW - 7 * HOUR);
    assert.equal(ms(await arm(hold)), NOW + SECOND);
    assert.equal(await state.storage.getAlarm(), NOW + SECOND);
    assert.deepEqual(ledger.runs, []);
    await state.storage.setAlarm(NOW - 30 * SECOND);
    assert.equal(ms(await arm(hold)), NOW - 30 * SECOND, "an alarm just past is live, and never moved later");
  },

  // canon:446hnh — At a start the instance reconciles the alarm from durable state
  // canon:ah7f0t — Reconcile
  "a start sets the alarm to the earliest wake of every consumer": async (state) => {
    const w = world(state);
    register(w.hold("slice-assistant"), consumer("a", { wake: () => NOW + 30 }));
    register(w.hold("intake-capture"), consumer("b", { wake: () => NOW + 10 }));
    await state.storage.setAlarm(NOW + 5 * MINUTE);
    assert.equal(ms(await start(w.scheduler)), NOW + 10);
    assert.equal(await state.storage.getAlarm(), NOW + 10);
  },

  // canon:446hnh — At a start the instance reconciles the alarm from durable state
  "at a start, an alarm hours past that the platform no longer runs is set afresh at now, and the owed work then runs":
    async (state) => {
      const w = world(state);
      const ledger = owed(NOW - 7 * HOUR);
      register(w.hold("slice-operations"), ledger);
      await state.storage.setAlarm(NOW - 7 * HOUR);
      assert.equal(ms(await start(w.scheduler)), NOW, "the wake is past, so the alarm is set at now");
      assert.deepEqual(w.alarm.writes(), [["set", NOW]]);
      await fire(w.scheduler);
      assert.equal(ledger.runs.length, 1, "the owed row ran");
    },

  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  "a start with nothing wanted deletes a set alarm, and writes nothing when none is set": async (state) => {
    const w = world(state);
    register(w.hold("slice-assistant"), consumer("reap", { due: () => NOW, wake: () => null }));
    await state.storage.setAlarm(NOW + 42);
    assert.equal(await start(w.scheduler), null);
    assert.equal(await state.storage.getAlarm(), null);
    const again = world(state);
    register(again.hold("slice-assistant"), consumer("reap"));
    assert.equal(await start(again.scheduler), null);
    assert.deepEqual(again.alarm.writes(), [], "an idle start writes no alarm");
  },

  // canon:446hnh — At a start the instance reconciles the alarm from durable state
  "a start leaves an alarm already at the earliest wake as it is": async (state) => {
    const w = world(state);
    register(w.hold("slice-operations"), consumer("ledger", { wake: () => NOW + 1000 }));
    await state.storage.setAlarm(NOW + 1000);
    await start(w.scheduler);
    assert.deepEqual(w.alarm.writes(), []);
  },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "a request that finds owed work with no alarm, or a spent one, arms it at once and looks once in five seconds":
    async (state) => {
      for (const alarm of [null, NOW - 7 * HOUR]) {
        const w = world(state);
        const ledger = owed(NOW - MINUTE);
        register(w.hold("slice-operations"), ledger);
        if (alarm !== null) await state.storage.setAlarm(alarm);
        assert.equal(ms(await heal(w.scheduler)), NOW, "armed at once, at now");
        const looks = ledger.wakes;
        w.clock.set(NOW + 1000);
        assert.equal(ms(await heal(w.scheduler)), NOW, "the second request answers the alarm as it stands");
        assert.equal(ledger.wakes, looks, "and asks no consumer anything");
        await fire(w.scheduler);
        assert.equal(ledger.runs.length, 1);
        await state.storage.deleteAll();
      }
    },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "a request brings an alarm set hours ahead to now when a wake has already come, and runs nothing": async (state) => {
    const w = world(state);
    const ledger = owed(NOW - MINUTE);
    register(w.hold("slice-operations"), ledger);
    await state.storage.setAlarm(NOW + 4 * HOUR);
    assert.equal(ms(await heal(w.scheduler)), NOW, "brought forward to now, not to the past wake");
    assert.deepEqual(w.alarm.writes(), [["set", NOW]]);
    assert.equal(ledger.runs.length, 0, "healing runs no work");
    w.clock.set(NOW + 5 * SECOND);
    await heal(w.scheduler);
    assert.deepEqual(w.alarm.writes(), [["set", NOW]], "five seconds on it looks again and finds the alarm due");
  },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "a request leaves alone a live alarm with no wake come, and an alarm already due": async (state) => {
    for (const [alarm, wake] of [
      [NOW + 30 * SECOND, NOW + 10 * MINUTE],
      [NOW + 4 * HOUR, NOW + HOUR],
      [NOW, NOW - MINUTE],
      [NOW - 30 * SECOND, NOW - MINUTE],
    ] as const) {
      const w = world(state);
      const ledger = owed(wake);
      register(w.hold("slice-operations"), ledger);
      await state.storage.setAlarm(alarm);
      assert.equal(ms(await heal(w.scheduler)), alarm);
      assert.deepEqual(w.alarm.writes(), [], `alarm ${alarm - NOW} with wake ${wake - NOW} is kept`);
      assert.equal(ledger.runs.length, 0);
      await state.storage.deleteAll();
    }
  },

  // canon:wc98ny — While a firing runs, the alarm is never read or set in the past
  "a request made while a firing runs reads and sets no alarm": async (state) => {
    const w = world(state);
    const answers: unknown[] = [];
    register(
      w.hold("slice-operations"),
      consumer("ledger", {
        due: () => NOW,
        wake: () => NOW + MINUTE,
        run: async () => {
          answers.push(await heal(w.scheduler));
          return { endedRows: false };
        },
      }),
    );
    await fire(w.scheduler);
    assert.deepEqual(answers, [null]);
    assert.deepEqual(w.alarm.log, [["set", NOW + MINUTE]]);
  },
});
