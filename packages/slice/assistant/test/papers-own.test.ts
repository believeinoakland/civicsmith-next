// How the sentences of papers stand in an answer, where a line that may change another is named itself.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSentence as Named } from "@civicsmith/found-ai-jobs";
import { asShown, type Judges } from "../src/papers-own.ts";

const [SOLD, BACK, LEASED] = ["The lot was sold.", "It was taken back.", "The pier was leased."] as const;
const PAGE = `${SOLD} ${BACK}`;
const PAPERS = [
  { id: "a", pages: [{ address: "a/1", page: 1, text: PAGE }] },
  { id: "b", pages: [{ address: "b/1", page: 1, text: LEASED }] },
  { id: "c", pages: [{ address: "c/1", page: 1, text: PAGE }] },
];
const at = (paper: string, text: string, ...others: readonly string[]): Named => ({
  ...{ paper, address: `${paper}/1`, text },
  copies: others.map((other) => ({ paper: other, address: `${other}/1`, text })),
});
/** It holds back what is sold where that stands alone. */
const judges: Judges = (sentences) => sentences.map(({ words }) => (words === SOLD ? "rests_on_nothing" : null));
const shownOf = (...named: readonly Named[]) => {
  const { sentences, notes } = asShown(named, PAPERS, judges);
  return [sentences.map(({ words, rests }) => [words, rests.length]), notes];
};

// canon:ej0xnp — The assistant answers only from what the team holds
test("a line that may change another stands once, and that one says where, whatever stands between and whichever comes first", () => {
  const around = (next: number, where: number) => [{ at: where, why: "next_shown", next }];
  assert.deepEqual(shownOf(at("a", SOLD), at("b", LEASED), at("a", BACK)), [
    [
      [SOLD, 1],
      [LEASED, 1],
      [BACK, 1],
    ],
    around(2, 0),
  ]);
  assert.deepEqual(shownOf(at("a", BACK), at("a", SOLD)), [
    [
      [BACK, 1],
      [SOLD, 1],
    ],
    around(0, 1),
  ]);
  // Both papers have both lines, and only the first's second line was named.
  assert.deepEqual(shownOf(at("a", SOLD, "c"), at("a", BACK)), [
    [
      [SOLD, 2],
      [BACK, 1],
    ],
    around(1, 0),
  ]);
  // The same words of another paper aren't what comes next here.
  assert.deepEqual(shownOf(at("a", SOLD), at("c", BACK)), [
    [
      [PAGE, 1],
      [BACK, 1],
    ],
    [{ at: 0, why: "with_next", ends: 17 }],
  ]);
});

test("the same words that the next line takes back in one paper alone stand there twice, and both are found by the one that was named", () => {
  const papers = [
    { id: "a", pages: [{ address: "a/1", page: 1, text: PAGE }] },
    { id: "b", pages: [{ address: "b/1", page: 1, text: SOLD }] },
    { id: "d", pages: [{ address: "d/1", page: 1, text: LEASED }] },
  ];
  const inFirst: Judges = (sentences) =>
    sentences.map(({ words, rests: [rest] }) =>
      words === SOLD && rest?.on === "words" && rest.document === "a" ? "rests_on_nothing" : null,
    );
  const { sentences, placesOf, isAll } = asShown([at("a", SOLD, "b"), at("d", LEASED)], papers, inFirst);
  assert.deepEqual(
    sentences.map(({ words }) => words),
    [PAGE, SOLD, LEASED],
  );
  assert.deepEqual([placesOf(0), placesOf(1), isAll], [[0, 1], [2], true]);
});
