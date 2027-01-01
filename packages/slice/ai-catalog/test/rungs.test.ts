// What each act weighs for the member who presses it: what ends something for good says so, and only the act that asks
// why is called reasoned.
import assert from "node:assert/strict";
import { test } from "node:test";
import { OPS } from "../src/declare.ts";

// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
test("what is removed, stopped or sent is terminal; keeping everything from AI asks why; and every other act can be undone", () => {
  const weights = Object.values(OPS)
    .map(({ op }) => op.description)
    .filter(({ nature }) => nature === "authored")
    .map(({ name, weight }) => [String(name), weight?.rung ?? null] as const)
    .filter(([, rung]) => rung !== "reversible");
  assert.deepEqual(Object.fromEntries(weights), {
    remove_ai_check: "terminal",
    keep_from_ai: "reasoned",
    remove_own_ai: "terminal",
    stop_ai_test: "terminal",
    send_ai_test_results: "terminal",
  });
});
