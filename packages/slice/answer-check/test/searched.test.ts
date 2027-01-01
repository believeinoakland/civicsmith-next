// What is left of an answer that the program put together of the papers' own sentences, for whoever may see less of them.

import assert from "node:assert/strict";
import test from "node:test";
import { type AnswerSearched, type AnswerSentence, type RunResult, resultWithout } from "../contract.ts";
import { document, says, words } from "./support.ts";

const ROWS = "Osk Paving\t61,000\t74,000\nBly Electric\t12,000\t12,500, unless amended\nCole Roofing\t9,000\t9,100";
const LONG = `The contractor ${"and its agent ".repeat(120)}shall post a bond.`;
const MINUTES = document(
  "DOC-minutes",
  "Was the bond posted in time? The board approved the sale. But it was taken back in July.",
  ROWS,
  "RUMORS\n\nThe lot was sold in June.",
  LONG,
);
const LETTER = document("DOC-letter", "The sale is off.");
const named = (name: string, page: number, text: string): AnswerSentence =>
  says("quote", text, words(name, text, page));
/** Each of these would be held back, or may be, were an AI to give it as its own. */
const HELD_BACK = [
  named("DOC-minutes", 1, "Was the bond posted in time?"),
  named("DOC-minutes", 1, "The board approved the sale."),
  named("DOC-minutes", 2, "Osk Paving\t61,000\t74,000"),
  named("DOC-minutes", 2, "Bly Electric\t12,000\t12,500, unless amended"),
  named("DOC-minutes", 3, "RUMORS"),
  named("DOC-minutes", 3, "The lot was sold in June."),
  named("DOC-minutes", 4, LONG.slice(0, 1_499).trimEnd()),
];
const SEARCHED: AnswerSearched = {
  answers: "all",
  notAnswered: [],
  differ: [[0, 7]],
  notes: [{ at: 0, why: "asks" }],
  counted: null,
  mayBeMore: false,
  ...{ days: [], withoutDay: 1, also: [] },
  words: [{ says: "bond", byAi: false }],
  read: { pages: 5, papers: 2 },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
const RESULT: RunResult = {
  ...{ is: "answer", withheld: [], suggests: [], asksBack: null, offers: [], legal: false, determinations: [] },
  sentences: [...HELD_BACK, named("DOC-letter", 1, "The sale is off.")],
  searched: SEARCHED,
};

// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
test("a paper's own sentences stay as they were set, but for those of a paper that may be read no more", () => {
  const left = resultWithout(RESULT, [MINUTES], [], "no_longer_seen");
  assert.ok(left.is === "answer");
  assert.deepEqual(left.sentences, HELD_BACK);
  // Each number told of the letter too; what a sentence is that stays, did not.
  assert.deepEqual(left.searched, { withheld: true, notes: [{ at: 0, why: "asks" }] });
  assert.deepEqual(left.withheld, ["no_longer_seen"]);
  // Judged again, it is judged alike.
  assert.deepEqual(resultWithout(left, [MINUTES], [], "no_longer_seen"), left);
  const none = resultWithout(left, [LETTER], [], "left_project");
  assert.ok(none.is === "answer");
  assert.deepEqual(none.sentences, []);
});

test("words that aren't the quote's, or that stand elsewhere, don't stay by it", () => {
  const other: AnswerSentence = { ...named("DOC-letter", 1, "The sale is off."), words: "The sale is on." };
  const elsewhere = named("DOC-letter", 2, "The sale is off.");
  const left = resultWithout({ ...RESULT, sentences: [other, elsewhere] }, [LETTER], [], "no_longer_seen");
  assert.ok(left.is === "answer");
  assert.deepEqual(left.sentences, []);
});
