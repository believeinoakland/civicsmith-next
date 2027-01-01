// Which act the team's AI settings offer for the counts: the one that begins their sharing, or the one that stops it.
import assert from "node:assert/strict";
import test from "node:test";
import { actsIn } from "@civicsmith/ui-shell";
import { switchesPart } from "../src/searching.ts";

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
test("counts that are shared are stopped by an act of its own, by which nothing leaves", () => {
  assert.deepEqual(actsIn(switchesPart(null, true, true)), ["stop_sharing_ai_counts"]);
  assert.deepEqual(actsIn(switchesPart(null, false, true)), ["share_ai_counts"]);
});
