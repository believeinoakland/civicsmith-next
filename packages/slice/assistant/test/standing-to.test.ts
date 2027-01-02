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
    ...{ with: [{ at: 0, needs: [1, 2] }], first: [], replaced: [] },
  });
  // One that answers itself has its own place.
  assert.deepEqual(standing({ parts: answeredBy(0, 1, 2), with: beneath, namedAtFirst: [] }), {
    ...{ with: [], first: [], replaced: [] },
  });
  // With its next line in the one paper, and alone in the other.
  const twice = asShown([at("a", SOLD, "b"), at("c", LEASED)], PAPERS, judges);
  assert.deepEqual(twice.standing({ parts: answeredBy(0), with: beneath, namedAtFirst: [] }).with, [
    { at: 0, needs: [2] },
    { at: 1, needs: [2] },
  ]);
});

test("sentences that differ are told so where another is held back, and one that is left of two tells nothing of the other", () => {
  const held: Judges = (sentences) => sentences.map(({ words }) => (words === LEASED ? "quote_not_read" : null));
  const { differing, apart, isAll } = asShown([at("c", LEASED), at("a", SOLD), at("a", BACK)], PAPERS, held);
  assert.equal(isAll, false);
  assert.deepEqual(differing({ differ: [[0, 1], [1, 2], [2]], differBy: ["amount", "day", null] }), {
    ...{ differ: [[0, 1], [1]], differBy: ["day", null] },
  });
  const heads = [
    { number: "1204", lines: [0] },
    { number: "1377", lines: [1] },
  ];
  // Of two amounts or two numbers the one that is left tells nothing either.
  assert.deepEqual(
    apart({
      twoAmounts: [
        [[0], [1]],
        [[1], [2]],
      ],
      heads,
    }),
    { twoAmounts: [[[0], [1]]], heads: [] },
  );
  // An answer that an older release kept says nothing of proof.
  assert.deepEqual(differing({ differ: [[1, 2]] }), { differ: [[0, 1]], differBy: [null] });
});

test("an old line is told with all that may have replaced it, which no question may, and goes with any of them", () => {
  const [HEAD, NEW, OLD, ASKS] = [
    "Section 4 is replaced with the following:",
    "The fee is now $101,000.",
    "The fee is $90,000.",
    "Is the fee now $101,000?",
  ] as const;
  const papers = [
    { id: "a", pages: [{ address: "a/1", page: 1, text: `${HEAD} ${NEW}` }] },
    { id: "b", pages: [{ address: "b/1", page: 1, text: OLD }] },
    { id: "c", pages: [{ address: "c/1", page: 1, text: ASKS }] },
  ];
  const free: Judges = (sentences) => sentences.map(() => null);
  const named = [at("a", HEAD), at("a", NEW), at("b", OLD)];
  const stands = { parts: answeredBy(0, 1), with: [{ lines: [0, 1], needs: [2], replaced: [2] }] };
  const { standing } = asShown(named, papers, free, stands);
  assert.deepEqual(standing({ ...stands, namedAtFirst: [] }), {
    with: [
      { at: 0, needs: [2] },
      { at: 1, needs: [2] },
    ],
    ...{ first: [], replaced: [{ at: 2, by: [0, 1] }] },
  });
  const asking = { parts: answeredBy(0), with: [{ lines: [0], needs: [1], replaced: [1] }] };
  const asked = asShown([at("c", ASKS), at("b", OLD)], papers, free, asking);
  assert.deepEqual(asked.standing({ ...asking, namedAtFirst: [] }), {
    ...{ with: [{ at: 0, needs: [1] }], first: [], replaced: [] },
  });
  // What the check leaves out takes along what it may have replaced, and what stood only beneath it.
  const heldBack: Judges = (sentences) => sentences.map(({ words }) => (words === NEW ? "quote_not_read" : null));
  const left = asShown(named, papers, heldBack, stands);
  assert.deepEqual([left.sentences.map(({ words }) => words), left.isAll], [[HEAD], false]);
  const heading = { parts: answeredBy(1), with: [{ lines: [1], needs: [0], replaced: [] }] };
  assert.deepEqual(asShown(named.slice(0, 2), papers, heldBack, heading).sentences, []);
});
