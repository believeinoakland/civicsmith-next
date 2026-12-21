// The scheduler on the platform's own alarm, with the real clock: the alarm a start sets fires, the composition root's
// handler fires the scheduler, and the next alarm is set or deleted as the consumers want.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FiringReport, fire, type Scheduler, start } from "../../contract.ts";
import { consumer, register, testClock, world } from "./support.ts";

// What the object's alarm handler fires, set by the case running in that object, and how the case hears of it.
const firing = new WeakMap<DurableObjectState, { scheduler: Scheduler; fired(report: FiringReport): void }>();

const realClock = () => {
  const clock = testClock(Date.now());
  return Object.assign(clock, { now: () => Date.now() });
};

export const Cases = casesObject(
  {
    // canon:06a5jy — Firing
    // canon:446hnh — At a start the instance reconciles the alarm from durable state
    // canon:18xbfb — An idle instance holds no alarm and spends nothing
    "the alarm a start sets fires, its firing runs the due consumer, and an idle instance is left with no alarm":
      async (state) => {
        const w = world(state, { clock: realClock() });
        let done = false;
        const due = Date.now() + 20;
        const seen: (number | null)[] = [];
        const drain = consumer("drain", {
          due: () => (done ? null : due),
          wake: () => (done ? null : due),
          run: async () => {
            seen.push(await state.storage.getAlarm());
            done = true;
            return { endedRows: true };
          },
        });
        register(w.hold("intake-capture"), drain);
        const fired = new Promise<FiringReport>((resolve) =>
          firing.set(state, { scheduler: w.scheduler, fired: resolve }),
        );
        assert.equal(typeof (await start(w.scheduler)), "string");
        const report = await fired;
        assert.deepEqual([report.ran, report.next, drain.runs.length], [["drain"], null, 1]);
        assert.deepEqual(seen, [null], "while the firing runs, the platform holds no alarm");
        assert.equal(await state.storage.getAlarm(), null);
      },
  },
  async (state) => {
    const wired = firing.get(state);
    if (wired) wired.fired(await fire(wired.scheduler));
  },
);
