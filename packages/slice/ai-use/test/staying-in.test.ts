// Stopping the sharing of counts is an act of its own, by which nothing leaves; the one that begins it keeps its weight.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import { workersSuite } from "@civicsmith/workers-test";
import { OPS } from "../src/declare.ts";

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
test("stopping says that nothing leaves, and an older page's on or off is taken by neither act", () => {
  const { shareCounts, stopSharingCounts } = OPS;
  assert.equal(describeOp(shareCounts.op).weight?.effectOutside, true);
  assert.equal(describeOp(stopSharingCounts.op).weight?.effectOutside, false);
  for (const { parse } of [shareCounts, stopSharingCounts])
    for (const on of [true, false]) assert.deepEqual(parse({ on }), { ok: false, code: "arguments_malformed" });
});

workersSuite(new URL("./workers/staying-in.cases.ts", import.meta.url));
