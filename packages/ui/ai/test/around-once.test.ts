// That what stands around a sentence may change what it says: beneath each of a few, and once for all where many have it.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { called, keysIn } from "@civicsmith/ui-shell";
import { papersShown } from "../src/searched.ts";

const WORDS = ["One was sold.", "Two were sold.", "Was it paid?", "Four were sold."];
const WHOLE = codeWord("answer-check.answer-searched.notes.why", "around");
const ASKS = codeWord("answer-check.answer-searched.notes.why", "asks");
const around = (...at: readonly number[]): AnswerSearched["notes"] => at.map((one) => ({ at: one, why: "around" }));
const keysOf = (notes: AnswerSearched["notes"]) =>
  papersShown(
    WORDS.map((words) => called(words)),
    WORDS.map((words): AnswerSentence => ({ words, says: "quote", rests: [] })),
    { differ: [], notes },
  ).map(keysIn);

// canon:ej0xnp — The assistant answers only from what the team holds
test("two sentences have the word beneath them, and from three on it stands once above all, with a mark beneath each", () => {
  const asks = { at: 2, why: "asks" } as const;
  // What a sentence is otherwise stays with it, and counts for none of the three.
  assert.deepEqual(keysOf([...around(0, 3), asks]), [[WHOLE], [], [ASKS], [WHOLE]]);
  const mark = "screen.assistant.around-it";
  assert.deepEqual(keysOf([...around(0, 1, 3), asks]), [
    ["screen.assistant.around-says"],
    [mark],
    [mark],
    [ASKS],
    [mark],
  ]);
});
