// One sentence outside a case, held to the lists by which a case's marking is checked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type SeemsWhy, sentenceSeems } from "../contract.ts";

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
test("a sentence stated as an opinion or a question is told to read as a fact, and whether it says that it is a view", () => {
  const claims = ["The lease was approved without a vote."];
  const rows: readonly (readonly ["opinion" | "question", string, readonly SeemsWhy[], boolean])[] = [
    ["opinion", "The Harbor Master signed behind the Selectboard's back.", ["reads_as_fact"], false],
    ["opinion", "In our view: The Harbor Master signed behind the Selectboard's back.", ["reads_as_fact"], true],
    ["opinion", "The records should be open.", [], false],
    ["opinion", "We ask the Board to reopen it.", [], true],
    // What is quoted says nothing of whose view the sentence is.
    ["opinion", "It is unfair that they wrote “in our view”.", ["states"], false],
    ["opinion", "It is unfair that $4,200 was paid.", ["states"], false],
    ["opinion", "It is unfair that the lease was approved without a vote.", ["says_a_finding"], false],
    ["question", "Why did the mayor wait until the vote was over?", [], false],
    ["question", "The mayor met the builder.", ["reads_as_fact"], false],
  ];
  for (const [as, text, why, saysItsView] of rows)
    assert.deepEqual(sentenceSeems({ as, text }, { names: [], claims }), { why, saysItsView }, text);
  // A name is told only where the caller gives it.
  const named = { as: "opinion", text: "Bo Chen should explain it." } as const;
  assert.deepEqual(sentenceSeems(named, { names: [], claims: [] }).why, []);
  assert.deepEqual(sentenceSeems(named, { names: ["Bo Chen"], claims: [] }).why, ["states"]);
});
