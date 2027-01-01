// What a sentence says of an amount that a member entered and its source wasn't found to have.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSentences } from "../contract.ts";

const on = (text: string): readonly string[] =>
  checkSentences([{ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" }], {
    of: () => ({ texts: [], membersWords: ["90000", "$90,000"], claim: null, role: null }),
    names: [],
  }).map(({ code }) => code);

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a sentence that gives an amount as a member entered it rests on members' words", () => {
  for (const text of [
    "A member of the team entered 90,000",
    "A member of the team entered $90,000.",
    "We entered the amount of $90,000.",
    "As a member of the team entered it: $90,000",
    "$90,000 is what a member of the team entered, and not the source's own words.",
    "This amount was not found in the words cited for it. It is what a member of the team entered, and not the source's own words.",
    "At least one figure this rests on wasn’t found as entered in the words cited for it. The result rests on what a member of the team entered.",
  ])
    assert.deepEqual(on(text), [], text);
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("and one that states anything else, or another amount, doesn't pass by it", () => {
  for (const text of [
    "The office entered $90,000.",
    "In this case the clerk entered $90,000 in the books.",
    "A member of the team entered $90,000, and the clerk spent it.",
    "A member of the team entered $90,000 as the clerk spent it.",
    "A member of the team entered $90,000. The clerk spent it.",
    "The rent was $90,000.",
  ])
    assert.deepEqual(on(text), ["sentence_unsupported", "sentence_fact_not_cited"], text);
  assert.deepEqual(on("The team entered the building."), ["sentence_unsupported"]);
  assert.deepEqual(on("A member of the team entered $80,000."), ["sentence_fact_not_cited"]);
});
