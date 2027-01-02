// How the sentences of an answer stand to each other as they are shown: which are to be read with which, and which were named at first alone.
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

/** One thing asked, answered by these. */
const answeredBy = (...lines: readonly number[]) => [{ asked: null, lines, isWhole: true }];

// canon:ej0xnp — The assistant answers only from what the team holds
test("one named at first that may change what another says is read with that one, and one that stands twice has its heading twice", () => {
  const { notes, standing } = asShown([at("a", SOLD), at("c", LEASED), at("a", BACK)], PAPERS, judges);
  assert.deepEqual(notes, [{ at: 0, why: "next_shown", next: 2 }]);
  const beneath = [{ lines: [0], needs: [1], replaced: [] }];
  assert.deepEqual(standing({ parts: answeredBy(0), with: beneath, namedAtFirst: [2] }), {
    ...{ with: [{ at: 0, needs: [1, 2] }], first: [] },
  });
  // One that answers itself has its own place.
  assert.deepEqual(standing({ parts: answeredBy(0, 1, 2), with: beneath, namedAtFirst: [] }), { with: [], first: [] });
  // With its next line in the one paper, and alone in the other.
  const twice = asShown([at("a", SOLD, "b"), at("c", LEASED)], PAPERS, judges);
  assert.deepEqual(twice.standing({ parts: answeredBy(0), with: beneath, namedAtFirst: [] }).with, [
    { at: 0, needs: [2] },
    { at: 1, needs: [2] },
  ]);
});

test("sentences that differ are told so where another is held back, and one that is left of two tells nothing of the other", () => {
  const held: Judges = (sentences) => sentences.map(({ words }) => (words === LEASED ? "quote_not_read" : null));
  const { differing, isAll } = asShown([at("c", LEASED), at("a", SOLD), at("a", BACK)], PAPERS, held);
  assert.equal(isAll, false);
  assert.deepEqual(differing({ differ: [[0, 1], [1, 2], [2]], differBy: ["amount", "day", null] }), {
    ...{ differ: [[0, 1], [1]], differBy: ["day", null] },
  });
  // An answer that an older release kept says nothing of proof.
  assert.deepEqual(differing({ differ: [[1, 2]] }), { differ: [[0, 1]], differBy: [null] });
});
