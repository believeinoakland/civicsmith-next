import assert from "node:assert/strict";
import { test } from "node:test";
import { cpuProbe, makeMeter } from "../contract.ts";

// A clock that answers the listed readings in turn (the last one thereafter) and records each reading as an event.
function clock(values: readonly number[], events: unknown[]): () => number {
  let i = 0;
  return () => {
    const v = values[Math.min(i, values.length - 1)] ?? 0;
    i++;
    events.push(["now", v]);
    return v;
  };
}

test("a meter counts one call per use under its label, adds finite bytes only, counts before the work runs and returns its result", async () => {
  const m = makeMeter();
  let seenInside: unknown;
  const r1 = m.sync(
    "parse",
    () => {
      seenInside = m.report().segments.parse;
      return 7;
    },
    10,
  );
  assert.equal(r1, 7);
  assert.deepEqual(seenInside, { calls: 1, bytes: 10 }, "counted before fn ran");
  assert.equal(
    m.sync("parse", () => "x"),
    "x",
  );
  for (const b of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, undefined])
    m.sync("parse", () => 0, b);
  m.sync("parse", () => 0, -3);
  m.sync("parse", () => 0, 2.5);
  assert.deepEqual(m.report().segments.parse, { calls: 8, bytes: 9.5 });

  let awaitedInside: unknown;
  const r2 = await m.cpuAwait(
    "hash",
    async () => {
      awaitedInside = m.report().segments.hash;
      return "d";
    },
    4,
  );
  assert.equal(r2, "d", "cpuAwait awaits fn and returns its value");
  assert.deepEqual(awaitedInside, { calls: 1, bytes: 4 });
  assert.equal(await m.cpuAwait("hash", () => 3), 3, "a synchronous fn is also accepted");
  assert.deepEqual(m.report().segments.hash, { calls: 2, bytes: 4 });

  // A throwing or rejecting fn still leaves its call counted, and its error passes through unchanged.
  const boom = new Error("boom");
  assert.throws(
    () =>
      m.sync(
        "bad",
        () => {
          throw boom;
        },
        1,
      ),
    (e) => e === boom,
  );
  await assert.rejects(
    m.cpuAwait(
      "bad",
      async () => {
        throw boom;
      },
      2,
    ),
    (e) => e === boom,
  );
  await assert.rejects(
    m.cpuAwait("bad", () => Promise.reject(boom)),
    (e) => e === boom,
  );
  assert.deepEqual(m.report().segments.bad, { calls: 3, bytes: 3 });
});

test("a report sums every label, holds a copy of each label's count and carries no duration", async () => {
  const m = makeMeter();
  assert.deepEqual(m.report(), { workCalls: 0, workBytes: 0, segments: {} });
  m.sync("a", () => 0, 100);
  m.sync("a", () => 0, 50);
  m.sync("b", () => 0);
  await m.cpuAwait("c", async () => 0, 7);
  m.sync("__proto__", () => 0, 1);
  m.sync("constructor", () => 0, 2);
  const r = m.report();
  assert.deepEqual(Object.keys(r).sort(), ["segments", "workBytes", "workCalls"]);
  assert.equal(r.workCalls, 6);
  assert.equal(r.workBytes, 160);
  assert.deepEqual(Object.keys(r.segments).sort(), ["__proto__", "a", "b", "c", "constructor"].sort());
  assert.deepEqual(r.segments.a, { calls: 2, bytes: 150 });
  assert.deepEqual(r.segments.b, { calls: 1, bytes: 0 });
  assert.deepEqual(r.segments.c, { calls: 1, bytes: 7 });
  assert.deepEqual(Object.getOwnPropertyDescriptor(r.segments, "__proto__")?.value, { calls: 1, bytes: 1 });
  assert.deepEqual(r.segments.constructor, { calls: 1, bytes: 2 });
  for (const s of Object.values(r.segments)) assert.deepEqual(Object.keys(s).sort(), ["bytes", "calls"]);

  // A copy: the report is a fixed reading, independent of the meter in both directions.
  const segments = r.segments as Record<string, { calls: number; bytes: number }>;
  const a = segments.a;
  assert.ok(a);
  a.calls = 999;
  segments.z = { calls: 1, bytes: 1 };
  m.sync("a", () => 0, 1);
  assert.deepEqual(r.segments.a, { calls: 999, bytes: 150 }, "a later call does not change an earlier report");
  const r2 = m.report();
  assert.deepEqual(r2.segments.a, { calls: 3, bytes: 151 }, "changing a report does not change the meter");
  assert.equal(r2.segments.z, undefined);
  assert.equal(r2.workCalls, 7);
  // Meters are independent of each other.
  assert.notEqual(makeMeter(), m);
  assert.equal(makeMeter().report().workCalls, 0);
});

test("a probe left to its defaults runs steps 1 to 40 and stops once 20,000 ms have elapsed", async () => {
  const steps: number[] = [];
  const r = await cpuProbe({
    checkpoint: (s) => {
      steps.push(s);
    },
    now: () => 0,
    iterationsPerStep: 1,
  });
  assert.deepEqual(
    steps,
    Array.from({ length: 40 }, (_, i) => i + 1),
  );
  assert.equal(r.completed, 40);

  const b1 = await cpuProbe({ checkpoint: () => {}, now: clock([0, 19_999, 20_000], []), iterationsPerStep: 1 });
  assert.deepEqual(b1, { completed: 2, elapsedMs: 20_000, end: "budget_reached" });
});

test("a probe reads the clock once at the start, then per step measures and awaits its checkpoint before the next step", async () => {
  const events: unknown[][] = [];
  const now = clock([100, 101, 103, 106, 110], events);
  const gates: (() => void)[] = [];
  const checkpoint = (s: number, e: number): Promise<void> => {
    events.push(["checkpoint", s, e]);
    return new Promise((res) =>
      gates.push(() => {
        events.push(["resolved", s]);
        res();
      }),
    );
  };
  const p = cpuProbe({ checkpoint, startStep: 5, maxStep: 9, iterationsPerStep: 10, budgetMs: 1e9, now });
  // Each checkpoint is left pending until the test resolves it: no further reading, hence no step, may happen.
  for (let k = 0; k < 4; k++) {
    await new Promise((r) => setTimeout(r, 5));
    assert.equal(gates.length, k + 1, `step ${k + 1} has checkpointed and waits`);
    assert.equal(events.at(-1)?.[0], "checkpoint", "nothing ran while the checkpoint was pending");
    gates[k]?.();
  }
  const r = await p;
  assert.deepEqual(events, [
    ["now", 100],
    ["now", 101],
    ["checkpoint", 6, 1],
    ["resolved", 6],
    ["now", 103],
    ["checkpoint", 7, 3],
    ["resolved", 7],
    ["now", 106],
    ["checkpoint", 8, 6],
    ["resolved", 8],
    ["now", 110],
    ["checkpoint", 9, 10],
    ["resolved", 9],
  ]);
  assert.deepEqual(r, { completed: 9, elapsedMs: 10, end: "max_step_reached" });

  // A checkpoint that throws or rejects ends the probe with that error, and no further step runs.
  const boom = new Error("store down");
  const failing: ((s: number, e: number) => void | Promise<void>)[] = [
    () => {
      throw boom;
    },
    async () => {
      throw boom;
    },
  ];
  for (const cp of failing) {
    const ev: unknown[] = [];
    await assert.rejects(
      cpuProbe({ checkpoint: cp, now: clock([0, 1, 2, 3], ev), iterationsPerStep: 1 }),
      (e) => e === boom,
    );
    assert.equal(ev.length, 2, "the start's reading and the one step's, nothing after");
  }
});

test("after the first checkpointed step whose elapsed time reaches the budget, a probe ends with budget_reached and starts no other step", async () => {
  const cases: [number[], number, { completed: number; elapsedMs: number; end: string }][] = [
    [[0, 5, 10, 15], 10, { completed: 2, elapsedMs: 10, end: "budget_reached" }],
    [[0, 5, 12], 10, { completed: 2, elapsedMs: 12, end: "budget_reached" }],
    [[50, 50], 0, { completed: 1, elapsedMs: 0, end: "budget_reached" }],
    [[0, 30], 10, { completed: 1, elapsedMs: 30, end: "budget_reached" }],
  ];
  for (const [readings, budget, expect] of cases) {
    const ev: unknown[] = [];
    const cps: [number, number][] = [];
    const r = await cpuProbe({
      checkpoint: async (s, e) => {
        cps.push([s, e]);
      },
      now: clock(readings, ev),
      budgetMs: budget,
      iterationsPerStep: 1,
      maxStep: 40,
    });
    assert.deepEqual(r, expect);
    assert.equal(cps.length, expect.completed, "the budget step was checkpointed, and nothing after it");
    assert.deepEqual(cps.at(-1), [expect.completed, expect.elapsedMs]);
    assert.equal(ev.length, expect.completed + 1, "no further reading, so no further step");
  }
  // From a later start step, `completed` is the absolute step number.
  const r = await cpuProbe({
    checkpoint: () => {},
    now: clock([0, 1, 9], []),
    budgetMs: 9,
    startStep: 20,
    iterationsPerStep: 1,
  });
  assert.deepEqual(r, { completed: 22, elapsedMs: 9, end: "budget_reached" });
});

test("a probe that runs its last step under budget ends with max_step_reached, the last step and its elapsed time", async () => {
  const ev: unknown[] = [];
  const cps: [number, number][] = [];
  const r = await cpuProbe({
    checkpoint: (s, e) => {
      cps.push([s, e]);
    },
    now: clock([0, 2, 4, 6, 999], ev),
    maxStep: 3,
    budgetMs: 100,
    iterationsPerStep: 1,
  });
  assert.deepEqual(r, { completed: 3, elapsedMs: 6, end: "max_step_reached" });
  assert.deepEqual(cps, [
    [1, 2],
    [2, 4],
    [3, 6],
  ]);
  assert.equal(ev.length, 4, "the clock is not read again after the last step");
  // Resumed at a later start step.
  const r2 = await cpuProbe({
    checkpoint: () => {},
    now: clock([10, 11, 13], []),
    startStep: 38,
    maxStep: 40,
    budgetMs: 100,
    iterationsPerStep: 1,
  });
  assert.deepEqual(r2, { completed: 40, elapsedMs: 3, end: "max_step_reached" });
  // A probe started at its last step has no step to run: it checkpoints nothing and reports that step.
  const cps3: number[] = [];
  const r3 = await cpuProbe({
    checkpoint: (s) => {
      cps3.push(s);
    },
    now: clock([5, 77], []),
    startStep: 40,
    maxStep: 40,
  });
  assert.deepEqual(r3, { completed: 40, elapsedMs: 0, end: "max_step_reached" });
  assert.deepEqual(cps3, []);
});
