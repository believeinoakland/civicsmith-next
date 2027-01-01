// What each act weighs for the member who presses it: what ends something for good says so, and no act that asks no
// reason is called reasoned.
import assert from "node:assert/strict";
import { test } from "node:test";
import { OPS } from "../src/declare.ts";

// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
test("what is chosen once, or taken away, is terminal; the member's own settings have no rung; and every other act can be undone", () => {
  const weights = Object.values(OPS)
    .map(({ op }) => op.description)
    .filter(({ nature }) => nature === "authored")
    .map(({ name, weight }) => [String(name), weight?.rung ?? null] as const)
    .filter(([, rung]) => rung !== "reversible");
  assert.deepEqual(Object.fromEntries(weights), {
    choose_assistant: "terminal",
    remove_ai_key_store: "terminal",
    remove_ai_account: "terminal",
    switch_ai_suggestions: null,
    rank_ai_accounts: null,
    prefer_ai: null,
    agree_to_ai_recipient: null,
  });
});
