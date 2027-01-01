// What comes next to a sentence and may change it, where it is one of the sentences shown.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { called } from "@civicsmith/ui-shell";
import { papersShown, saidWithNext } from "../src/searched.ts";

const WORDS = ["The lot was sold.", "The pier was leased.", "It was taken back."] as const;
const SENTENCES = WORDS.map((words): AnswerSentence => ({ words, says: "quote", rests: [] }));
const noteTo = (at: number, next: number): AnswerSearched["notes"] => [{ at, why: "next_shown", next }];
const drawn = (notes: AnswerSearched["notes"]) =>
  papersShown(
    WORDS.map((words) => called(words)),
    SENTENCES,
    { differ: [], notes },
  ).map((view) => JSON.stringify(view));
const PLACE = '"screen.assistant.sentence-place","values":{"number":3}';
const NEXT = `"${codeWord("answer-check.answer-searched.notes.why", "next_shown")}","values":{"number":3}`;

// canon:ej0xnp — The assistant answers only from what the team holds
test("a sentence that the next may change says which one that is, wherever it stands, and that one has its place above it", () => {
  const [sold = "", leased = "", back = ""] = drawn(noteTo(0, 2));
  assert.deepEqual(
    [sold, leased, back].map((one) => [one.includes(NEXT), one.includes(PLACE)]),
    [
      [true, false],
      [false, false],
      [false, true],
    ],
  );
  assert.ok(back.indexOf(PLACE) < back.indexOf(WORDS[2]));
});

test("to an AI what was said has such a line right behind the one that it may change", () => {
  const [sold, leased, back] = WORDS;
  assert.deepEqual(saidWithNext(SENTENCES, { notes: noteTo(0, 2) }), [sold, back, leased, back]);
  // It stands there already.
  assert.deepEqual(saidWithNext(SENTENCES, { notes: noteTo(1, 2) }), [sold, leased, back]);
});
