// Which documents what a case states of a rule was worked out from.
import assert from "node:assert/strict";
import { test } from "node:test";
import { documentsOfRule } from "../contract.ts";
import { CONTRACT, none, told } from "./rules-support.ts";
import { MINUTES } from "./support.ts";

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
test("an outcome rests on every document laid, looked through or dated by, and on those with the rule's words", () => {
  assert.deepEqual([...documentsOfRule(told())].sort(), [CONTRACT, MINUTES].sort());
  assert.deepEqual([...documentsOfRule(none("no_list"))], []);
});
