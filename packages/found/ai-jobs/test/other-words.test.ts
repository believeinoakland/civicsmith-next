// The question for other words to search by, with replies written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { otherWords } from "../contract.ts";
import { drive, inTurn, onlyJob } from "./driven.ts";
import { HANDED, pinOf } from "./pin.ts";

const QUESTION = "Who mended the roof\nin 2051?";
function run(notAnswered: readonly string[], ...replies: readonly unknown[]) {
  const { sent, result } = drive(otherWords(HANDED, { question: QUESTION, notAnswered }), inTurn(...replies));
  return { sent, words: result.words.map(({ byAi }) => byAi), faults: result.faults };
}

test("the message, to the letter, and the version that its words have", () => {
  const { sent } = run([], { words: [] });
  assert.equal(
    sent[0]?.said,
    `A member asks of a team's papers:
Who mended the roof in 2051?
A search found nothing for this part of it: the whole question
The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight. Use no number, name or fact that the question doesn't have.
Answer with one JSON object and nothing else, with exactly this field:
- "words": a list of the words or short phrases, each in quotation marks`,
  );
  assert.ok(run(["Who mended", "in 2051"], { words: [] }).sent[0]?.said.includes("of it: Who mended ... in 2051\n"));
  assert.equal(
    pinOf(onlyJob(otherWords(HANDED, { question: QUESTION, notAnswered: [] })), new Map()),
    "0749ff767cfa921d0fa72e97ca24bba8f81f47a4b47bf0efb8ea923e8ffe4737",
  );
});

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("the words are the AI's own, each once, eight at most, and none with a figure that the question hasn't", () => {
  const given = ["reroofing", "reroofing", "roof repair 2052", "season\n2051", " ", 3];
  assert.deepEqual(run([], { words: given }).words, ["reroofing", "season 2051"]);
  assert.deepEqual(run([], { words: [..."abcdefghij"] }).words, [..."abcdefgh"]);
  assert.deepEqual(run([], { words: "reroofing, shingles" }).words, ["reroofing", "shingles"]);
  const none = run([], { words: [] });
  assert.deepEqual([none.sent.length, none.words, none.faults], [1, [], []]);
  const again = run([], { words: 5 }, { words: ["shingles"] });
  assert.deepEqual([again.sent.length, again.words, again.faults], [2, ["shingles"], []]);
});
