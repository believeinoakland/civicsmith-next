// The sentences that an AI set apart stand last, and every place that one tells of another is that of the order shown.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";
import { called } from "@civicsmith/ui-shell";
import { asRead, papersShown, saidWithNext } from "../src/searched.ts";

const [MOST, TWOFOLD, NOW, OTHER] = [
  "It shall not exceed $210,000.",
  "The City pays one hundred ninety-eight thousand five hundred dollars ($189,500).",
  "The price is now $214,000.",
  "It costs $200,000.",
] as const;
const sentences = [MOST, TWOFOLD, NOW, OTHER].map((words): AnswerSentence => ({ words, says: "quote", rests: [] }));
const searchedWith = (own: Partial<AnswerSearched>): AnswerSearched => ({
  ...{ answers: "all", notAnswered: [], differ: [], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 4, papers: 4 } },
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
  ...own,
});
const wordsOf = (all: readonly AnswerSentence[]) => all.map(({ words }) => words);
const HEADING = '"screen.assistant.set-apart"';
const TWO_WAYS = '"screen.assistant.paper-differs"';
/** The sentences in the order shown, and what is drawn of each, with the line over those set apart. */
function read(own: Partial<AnswerSearched>) {
  const { sentences: all, searched } = asRead({ sentences, searched: searchedWith(own) });
  assert.ok(searched !== undefined && !("withheld" in searched));
  const shown = papersShown(
    all.map(({ words }) => called(words)),
    all,
    searched,
  );
  return { all, searched, drawn: shown.map((view) => JSON.stringify(view)) };
}
const numbered = (key: string, number: number) => `"${key}","values":{"number":${number}}`;

// canon:ej0xnp — The assistant answers only from what the team holds
test("what was set apart stands last beneath its own line, and the places told are those shown", () => {
  const notes: AnswerSearched["notes"] = [
    { at: 1, why: "next_shown", next: 2 },
    { at: 3, why: "asks" },
  ];
  const { all, searched, drawn } = read({ apart: [1], differ: [[2, 3]], notes });
  assert.deepEqual(wordsOf(all), [MOST, NOW, OTHER, TWOFOLD]);
  assert.deepEqual(searched.notes, [
    { at: 3, why: "next_shown", next: 1 },
    { at: 2, why: "asks" },
  ]);
  const [most = "", now = "", other = "", over = "", last = ""] = drawn;
  assert.equal(drawn.length, 5);
  assert.ok(most.includes(MOST) && over.includes(HEADING) && last.includes(TWOFOLD));
  assert.ok(now.includes(NOW) && now.includes(numbered("screen.assistant.papers-differ", 3)));
  assert.ok(other.includes(OTHER) && other.includes(numbered("screen.assistant.papers-differ", 2)));
  assert.ok(last.includes(numbered(codeWord("answer-check.answer-searched.notes.why", "next_shown"), 2)));
  // To an AI too it is said that the last was set apart; and the line that may change that one, which wasn't, stands behind it as that.
  const [line, next] = [
    "Set apart by the AI, as replaced or repeated by another sentence here:",
    "What comes next in the paper may change what this says:",
  ];
  assert.deepEqual(saidWithNext(all, searched), [MOST, NOW, OTHER, line, TWOFOLD, next, NOW]);
});

test("a sentence that gives a thing in two ways says so where it differs, and not where it is only set apart", () => {
  const differs = read({ apart: [], differ: [[1]] });
  assert.deepEqual(wordsOf(differs.all), [MOST, TWOFOLD, NOW, OTHER]);
  assert.deepEqual(
    differs.drawn.map((one) => [one.includes(HEADING), one.includes(TWO_WAYS)]),
    [
      [false, false],
      [false, true],
      [false, false],
      [false, false],
    ],
  );
  const apart = read({ apart: [1] }).drawn;
  assert.deepEqual([apart.length, apart.some((one) => one.includes(TWO_WAYS))], [5, false]);
  // An answer that an older release kept has none set apart.
  const older = read({});
  assert.deepEqual([wordsOf(older.all), older.drawn.length], [[MOST, TWOFOLD, NOW, OTHER], 4]);
});
