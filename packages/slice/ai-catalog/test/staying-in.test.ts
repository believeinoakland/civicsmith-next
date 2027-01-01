// Keeping a test's results is an act of its own, by which nothing leaves; the one that sends them keeps its weight.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import { OPS } from "../src/declare.ts";

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
test("keeping the results says that nothing leaves, and an older page's yes or no is taken by neither act", () => {
  const acts = [OPS.sendTestResults, OPS.keepTestResults];
  assert.deepEqual(
    acts.map(({ op }) => describeOp(op).weight?.effectOutside),
    [true, false],
  );
  for (const { parse } of acts)
    for (const send of [true, false])
      assert.deepEqual(parse({ test: "AITEST-1", send }), { ok: false, code: "arguments_malformed" });
});
