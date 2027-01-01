// What a sentence of a paper is, and why it isn't shown as one that stands by itself, for whoever may see less than all that was read.

import assert from "node:assert/strict";
import test from "node:test";
import { type AnswerSentence, type RunResult, resultWithout } from "../contract.ts";
import { document, says, words } from "./support.ts";

const LETTER = document("DOC-letter", "Was it paid?");
const MINUTES = document(
  "DOC-minutes",
  "The board approved the sale. It was taken back in July. The lot is Mr. Bly's.",
);
const named = (name: string, text: string): AnswerSentence => says("quote", text, words(name, text));
const BOTH = "The board approved the sale. It was taken back in July.";
const RESULT: RunResult = {
  ...{ is: "answer", withheld: [], suggests: [], asksBack: null, offers: [], legal: false, determinations: [] },
  sentences: [
    named("DOC-letter", "Was it paid?"),
    named("DOC-minutes", BOTH),
    named("DOC-minutes", "The lot is Mr. Bly's."),
  ],
  searched: {
    ...{ answers: "all", notAnswered: [], differ: [[0, 1]], counted: null, mayBeMore: false, words: [] },
    ...{ days: [], withoutDay: null, also: [] },
    notes: [
      { at: 0, why: "asks" },
      { at: 1, why: "with_next", ends: 28 },
      { at: 2, why: "around" },
    ],
    read: { pages: 2, papers: 2 },
    notRead: {
      ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
      ...{ isBeside: false, isAllSearchable: true },
    },
  },
};

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("each sentence that is left keeps its own word at its new place, and nothing else tells of what went", () => {
  const left = resultWithout(RESULT, [MINUTES], [], "no_longer_seen");
  assert.ok(left.is === "answer");
  // The letter's went, so that the two of the minutes stand first.
  assert.deepEqual(
    left.sentences.map((one) => one.words),
    [BOTH, "The lot is Mr. Bly's."],
  );
  assert.deepEqual(left.searched, {
    withheld: true,
    notes: [
      { at: 0, why: "with_next", ends: 28 },
      { at: 1, why: "around" },
    ],
  });
  const none = resultWithout(left, [LETTER], [], "left_project");
  assert.ok(none.is === "answer");
  assert.deepEqual(none.searched, { withheld: true, notes: [] });
});
