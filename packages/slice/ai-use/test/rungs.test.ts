// What each act weighs for the member who presses it: the answer that stands says so, and no act that asks no reason is
// called reasoned.
import assert from "node:assert/strict";
import { test } from "node:test";
import { OPS } from "../src/declare.ts";

// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
test("an answer on exploring stands; what was looked at is the member's own; and sharing counts is undone by stopping it", () => {
  const weights = Object.values(OPS)
    .map(({ op }) => op.description)
    .filter(({ nature }) => nature === "authored")
    .map(({ name, weight }) => [String(name), weight?.rung ?? null] as const);
  assert.deepEqual(Object.fromEntries(weights), {
    answer_ai_exploring: "terminal",
    mark_ai_attention_seen: null,
    share_ai_counts: "reversible",
    stop_sharing_ai_counts: "reversible",
  });
});
