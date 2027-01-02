// Which sentences a phrase of the English list finds as a policy position: one of what those who govern should or
// shouldn't do, and not one in which the same words say something else.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PHRASINGS, positionFinder } from "../src/phrasings.ts";

const found = (sentence: string): readonly string[] =>
  (PHRASINGS.en?.position ?? []).filter((phrase) => positionFinder(phrase)(sentence));

// canon:n32n8k — In testimony prepared as the team's act, a sentence stating a policy position is pointed out for removal
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
test("what a body should never do, should not, must not or ought to is a position, each by one phrase", () => {
  for (const [sentence, phrase] of [
    ["The town should never lower a rent for any tenant.", "the town should never"],
    ["We think the City Council should not sell the pier.", "the city council should not"],
    ["The county must not close the clinic.", "the county must not"],
    ["The Selectboard ought to keep the ferry.", "the selectboard ought to"],
    ["The Board of Supervisors shouldn\u2019t wait.", "the board of supervisors shouldn't"],
  ] as const)
    assert.deepEqual(found(sentence), [phrase], sentence);
});

// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
test("the same words without a body before them, or a body whose rule is asked for or quoted, are none", () => {
  for (const sentence of [
    "This letter should not be read as legal advice.",
    "Please tell us why the town did not answer.",
    "Which rule says what the council must do?",
    "The townspeople should not have to ask twice.",
    "Section 12 says: “The board must not meet in secret.”",
    'By section 12 "the agency must not charge for a first copy".',
  ])
    assert.deepEqual(found(sentence), [], sentence);
});
