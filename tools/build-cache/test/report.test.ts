import assert from "node:assert/strict";
import { test } from "node:test";
import { codeOf, type Ending, failuresOf, type Summary, totalsOf } from "../src/report.ts";

const task = (name: string, status: string, seconds: number | null, exitCode = 0) => ({
  taskId: `@civicsmith/${name}`,
  hash: name,
  command: name.endsWith("#code") ? "<NONEXISTENT>" : "node",
  logFile: `${name}.log`,
  cache: { status },
  ...(seconds === null ? {} : { execution: { startTime: 0, endTime: seconds * 1000, exitCode } }),
});
const SUMMARY: Summary = {
  execution: { startTime: 0, endTime: 90_000 },
  tasks: [
    task("a#code", "MISS", null),
    task("a#test", "HIT", 0),
    task("b#test", "HIT", 0),
    task("c#test", "MISS", 70),
    task("d#test", "MISS", 5, 1),
    task("e#test", "MISS", null),
  ],
};

const ENDING: Ending = { code: 1, planned: 5, fromMachine: new Set(["b#test"]), signal: null };

test("the totals say what had passed before, what ran, what failed and what was slow", () => {
  assert.deepEqual(totalsOf(SUMMARY, ENDING), [
    "FAILED: 5 tasks in 1.5 minutes",
    "  2 had passed before (1 from the shared cache, 1 from this machine's)",
    "  2 ran, 1 failed, 1 not reached or not finished",
    "  failed: @civicsmith/d#test",
    "  slowest: @civicsmith/c#test 70 s",
  ]);
});

test("a run of one task says so in the singular", () => {
  assert.equal(
    totalsOf({ ...SUMMARY, tasks: [task("a#test", "HIT", 0)] }, { ...ENDING, code: 0, planned: 1 })[0],
    "Passed: 1 task in 1.5 minutes",
  );
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a run that was stopped, or whose summary leaves out a task it was to do, has not passed", () => {
  const done = { ...SUMMARY, tasks: [task("a#test", "HIT", 0)] };
  assert.equal(codeOf(done, { ...ENDING, code: 0, planned: 1 }), 0);
  const left = { ...ENDING, code: 0, planned: 3 };
  assert.equal(codeOf(done, left), 1);
  assert.deepEqual(totalsOf(done, left).slice(0, 3), [
    "FAILED: 3 tasks in 1.5 minutes",
    "  1 had passed before (1 from the shared cache, 0 from this machine's)",
    "  0 ran, 0 failed, 2 not reached or not finished",
  ]);
  const stopped = { ...left, planned: 1, signal: "SIGTERM" };
  assert.equal(codeOf(done, stopped), 143);
  assert.equal(totalsOf(done, stopped)[0], "CUT OFF by SIGTERM: 1 task in 1.5 minutes");
  assert.equal(codeOf(null, left), 1);
});

test("of a failed task only the failures are shown, or the log's end where it lists none", () => {
  const listed = failuresOf(SUMMARY, (path) => `${path}\n✔ fine\n✖ failing tests:\n\n✖ it breaks\n`);
  assert.equal(listed, "--- @civicsmith/d#test\n✖ failing tests:\n\n✖ it breaks\n\n");
  const long = Array.from({ length: 200 }, (_, n) => `line ${n}`).join("\n");
  const end = failuresOf(SUMMARY, () => long).split("\n");
  assert.equal(end[1], "line 50");
  assert.equal(end.at(-3), "(50 more lines in d#test.log)");
});
