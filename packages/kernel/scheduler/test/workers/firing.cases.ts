// A firing: which consumers run and in what order, what a consumer that throws or does not advance does to the rest,
// and the alarm the firing leaves.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { arm, fire, health, start, watch } from "../../contract.ts";
import { consumer, HOUR, MINUTE, memoryOver, ms, NOW, register, SECOND, settle, world } from "./support.ts";

const PAST = NOW - MINUTE;

export const Cases = casesObject({
  // canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
  // canon:2nt1gv — A reconcile weighs every consumer's wake, not only those that just ran
  "the due consumers run in registry order, within the grace, and the alarm is set to the earliest wake of any": async (
    state,
  ) => {
    const w = world(state);
    const hold = w.hold("slice-assistant");
    const order: string[] = [];
    const ran = (name: string) => () => {
      order.push(name);
      return { endedRows: false };
    };
    register(hold, consumer("reap", { phase: 1, due: () => NOW, wake: () => NOW + 5000, run: ran("reap") }));
    register(
      hold,
      consumer("wake", {
        phase: 2,
        due: () => NOW,
        wake: () => NOW + 9000,
        run: async () => {
          await new Promise((resolve) => setTimeout(resolve, 5));
          order.push("wake");
          return { endedRows: false };
        },
      }),
    );
    register(hold, consumer("calibrate", { phase: 3, due: () => NOW, wake: () => NOW + 3000, run: ran("calibrate") }));
    register(hold, consumer("bias", { phase: 4, due: () => NOW + 250, wake: () => NOW + 4000, run: ran("bias") }));
    register(hold, consumer("intent", { phase: 5, due: () => NOW + 251, wake: () => NOW + 2000, run: ran("intent") }));
    const report = await fire(w.scheduler);
    assert.deepEqual(
      order,
      ["reap", "wake", "calibrate", "bias"],
      "due within the grace, in order, the slow one awaited",
    );
    assert.deepEqual(report.ran, ["reap", "wake", "calibrate", "bias"]);
    assert.equal(ms(report.next), NOW + 2000, "the earliest wake, of a consumer that did not run");
    assert.equal(await state.storage.getAlarm(), NOW + 2000);
    assert.equal(ms(report.began), NOW);
  },

  // canon:fgp5z2 — A firing, step by step
  "a consumer due at every firing runs at each; one whose owner says not due never does": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-members");
    const drain = consumer("task-drain", { due: () => "every_firing" });
    const renotify = consumer("re-notify", { due: () => null });
    register(hold, drain);
    register(hold, renotify);
    for (const step of [0, 1, 777]) {
      w.clock.set(NOW + step);
      await fire(w.scheduler);
    }
    assert.deepEqual(drain.runs, [NOW, NOW + 1, NOW + 777]);
    assert.deepEqual(renotify.runs, []);
  },

  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  "with no consumer wanting a wake the firing deletes the alarm": async (state) => {
    const w = world(state);
    register(w.hold("slice-assistant"), consumer("reap", { due: () => NOW, wake: () => null }));
    await state.storage.setAlarm(NOW + 99);
    const report = await fire(w.scheduler);
    assert.equal(report.next, null);
    assert.equal(await state.storage.getAlarm(), null);
  },

  // canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
  "the alarm after a firing is set outright, even later than an alarm set sooner": async (state) => {
    const w = world(state);
    register(w.hold("slice-inquiry"), consumer("bias-debt", { wake: () => NOW + 7000 }));
    await state.storage.setAlarm(NOW + 1);
    await fire(w.scheduler);
    assert.equal(await state.storage.getAlarm(), NOW + 7000);
  },

  // canon:46nv0n — The instance's periodic work runs on one reconciling alarm, and no consumer sets a timer of its own
  "a firing reads no alarm and sets the one alarm once, to the earliest wake": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-assistant");
    register(hold, consumer("a", { due: () => NOW, wake: () => NOW + 30 }));
    register(hold, consumer("b", { due: () => NOW, wake: () => NOW + 20 }));
    register(hold, consumer("c", { due: () => NOW, wake: () => NOW + 10 }));
    await fire(w.scheduler);
    assert.deepEqual(w.alarm.log, [["set", NOW + 10]]);
  },

  // canon:wc98ny — While a firing runs, the alarm is never read or set in the past
  "a wake already past is set at the firing's end, never in the past": async (state) => {
    const w = world(state);
    let left = 2;
    register(
      w.hold("slice-operations"),
      consumer("ledger", {
        due: () => (left > 0 ? PAST : null),
        wake: () => (left > 0 ? PAST : null),
        run: () => {
          left--;
          w.clock.advance(40);
          return { endedRows: true };
        },
      }),
    );
    const report = await fire(w.scheduler);
    assert.equal(ms(report.next), NOW + 40);
    assert.equal(await state.storage.getAlarm(), NOW + 40);
  },

  // canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
  "a consumer whose due, wake or work throws is reported under its name; the others still run, and the alarm is set":
    async (state) => {
      for (const what of ["due", "wake", "run"] as const) {
        const w = world(state);
        const hold = w.hold(`slice-${what}`);
        const broke = () => {
          throw new Error(`${what} broke`);
        };
        register(
          hold,
          consumer("first", {
            phase: 1,
            due: what === "due" ? broke : () => NOW,
            wake: what === "wake" ? broke : () => NOW + 100,
            run: what === "run" ? broke : () => ({ endedRows: false }),
          }),
        );
        const second = consumer("second", { phase: 2, due: () => NOW, wake: () => NOW + 500 });
        register(hold, second);
        const report = await fire(w.scheduler);
        assert.deepEqual(report.threw, ["first"], what);
        assert.deepEqual(second.runs, [NOW], `${what}: the next consumer still ran`);
        const next = what === "wake" ? NOW + 500 : NOW + 100;
        assert.equal(ms(report.next), next, `${what}: the reconcile ran`);
        assert.equal(await state.storage.getAlarm(), next);
        await state.storage.deleteAlarm();
        await state.storage.deleteAll();
      }
    },

  // canon:e30e18 — A consumer that throws is reported under its own name, and every other consumer still runs
  "work that rejects is reported as thrown, and the consumer after it runs": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-assistant");
    register(
      hold,
      consumer("rejects", {
        phase: 1,
        due: () => NOW,
        wake: () => NOW + 3,
        run: () => Promise.reject(new Error("no")),
      }),
    );
    const after = consumer("after", { phase: 2, due: () => NOW });
    register(hold, after);
    const report = await fire(w.scheduler);
    assert.deepEqual([report.threw, report.ran, ms(report.next)], [["rejects"], ["after"], NOW + 3]);
  },

  // canon:mx4jbd — A consumer declares when it wakes, whether it is due, and what to do; the work is its owner's
  // canon:xpmx3r — Every cadence, batch size and delay belongs to the consumer's owner
  "the alarm lands exactly on the instant an owner's wake gives": async (state) => {
    for (const wake of [NOW + 1, NOW + 61 * SECOND, NOW + 30 * 24 * HOUR + 17]) {
      const w = world(state);
      register(w.hold("slice-network"), consumer("seal", { wake: () => wake }));
      await fire(w.scheduler);
      assert.equal(await state.storage.getAlarm(), wake);
      await state.storage.deleteAll();
    }
  },

  // canon:2nt1gv — A reconcile weighs every consumer's wake, not only those that just ran
  "a slow consumer's wake survives a fast one's going idle": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-operations");
    const interval = (name: string, period: number, fires: number) => {
      let next = NOW + period;
      let left = fires;
      const made = consumer(name, {
        due: () => (left > 0 ? next : null),
        wake: () => (left > 0 ? next : null),
        run: () => {
          left--;
          next += period;
          return { endedRows: false };
        },
      });
      register(hold, made);
      return made;
    };
    const fast = interval("fast", 1000, 3);
    const slow = interval("slow", 2500, 1);
    let alarm = ms(await start(w.scheduler));
    const chain: number[] = [];
    for (let i = 0; i < 20 && alarm !== null; i++) {
      chain.push(alarm);
      w.clock.set(alarm);
      alarm = ms((await fire(w.scheduler)).next);
    }
    assert.deepEqual(fast.runs, [NOW + 1000, NOW + 2000, NOW + 3000]);
    assert.deepEqual(slow.runs, [NOW + 2500], "the slow one ran between the fast one's, at its own interval");
    assert.deepEqual(chain, [NOW + 1000, NOW + 2000, NOW + 2500, NOW + 3000]);
    assert.equal(await state.storage.getAlarm(), null, "both idle: no alarm is held");
  },

  // canon:3sp61h — The scheduler tells each consumer the instant its own work began, and records it
  "each consumer is told the instant its own work began, not the firing's": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-assistant");
    const first = consumer("first", {
      phase: 1,
      due: () => NOW,
      run: () => {
        w.clock.advance(6000);
        return { endedRows: false };
      },
    });
    const second = consumer("second", { phase: 2, due: () => NOW });
    register(hold, first);
    register(hold, second);
    await fire(w.scheduler);
    assert.deepEqual([first.runs, second.runs], [[NOW], [NOW + 6000]]);
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a consumer whose work throws with its wake still past runs once, is held, and runs again after an arming": async (
    state,
  ) => {
    const w = world(state);
    const hold = w.hold("slice-operations");
    const stuck = consumer("stuck", {
      due: () => PAST,
      wake: () => PAST,
      run: () => {
        throw new Error("broke");
      },
    });
    register(hold, stuck);
    const first = await fire(w.scheduler);
    assert.deepEqual([first.threw, first.held, first.next], [["stuck"], ["stuck"], null], "held: it wants no wake");
    w.clock.set(NOW + 1000);
    const second = await fire(w.scheduler);
    assert.deepEqual([stuck.runs.length, second.threw], [1, []], "not run again");
    assert.equal(await state.storage.getAlarm(), null, "no alarm at or before now");
    w.clock.set(NOW + 2000);
    await arm(hold);
    assert.equal(stuck.runs.length, 1, "an arming runs nothing");
    w.clock.set(NOW + 3000);
    const third = await fire(w.scheduler);
    assert.deepEqual([stuck.runs.length, third.threw], [2, ["stuck"]], "released by the arming: run again");
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a consumer whose work ends but does not advance its wake is held, and released when its wake changes and at a start":
    async (state) => {
      const w = world(state);
      let wake = PAST;
      const flat = consumer("flat", { due: () => wake, wake: () => wake });
      register(w.hold("slice-operations"), flat);
      await fire(w.scheduler);
      w.clock.set(NOW + 10);
      await fire(w.scheduler);
      assert.equal(flat.runs.length, 1, "held");
      wake = NOW + 5000;
      w.clock.set(NOW + 20);
      const changed = await fire(w.scheduler);
      assert.equal(ms(changed.next), NOW + 5000, "its wake changed: released, and wanted at the new instant");
      assert.equal(flat.runs.length, 1, "not yet due");
      wake = PAST;
      w.clock.set(NOW + 30);
      await fire(w.scheduler);
      assert.equal(flat.runs.length, 2, "run, and held again");
      w.clock.set(NOW + 40);
      await fire(w.scheduler);
      assert.equal(flat.runs.length, 2);
      w.clock.set(NOW + 50);
      await start(w.scheduler);
      w.clock.set(NOW + 60);
      await fire(w.scheduler);
      assert.equal(flat.runs.length, 3, "a start releases it");
    },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a consumer whose work moves its wake later is not held, and one whose wake is ahead is never held": async (
    state,
  ) => {
    const w = world(state);
    const hold = w.hold("slice-operations");
    let wake: number | null = PAST;
    const mover = consumer("mover", {
      due: () => wake,
      wake: () => wake,
      run: (began) => {
        wake = mover.runs.length < 2 ? began + 1000 : null;
        return { endedRows: false };
      },
    });
    const later = consumer("later", { wake: () => NOW + 9000 });
    register(hold, mover);
    register(hold, later);
    const first = await fire(w.scheduler);
    assert.deepEqual([ms(first.next), first.held], [NOW + 1000, []], "its new wake, not held");
    w.clock.set(NOW + 1000);
    await fire(w.scheduler);
    assert.equal(mover.runs.length, 2, "it runs at that wake");
    w.clock.set(NOW + 2000);
    const third = await fire(w.scheduler);
    assert.deepEqual([ms(third.next), third.held], [NOW + 9000, []], "a wake later than now stays wanted");
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a consumer that holds itself is never held by the scheduler": async (state) => {
    const w = world(state);
    const own = consumer("deadline-recheck", { due: () => PAST, wake: () => PAST, holdsItself: true });
    register(w.hold("slice-operations"), own);
    await fire(w.scheduler);
    w.clock.set(NOW + 1000);
    const second = await fire(w.scheduler);
    assert.deepEqual([own.runs.length, second.held], [2, []]);
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a ledger whose rows share one past instant runs one row at each firing, as each run ends a row": async (state) => {
    const w = world(state);
    const rows = ["a", "b", "c"].map((id) => ({ id, dueAt: PAST, done: false }));
    const live = () => rows.filter((row) => !row.done);
    const ledger = consumer("pending-work", {
      due: (now) => ((live()[0]?.dueAt ?? Number.POSITIVE_INFINITY) <= now ? now : null),
      wake: () => live()[0]?.dueAt ?? null,
      run: () => {
        const row = live()[0];
        if (row) row.done = true;
        return { endedRows: row !== undefined };
      },
    });
    register(w.hold("slice-operations"), ledger);
    for (let i = 0; i < 3; i++) {
      w.clock.set(NOW + i * 1000);
      const report = await fire(w.scheduler);
      assert.deepEqual(report.held, [], `firing ${i}: a run that ended a row is not held`);
    }
    assert.deepEqual(
      rows.map((row) => row.done),
      [true, true, true],
    );
    w.clock.set(NOW + 3000);
    const last = await fire(w.scheduler);
    assert.deepEqual([ledger.runs.length, last.next], [3, null], "none left: not run, and no alarm wanted");
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "a ledger whose run ends no row, its wake past and unchanged, is held until an arming": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-operations");
    const ledger = consumer("pending-work", { due: () => PAST, wake: () => PAST, run: () => ({ endedRows: false }) });
    register(hold, ledger);
    await fire(w.scheduler);
    w.clock.set(NOW + 10);
    await fire(w.scheduler);
    assert.equal(ledger.runs.length, 1, "held: no row ended and the wake did not move");
    w.clock.set(NOW + 20);
    assert.equal((await fire(w.scheduler)).next, null, "wanting no wake");
    w.clock.set(NOW + 30);
    await arm(hold);
    w.clock.set(NOW + 40);
    await fire(w.scheduler);
    assert.equal(ledger.runs.length, 2, "an arming releases it");
  },

  // canon:06a5jy — Firing
  "when the scheduler's own admission is refused, no consumer runs, the code is reported and the alarm is still set":
    async (state) => {
      for (const [options, code] of [
        [{ admits: false }, "admission_unready"],
        [{ credential: "forged" }, "credential_unknown"],
      ] as const) {
        const w = world(state, options);
        const drain = consumer("drain", { due: () => "every_firing", wake: () => NOW + 60 * SECOND });
        register(w.hold("intake-capture"), drain);
        const report = await fire(w.scheduler);
        assert.deepEqual([report.admission, report.ran, drain.runs], [code, [], []]);
        assert.equal(ms(report.next), NOW + 60 * SECOND);
        await state.storage.deleteAll();
      }
    },

  // canon:06a5jy — Firing
  "a consumer's work is given the scheduler's call context": async (state) => {
    // The context came through no door, so it carries no caller source; and the world registers no key of caller
    // sources, which only the door waits for (`AdmissionUnready`).
    const w = world(state);
    const seen: unknown[] = [];
    register(w.hold("intake-capture"), {
      ...consumer("drain", { due: () => NOW }),
      run: async (ctx) => {
        seen.push([ctx.class, ctx.caller, ctx.sight.projects, ctx.session, ctx.source]);
        return { endedRows: false };
      },
    });
    await fire(w.scheduler);
    assert.deepEqual(seen, [["scheduler", "scheduler", "all", null, null]]);
  },

  // canon:06a5jy — Firing
  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  // canon:hkxjfr — Whether the scheduler is healthy is a signal for operating the instance, never shown to anyone; a stall recovers with no person acting
  "a refused firing over owed work sets no alarm at now and does not count as completed; the watchdog re-arms it":
    async (state) => {
      const w = world(state, { admits: false });
      const owed = consumer("drain", { due: () => PAST, wake: () => PAST });
      register(w.hold("intake-capture"), owed);
      register(w.hold("slice-assistant"), consumer("reap", { due: () => null, wake: () => NOW + HOUR }));
      const nexts: (number | null)[] = [];
      for (let i = 0; i < 4; i++) {
        w.clock.set(NOW + 10 * i);
        nexts.push(ms((await fire(w.scheduler)).next));
      }
      assert.deepEqual(nexts, [NOW + HOUR, NOW + HOUR, NOW + HOUR, NOW + HOUR], "only the wake still to come");
      assert.equal(await state.storage.getAlarm(), NOW + HOUR);
      assert.equal((await health(w.scheduler)).lastCompleted, null, "no refused firing completed");
      await state.storage.deleteAlarm();
      assert.equal((await watch(w.scheduler)).rearmed, true, "the watchdog brings the owed work back");
      assert.equal(await state.storage.getAlarm(), NOW + 30);
      assert.equal(owed.runs.length, 0);
    },

  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  // canon:18xbfb — An idle instance holds no alarm and spends nothing
  "a past wake whose consumer is not due, or whose due throws, keeps no alarm; one due later wants its due": async (
    state,
  ) => {
    const w = world(state);
    const hold = w.hold("slice-operations");
    const idle = consumer("idle", { due: () => null, wake: () => PAST });
    const broken = consumer("broken", {
      due: () => {
        throw new Error("no due");
      },
      wake: () => PAST,
    });
    register(hold, idle);
    register(hold, broken);
    const nexts: (number | null)[] = [];
    for (let i = 0; i < 4; i++) {
      w.clock.set(NOW + 10 * i);
      nexts.push(ms((await fire(w.scheduler)).next));
    }
    assert.deepEqual(nexts, [null, null, null, null]);
    assert.deepEqual([idle.runs, broken.runs], [[], []]);
    assert.equal(await state.storage.getAlarm(), null);
    const later = world(state);
    register(later.hold("slice-operations"), consumer("later", { due: () => NOW + MINUTE, wake: () => PAST }));
    assert.equal(ms(await start(later.scheduler)), NOW + MINUTE, "a past wake waits for the due it can run at");
  },

  // canon:3sp61h — The scheduler tells each consumer the instant its own work began, and records it
  "the instant each consumer's work began is recorded in the scheduler's memory": async (state) => {
    const w = world(state);
    const hold = w.hold("slice-assistant");
    register(
      hold,
      consumer("first", {
        phase: 1,
        due: () => NOW,
        run: () => {
          w.clock.advance(6000);
          return { endedRows: false };
        },
      }),
    );
    register(hold, consumer("second", { phase: 2, due: () => NOW }));
    await fire(w.scheduler);
    const kept = (await memoryOver(state).read()) as { began?: unknown };
    assert.deepEqual(kept.began, { first: NOW, second: NOW + 6000 });
  },

  // canon:8eyzpk — What the scheduler remembers between firings is re-derived from storage at every run
  "a damaged or older-shaped memory is read as nothing remembered, and the run proceeds": async (state) => {
    for (const stored of [
      "damaged",
      [1, 2, 3],
      {
        held: { drain: "yesterday" },
        inFlight: { drain: "now" },
        next: 7,
        began: null,
        lastCompleted: "x",
        watchdog: 3,
      },
      { heldConsumers: ["drain"], version: 1 },
    ]) {
      await memoryOver(state).write(stored);
      const w = world(state);
      const drain = consumer("drain", { due: () => NOW, wake: () => NOW + HOUR });
      register(w.hold("intake-capture"), drain);
      assert.equal(ms(await start(w.scheduler)), NOW + HOUR);
      const report = await fire(w.scheduler);
      assert.deepEqual([report.ran, report.threw, drain.runs], [["drain"], [], [NOW]], JSON.stringify(stored));
      assert.equal(ms((await health(w.scheduler)).lastCompleted), NOW);
      await state.storage.deleteAll();
    }
  },

  // canon:dvbx9r — A firing is idempotent on re-entry
  "a firing run again asks each consumer afresh, so work done is not done again, and leaves the same alarm and memory":
    async (state) => {
      const w = world(state);
      const rows = new Map<string, number>();
      const hold = w.hold("slice-operations");
      for (const name of ["one", "two", "three"]) {
        register(
          hold,
          consumer(name, {
            due: () => (rows.has(name) ? null : NOW),
            wake: () => NOW + HOUR,
            run: () => {
              rows.set(name, (rows.get(name) ?? 0) + 1);
              return { endedRows: true };
            },
          }),
        );
      }
      const first = await fire(w.scheduler);
      const memory = await memoryOver(state).read();
      const again = await fire(w.scheduler);
      assert.deepEqual([first.ran, again.ran], [["one", "three", "two"], []]);
      assert.deepEqual(
        [...rows],
        [
          ["one", 1],
          ["three", 1],
          ["two", 1],
        ],
        "each row's work done once",
      );
      assert.deepEqual(await memoryOver(state).read(), memory);
      assert.equal(await state.storage.getAlarm(), NOW + HOUR);
    },

  // canon:dvbx9r — A firing is idempotent on re-entry
  "a firing cut before its end and run again by the next start leaves the result of one that ran once": async (
    state,
  ) => {
    const rows = new Map<string, number>();
    const plan = (name: string) =>
      consumer(name, {
        due: () => (rows.has(name) ? null : NOW),
        wake: () => (rows.has(name) ? NOW + HOUR : NOW),
        run: () => {
          rows.set(name, (rows.get(name) ?? 0) + 1);
          return { endedRows: true };
        },
      });
    const cut = world(state);
    const hold = cut.hold("slice-operations");
    for (const name of ["one", "two"]) register(hold, plan(name));
    // The deploy cuts the firing at its reconcile: its consumers ran, and nothing was kept or set.
    const never = new Promise<void>(() => {});
    cut.alarm.set = () => never;
    cut.alarm.remove = () => never;
    void fire(cut.scheduler);
    await settle();
    assert.deepEqual(
      [...rows],
      [
        ["one", 1],
        ["two", 1],
      ],
    );
    assert.equal(await memoryOver(state).read(), null, "nothing was kept");
    const restarted = world(state);
    const again = restarted.hold("slice-operations");
    for (const name of ["one", "two"]) register(again, plan(name));
    assert.equal(ms(await start(restarted.scheduler)), NOW + HOUR);
    const report = await fire(restarted.scheduler);
    assert.deepEqual([report.ran, ms(report.next)], [[], NOW + HOUR]);
    assert.deepEqual(
      [...rows],
      [
        ["one", 1],
        ["two", 1],
      ],
      "each row's work done once",
    );
    assert.equal(await state.storage.getAlarm(), NOW + HOUR);
  },
});
