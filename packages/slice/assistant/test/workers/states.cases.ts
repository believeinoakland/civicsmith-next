import assert from "node:assert/strict";
import { PART_BOUNDS } from "@civicsmith/fleet-agent";
import type { RunContext } from "@civicsmith/kernel-credentials";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, HOUR, id, MINUTE, TIPS } from "@civicsmith/world";
import { begin, credentialed, openedAs } from "../../src/begin.ts";
import { move, type NotSo, type RunEvent } from "../../src/moves.ts";
import { carryOn } from "../../src/owed.ts";
import { type Run, runAt } from "../../src/runs.ts";
import { spentBy } from "../../src/spent.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import { world } from "./world.ts";

type At = "opening" | "working" | "waiting" | "between";
const OVER: RunContext = { kind: "project", item: TIPS as never };
const ENDS = { why: "finished" } as const;
/** An event of each name. */
const EVENTS: { readonly [E in RunEvent["event"]]: RunEvent } = {
  opened: { event: "opened" },
  handed_over: { event: "handed_over" },
  allowed: { event: "allowed" },
  cut_short: { event: "cut_short" },
  step_done: { event: "step_done", did: "plan", next: { step: "look", pass: 1 } },
  renewed: { event: "renewed" },
  hour_over: { event: "hour_over" },
  begun_again: { event: "begun_again" },
  silent: { event: "silent" },
  resumed: { event: "resumed" },
  waits: { event: "waits", wait: { for: "until", until: null, by: null } },
  news: { event: "news", news: "STN-1" },
  over: { event: "over", end: ENDS },
  ended: { event: "ended", end: { why: "stopped" } },
};
/** The events that bring a run begun to a state. */
const TO: { readonly [S in At]: readonly RunEvent["event"][] } = {
  opening: [],
  working: ["opened"],
  waiting: ["opened", "waits"],
  between: ["allowed"],
};

function driver(state: DurableObjectState, env: CasesEnv) {
  const w = world(state, env);
  const own = State.of(w.assistant);
  let quotes = 0;
  const start = (openedBy: Run["openedBy"] = "ask"): Run => {
    quotes += 1;
    const run = begun(openedBy, `quote-${quotes}`);
    const opened = w.credentials.open("ann", OVER);
    own.transact(null, (tx) => {
      credentialed(tx, run, `AIC-${opened}`);
      openedAs(tx, run, opened);
      return accept(true);
    });
    return now(run);
  };
  const begun = (openedBy: Run["openedBy"], shown: string) => {
    let run: Run | null = null;
    own.transact(null, (tx) => {
      run = begin(own, tx, {
        openedBy,
        part: "ask",
        member: actor("ann"),
        mintedBy: actor("ann"),
        over: OVER,
        shown,
        request: null,
        workKind: null,
        step: null,
        remakes: null,
        instructions: [],
        told: null,
        lens: { project: id(TIPS), lens: { inForce: false } },
        bar: null,
        question: null,
        allowed: PART_BOUNDS.ask.usual,
        agreed: [],
        replyIn: null,
        job: null,
        on: null,
        words: { asked: null, given: "What was paid?" },
      });
      return accept(true);
    });
    return run ?? assert.fail("no run was begun");
  };
  const now = (run: Run): Run => runAt(own, run.n) ?? assert.fail("the run is gone");
  const does = (run: Run, event: RunEvent): "moved" | NotSo => {
    const moved = own.transact(null, (tx) => move(own, tx, run.n, event));
    return moved.ok ? "moved" : moved.code;
  };
  return { w, own, start, now, does };
}

export const Cases = casesObject({
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a run moves from each state by the events its table names, to the state it names, and by no other": async (
    state,
    env,
  ) => {
    const { own, start, now, does, w } = driver(state, env);
    await w.ready();
    const table: { readonly [S in At]: { readonly [E in RunEvent["event"]]?: At | "ended" } } = {
      opening: { opened: "working", handed_over: "waiting", allowed: "between", cut_short: "ended" },
      working: {
        step_done: "working",
        renewed: "working",
        hour_over: "working",
        begun_again: "working",
        silent: "working",
        waits: "waiting",
        over: "ended",
        ended: "ended",
      },
      waiting: { resumed: "working", over: "ended", ended: "ended" },
      between: { news: "working", ended: "ended" },
    };
    for (const from of Object.keys(table) as At[])
      for (const [name, event] of Object.entries(EVENTS) as [RunEvent["event"], RunEvent][]) {
        const run = start(from === "between" ? "standing" : "ask");
        for (const step of TO[from]) assert.equal(does(run, EVENTS[step]), "moved");
        const before = now(run);
        assert.equal(before.work?.state, from);
        const to = table[from][name];
        assert.equal(does(run, event), to === undefined ? "not_so" : "moved", `${from}, ${name}`);
        const after = now(run);
        assert.equal(after.end === null ? after.work?.state : "ended", to ?? from, `${from}, ${name}`);
        if (after.end !== null) for (const again of Object.values(EVENTS)) assert.equal(does(run, again), "not_so");
      }
    // One that reads for a standing question outlives the end of a reading, and each has bounds of its own.
    const reads = start("standing");
    for (const event of ["allowed", "news", "over"] as const) assert.equal(does(reads, EVENTS[event]), "moved");
    assert.deepEqual([now(reads).work?.state, now(reads).work?.answer], ["between", 1]);
    assert.equal(does(reads, { event: "news", news: "STN-2" }), "moved");
    assert.deepEqual([now(reads).work?.answer, spentBy(own, now(reads), 2).passes], [2, 1]);
  },

  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "minutes count while a run works and never while it waits, and the fourth silence running ends it": async (
    state,
    env,
  ) => {
    const { own, start, now, does, w } = driver(state, env);
    await w.ready();
    const run = start();
    const minutes = () => spentBy(own, now(run), 1).minutes;
    does(run, EVENTS.opened);
    w.clock.advance(4 * MINUTE);
    assert.equal(minutes(), 4);
    does(run, EVENTS.waits);
    w.clock.advance(3 * HOUR);
    assert.equal(minutes(), 4);
    does(run, EVENTS.resumed);
    for (const silence of [1, 2, 3]) {
      w.clock.advance(MINUTE);
      const before = now(run).work;
      does(run, EVENTS.silent);
      const { work } = now(run);
      assert.equal(work?.silences, silence);
      assert.ok(work?.stretch !== before?.stretch && work?.step !== before?.step, "the step is begun again");
    }
    // The hour of a bearer is no silence, and a step done has them counted anew.
    does(run, EVENTS.hour_over);
    assert.equal(now(run).work?.silences, 3);
    does(run, EVENTS.silent);
    assert.deepEqual([now(run).end?.end, minutes()], [{ why: "no_sign_of_life" }, 7]);
    const other = start();
    for (const event of ["opened", "silent", "step_done"] as const) does(other, EVENTS[event]);
    assert.equal(now(other).work?.silences, 0);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:r5nsz0 — A run is driven and closed only by its principal
  "what a run's end asks of others is asked until it is answered, and the run is closed under its own credential":
    async (state, env) => {
      const { own, start, now, does, w } = driver(state, env);
      await w.ready();
      const run = start();
      const opened = now(run).run ?? assert.fail("the run has no id");
      does(run, EVENTS.opened);
      await carryOn(own, run.n);
      const [held] = w.worker.took;
      assert.deepEqual([held?.run, held?.segment], [opened, now(run).work?.stretch]);
      await carryOn(own, run.n);
      assert.equal(w.worker.took.length, 1);
      w.worker.is = "worker_unreachable";
      does(run, EVENTS.ended);
      await carryOn(own, run.n);
      assert.equal(w.credentials.runs.get(opened)?.closed, false);
      w.worker.is = "there";
      await carryOn(own, run.n);
      const credential = w.credentials.runs.get(opened);
      assert.deepEqual([credential?.closed, credential?.bearer], [true, null]);
      const asked = w.worker.dropped.length;
      await carryOn(own, run.n);
      assert.equal(w.worker.dropped.length, asked);
      assert.equal(w.worker.took.length, 1);
    },

  // canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "a run whose copy has no worker ends by that code, and one whose credential is over ends as such": async (
    state,
    env,
  ) => {
    const { own, start, now, does, w } = driver(state, env);
    await w.ready();
    w.worker.is = "worker_absent";
    const without = start();
    does(without, EVENTS.opened);
    await carryOn(own, without.n);
    assert.deepEqual(now(without).end?.end, { why: "refused", code: "assistant_unavailable", by: null });
    w.worker.is = "there";
    const over = start();
    does(over, EVENTS.opened);
    const credential = w.credentials.runs.get(String(now(over).run)) ?? assert.fail("no credential");
    credential.isOver = true;
    await carryOn(own, over.n);
    assert.deepEqual(now(over).end?.end, { why: "credential_ended" });
  },
});
