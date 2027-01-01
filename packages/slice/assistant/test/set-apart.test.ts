// The sentences of an answer that an AI set apart, as they are shown.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSentence as Named } from "@civicsmith/found-ai-jobs";
import { asShown, type Judges } from "../src/papers-own.ts";

const [SOLD, BACK, LEASED] = ["The lot was sold.", "It was taken back.", "The pier was leased."] as const;
const PAPERS = [
  { id: "a", pages: [{ address: "a/1", page: 1, text: `${SOLD} ${BACK}` }] },
  { id: "b", pages: [{ address: "b/1", page: 1, text: SOLD }] },
  { id: "c", pages: [{ address: "c/1", page: 1, text: LEASED }] },
];
const at = (paper: string, text: string, ...others: readonly string[]): Named => ({
  ...{ paper, address: `${paper}/1`, text },
  copies: others.map((other) => ({ paper: other, address: `${other}/1`, text })),
});
/** It holds back what was sold by the first paper, which takes that back in its next line. */
const judges: Judges = (sentences) =>
  sentences.map(({ words, rests: [rest] }) =>
    words === SOLD && rest?.on === "words" && rest.document === "a" ? "rests_on_nothing" : null,
  );

// canon:ej0xnp — The assistant answers only from what the team holds
test("one that may change what another says is never set apart, and one that stands twice is with both", () => {
  const { notes, apartOf } = asShown([at("a", SOLD), at("c", LEASED), at("a", BACK)], PAPERS, judges);
  assert.deepEqual(notes, [{ at: 0, why: "next_shown", next: 2 }]);
  assert.deepEqual([apartOf([0, 1]), apartOf([0, 2])], [[0, 1], [0]]);
  // With its next line in the one paper, and alone in the other.
  const twice = asShown([at("a", SOLD, "b"), at("c", LEASED)], PAPERS, judges);
  assert.deepEqual([twice.sentences.length, twice.apartOf([0])], [3, [0, 1]]);
});
