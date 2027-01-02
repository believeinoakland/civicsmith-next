// How a sentence that another one replaces is shown beneath that one, in the AI's word; how many stand beneath one before the rest folds;
// two amounts for one thing asked; and the headings under which the sentences of two contracts stand apart.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSearched, AnswerSentence, SearchedLeft } from "@civicsmith/slice-answer-check";
import { called } from "@civicsmith/ui-shell";
import { asRead, papersShown, saidWithNext } from "../src/searched.ts";
import { keysOf } from "./drawn.ts";
import { answered } from "./given.ts";

const WHOLE: AnswerSearched = {
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 4, papers: 4 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};
/** The sentences in the order read, each thing that is drawn as its text, and what an AI is told was said. */
function read(lines: readonly string[], searched: AnswerSearched | SearchedLeft) {
  const sentences = lines.map((words): AnswerSentence => ({ words, says: "quote", rests: [] }));
  const { sentences: all, searched: now = WHOLE } = asRead({ sentences, searched });
  const shown = papersShown(
    all.map(({ words }) => called(words)),
    all,
    "withheld" in now ? { ...now, differ: [] } : now,
  );
  return {
    ...{ texts: all.map(({ words }) => words), now, said: saidWithNext(all, now) },
    drawn: shown.map((view) => JSON.stringify(view)),
  };
}
const key = (name: string) => `"screen.assistant.${name}"`;
const withNumber = (name: string, number: number | string) =>
  `${key(name)},"values":{"number":${JSON.stringify(number)}}`;
const withCount = (name: string, count: number) => `${key(name)},"values":{"count":${count}}`;
/** Whether each of these stands in a text, one behind the other. */
function inTurn(text: string, ...pieces: readonly string[]): void {
  let from = 0;
  for (const piece of pieces) {
    const at = text.indexOf(piece, from);
    assert.ok(at >= 0, `${piece} in ${text.slice(from)}`);
    from = at + piece.length;
  }
}
const [NEW, OLD, OLDER, NOTE, HEAD] = [
  "The fee is now $101,000.",
  "The fee is $95,000.",
  "The fee is $90,000.",
  "It is paid in June.",
  "Section 4 is replaced with the following:",
] as const;
const SAID = "The AI says that another sentence here replaces this:";

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a replaced sentence stands first beneath the one that replaces it, and is told so as the AI's word", () => {
  const one = read([NEW, NOTE, OLD], {
    ...{ ...WHOLE, with: [{ at: 0, needs: [1, 2] }] },
    replaced: [{ at: 2, by: [0] }],
  });
  assert.deepEqual(one.texts, [NEW, OLD, NOTE]);
  assert.equal(one.drawn.length, 1);
  // The note is to be read with the new fee, and not with the old one right above it.
  inTurn(one.drawn[0] ?? "", withNumber("sentence-place", 1), NEW, key("replaces-this"), OLD);
  inTurn(one.drawn[0] ?? "", OLD, withNumber("read-with-number", 1), NOTE);
  assert.ok(!one.drawn[0]?.includes(key("read-with")));
  // An AI sees no number: what stands behind the old fee would be read as said of that.
  assert.deepEqual(one.said, [NEW, NOTE, SAID, OLD]);

  // Over the second old one the sentence above is the first old one.
  const two = read([NEW, OLD, OLDER], {
    ...{ ...WHOLE, with: [{ at: 0, needs: [1, 2] }] },
    replaced: [
      { at: 1, by: [0] },
      { at: 2, by: [0] },
    ],
  });
  inTurn(two.drawn[0] ?? "", withNumber("sentence-place", 1), NEW, key("replaces-this"), OLD);
  inTurn(two.drawn[0] ?? "", OLD, withNumber("sentence-replaces-this", 1), OLDER);
  // So it is where a note stands between.
  const noted = read([NEW, OLD], {
    ...{ ...WHOLE, with: [{ at: 0, needs: [1] }], notes: [{ at: 0, why: "around" }] },
    replaced: [{ at: 1, by: [0] }],
  });
  inTurn(noted.drawn[0] ?? "", NEW, withNumber("sentence-replaces-this", 1), OLD);
});

test("of several that may replace one none is named, and a sentence before them only says where the old one stands", () => {
  const several = read([HEAD, NEW, OLD], {
    ...WHOLE,
    with: [
      { at: 0, needs: [2] },
      { at: 1, needs: [2] },
    ],
    replaced: [{ at: 2, by: [0, 1] }],
  });
  assert.deepEqual(several.texts, [HEAD, OLD, NEW]);
  inTurn(several.drawn[0] ?? "", HEAD, key("other-replaces-this"), OLD);
  inTurn(several.drawn[1] ?? "", NEW, withNumber("read-with-sentence", 2));

  const later = read([NOTE, NEW, OLD], {
    ...WHOLE,
    with: [
      { at: 0, needs: [2] },
      { at: 1, needs: [2] },
    ],
    replaced: [{ at: 2, by: [1] }],
  });
  assert.deepEqual(later.texts, [NOTE, NEW, OLD]);
  inTurn(later.drawn[0] ?? "", NOTE, withNumber("read-with-sentence", 3));
  inTurn(later.drawn[1] ?? "", NEW, key("replaces-this"), withNumber("sentence-place", 3), OLD);
});

test("whoever may see less is shown a replaced sentence as such too", () => {
  const searched: SearchedLeft = {
    ...{ withheld: true, notes: [] },
    ...{ with: [{ at: 0, needs: [1, 2] }], replaced: [{ at: 2, by: [0] }] },
  };
  const left = read([NEW, NOTE, OLD], searched);
  assert.deepEqual(left.texts, [NEW, OLD, NOTE]);
  inTurn(left.drawn[0] ?? "", NEW, key("replaces-this"), OLD, NOTE);
  const sentences = [NEW, NOTE, OLD].map((words) => ({
    ...{ words, says: "quote" },
    rests: [{ on: "words", document: "INFO-1", address: "p5", quote: words }],
  }));
  const keys = keysOf(null, { why: "finished" }, answered({ sentences, withheld: ["no_longer_seen"], searched }));
  for (const name of ["replaces-this", "read-with-number", "left-out"] as const)
    assert.ok(keys.includes(`screen.assistant.${name}`), name);
});

test("beyond four that are to be read with one the rest folds, with their number", () => {
  const lines = [NEW, ...[1, 2, 3, 4, 5, 6].map((n) => `Condition ${n}.`)];
  const { drawn } = read(lines, { ...WHOLE, with: [{ at: 0, needs: [1, 2, 3, 4, 5, 6] }] });
  inTurn(drawn[0] ?? "", key("read-with"), "Condition 4.", "Condition 5.", "Condition 6.");
  assert.ok(drawn[0]?.includes(withCount("more-with", 2)));
  const four = read(lines.slice(0, 5), { ...WHOLE, with: [{ at: 0, needs: [1, 2, 3, 4] }] });
  assert.ok(!four.drawn[0]?.includes(key("more-with")));
});

test("beneath each of two amounts stands where the other is, and that they may be for two things", () => {
  const { drawn } = read([NEW, NOTE, OLD], { ...WHOLE, twoAmounts: [[[0], [2]]] });
  inTurn(drawn[0] ?? "", withNumber("sentence-place", 1), NEW, withNumber("two-amounts", 3));
  assert.ok(!drawn[1]?.includes(key("two-amounts")));
  inTurn(drawn[2] ?? "", withNumber("sentence-place", 3), OLD, withNumber("two-amounts", 1));
});

test("the sentences under each number of a contract stand under its heading, each with a fold of its own", () => {
  const lines = Array.from({ length: 10 }, (_, n) => `Line ${n}.`);
  const heads = [
    { number: "1204", at: [0, 2, 4, 6, 8] },
    { number: "1377", at: [1, 3] },
  ];
  const { texts, drawn, said, now } = read(lines, { ...WHOLE, heads });
  const order = [0, 2, 4, 6, 8, 1, 3, 5, 7, 9].map((n) => `Line ${n}.`);
  assert.deepEqual(texts, order);
  assert.ok(!("withheld" in now));
  assert.deepEqual(now.heads, [
    { number: "1204", at: [0, 1, 2, 3, 4] },
    { number: "1377", at: [5, 6] },
  ]);
  assert.equal(drawn.length, 3);
  const [one = "", other = "", none = ""] = drawn;
  inTurn(one, withNumber("under-number", "1204"), "Line 0.", "Line 6.");
  assert.ok(one.includes("Line 8.") && one.includes(withCount("more-sentences", 1)) && !one.includes("Line 1."));
  inTurn(other, withNumber("under-number", "1377"), "Line 1.", "Line 3.");
  assert.ok(!other.includes(key("more-sentences")));
  inTurn(none, key("under-none"), "Line 5.", "Line 7.");
  assert.ok(none.includes("Line 9.") && none.includes(withCount("more-sentences", 1)));
  assert.deepEqual(said, [
    ...["1204 stands in these sentences or in their papers' titles:", ...order.slice(0, 5)],
    ...["1377 stands in these sentences or in their papers' titles:", ...order.slice(5, 7)],
    ...["These stand under none of these numbers, or under more than one:", ...order.slice(7)],
  ]);
});
