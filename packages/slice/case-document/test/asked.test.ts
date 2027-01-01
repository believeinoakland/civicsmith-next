// What is asked by a determination of a case, and what is stated there.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CaseDetermination, caseEvidence } from "../contract.ts";
import { byRules, told } from "./rules-support.ts";
import { caseOf, determination, judged } from "./support.ts";

const heldOf = (one: CaseDetermination) =>
  caseEvidence(caseOf({ determinations: [one] })).of({ to: "determination", item: 0 }) ?? assert.fail("nothing held");

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
test("a question that an unclear outcome leaves open stands apart from what the determination states", () => {
  const asks = "Did 12 boats leave before the vote?";
  const open = judged({ outcome: "unclear", questions: [asks] });
  const held = heldOf(determination({ norms: [open], cause: "not_established" }));
  assert.deepEqual(held.membersWords, [asks]);
  assert.ok(!held.texts.includes(asks));
  for (const stated of ["Every lease is put to a vote", "The Board approved this one with none"])
    assert.ok(held.texts.includes(stated), stated);
  assert.equal(heldOf(determination()).membersWords, undefined);
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("so does what a rule's list asks, with the ways it may be read, and the rule's own words are stated", () => {
  const { texts, membersWords = [] } = heldOf(byRules([told()]));
  for (const asked of ["Is it over $50,000?", "Was it by noon?", "by the clock of the clerk"])
    assert.deepEqual([membersWords.includes(asked), texts.includes(asked)], [true, false], asked);
  for (const stated of ["contract over $50,000", "The contract is for $72,000. The rule was not followed."])
    assert.deepEqual([membersWords.includes(stated), texts.includes(stated)], [false, true], stated);
});
