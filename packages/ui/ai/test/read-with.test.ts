// The order in which the sentences of an answer are read: each that answers with what it needs beneath it, and folded at the end those
// beyond eight and those that were named at first alone.
import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { called } from "@civicsmith/ui-shell";
import { asRead, papersShown, saidWithNext } from "../src/searched.ts";

const searchedWith = (own: Partial<AnswerSearched>): AnswerSearched => ({
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 4, papers: 4 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
  ...own,
});
/** The sentences in the order read, what stands of them, and what is drawn. */
function read(lines: readonly string[], own: Partial<AnswerSearched>) {
  const sentences = lines.map((words): AnswerSentence => ({ words, says: "quote", rests: [] }));
  const { sentences: all, searched } = asRead({ sentences, searched: searchedWith(own) });
  assert.ok(searched !== undefined && !("withheld" in searched));
  const shown = papersShown(
    all.map(({ words }) => called(words)),
    all,
    searched,
  );
  return { all, searched, drawn: shown.map((view) => JSON.stringify(view)) };
}
const numbered = (key: string, number: number) => `"screen.assistant.${key}","values":{"number":${number}}`;

// canon:ej0xnp — The assistant answers only from what the team holds
test("a heading stands beneath the first line that needs it and is told by its place at the next, and what was named at first folds last", () => {
  const [ONE, TWO, HEADING, EARLIER] = ["Bly, $9", "Cole, $5", "Vendor, Paid", "Dee, $2"] as const;
  const { all, searched, drawn } = read([ONE, TWO, HEADING, EARLIER], {
    with: [
      { at: 0, needs: [2] },
      { at: 1, needs: [2] },
    ],
    ...{ first: [3], differ: [[0, 1]], notes: [{ at: 3, why: "next_shown", next: 0 }] },
  });
  assert.deepEqual(
    all.map(({ words }) => words),
    [ONE, HEADING, TWO, EARLIER],
  );
  assert.deepEqual([searched.differ, searched.first], [[[0, 2]], [3]]);
  const [one = "", two = "", first = ""] = drawn;
  assert.equal(drawn.length, 3);
  assert.ok(one.includes(ONE) && one.includes('"screen.assistant.read-with"') && one.includes(HEADING));
  assert.ok(two.includes(TWO) && two.includes(numbered("read-with-sentence", 2)) && !two.includes(HEADING));
  assert.ok(two.includes(numbered("papers-differ", 1)));
  assert.ok(first.includes('"screen.assistant.named-at-first"') && first.includes(EARLIER));
  // To an AI too it is said of the last; and the line that may change that one stands behind it as that.
  const [line, next] = [
    "Named at first, before the AI had seen all the pages:",
    "What comes next in the paper may change what this says:",
  ];
  assert.deepEqual(saidWithNext(all, searched), [ONE, HEADING, TWO, line, EARLIER, next, ONE]);
});

test("beyond eight sentences that answer the rest folds, with their number", () => {
  const lines = Array.from({ length: 10 }, (_, n) => `Line ${n}.`);
  const { drawn } = read(lines, {});
  assert.equal(drawn.length, 9);
  const last = drawn[8] ?? "";
  assert.ok(last.includes('"screen.assistant.more-sentences","values":{"count":2}'));
  assert.ok(last.includes("Line 8.") && last.includes("Line 9."));
  assert.equal(read(lines.slice(0, 8), {}).drawn.length, 8);
});
