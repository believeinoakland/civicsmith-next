import assert from "node:assert/strict";
import { test } from "node:test";
import { failuresOf, type Summary, totalsOf } from "../src/report.ts";

const task = (name: string, status: string, source: string | null, seconds: number | null, exitCode = 0) => ({
  taskId: `@civicsmith/${name}`,
  hash: "0",
  command: name.endsWith("#code") ? "<NONEXISTENT>" : "node",
  logFile: `${name}.log`,
  cache: { status, ...(source === null ? {} : { source }) },
  ...(seconds === null ? {} : { execution: { startTime: 0, endTime: seconds * 1000, exitCode } }),
});
const SUMMARY: Summary = {
  execution: { startTime: 0, endTime: 90_000 },
  tasks: [
    task("a#code", "MISS", null, null),
    task("a#test", "HIT", "REMOTE", 0),
    task("b#test", "HIT", "LOCAL", 0),
    task("c#test", "MISS", null, 70),
    task("d#test", "MISS", null, 5, 1),
    task("e#test", "MISS", null, null),
  ],
};

test("the totals say what had passed before, what ran, what failed and what was slow", () => {
  assert.deepEqual(totalsOf(SUMMARY, 1), [
    "FAILED: 5 tasks in 1.5 minutes",
    "  2 had passed before (1 from the shared cache, 1 from this machine's)",
    "  2 ran, 1 failed, 1 not reached",
    "  failed: @civicsmith/d#test",
    "  slowest: @civicsmith/c#test 70 s",
  ]);
});

test("a run of one task says so in the singular", () => {
  assert.equal(
    totalsOf({ ...SUMMARY, tasks: [task("a#test", "HIT", "LOCAL", 0)] }, 0)[0],
    "Passed: 1 task in 1.5 minutes",
  );
});

test("of a failed task only the failures are shown, or the log's end where it lists none", () => {
  const listed = failuresOf(SUMMARY, (path) => `${path}\n✔ fine\n✖ failing tests:\n\n✖ it breaks\n`);
  assert.equal(listed, "--- @civicsmith/d#test\n✖ failing tests:\n\n✖ it breaks\n\n");
  const long = Array.from({ length: 200 }, (_, n) => `line ${n}`).join("\n");
  const end = failuresOf(SUMMARY, () => long).split("\n");
  assert.equal(end[1], "line 50");
  assert.equal(end.at(-3), "(50 more lines in d#test.log)");
});
