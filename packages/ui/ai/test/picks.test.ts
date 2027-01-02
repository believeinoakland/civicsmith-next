// The menus by which a member changes an answer of the papers' own sentences where it stands: which there are, what each does, and how
// the answer is drawn then.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AnswerSearched, AnswerSentence, RunResult } from "@civicsmith/slice-answer-check";
import { called, keysIn } from "@civicsmith/ui-shell";
import type { MemberPick } from "../src/adjusted.ts";
import { pickingOf } from "../src/picks.ts";
import { papersShown, searchedShown } from "../src/searched.ts";

const quote = (document: string, words: string): AnswerSentence => ({
  ...{ words, says: "quote" },
  rests: [{ on: "words", document: document as Id<string>, address: "page 1", quote: words }],
});
const [NINETY, INSPECTED, NINETY_FIVE, SIGNED, EIGHTY] = [
  "The price is $90,000.",
  "Only if inspected.",
  "The price is $95,000.",
  "Bo signed.",
  "The price was $80,000.",
] as const;
/** As `asRead` has them: the second is to be read with the first, and the last was named at first alone. */
const SENTENCES = [NINETY, INSPECTED, NINETY_FIVE, SIGNED, EIGHTY].map((words, n) => quote(`INFO-${n}`, words));
const SEARCHED: AnswerSearched = {
  ...{ answers: "some", notAnswered: ["who paid"], notes: [], counted: null, mayBeMore: false, words: [] },
  ...{ days: [], withoutDay: null, also: [], read: { pages: 5, papers: 5 } },
  ...{ differ: [[0, 2]], differBy: [null], with: [{ at: 0, needs: [1] }], first: [4], twoAmounts: [[[0], [2]]] },
  parts: [
    { asked: "the price", lines: [0, 2], isWhole: true },
    { asked: "who signed", lines: [3], isWhole: true },
    { asked: "who paid", lines: [], isWhole: false },
  ],
  notRead: {
    ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: 0 },
    ...{ isBeside: false, isAllSearchable: true },
  },
};

type Pressed = { readonly key: string; readonly label: string; readonly does: () => void };
/** The buttons of what is drawn, in their order. */
function pressesIn(drawn: unknown): readonly Pressed[] {
  if (Array.isArray(drawn)) return drawn.flatMap(pressesIn);
  if (drawn === null || typeof drawn !== "object") return [];
  if ("is" in drawn && drawn.is === "press" && "options" in drawn) return [drawn.options as Pressed];
  return Object.values(drawn).flatMap(pressesIn);
}
/** An answer as it is drawn by these picks; `press` gives the picks that stand once that button is pressed. */
function drawnBy(picks: readonly MemberPick[], sentences = SENTENCES, searched = SEARCHED) {
  let now = picks;
  const keeper = {
    pick: async (_: string, change: (stood: readonly MemberPick[]) => readonly MemberPick[]) => {
      now = change(picks);
    },
  };
  const picking = pickingOf(sentences, { searched }, { key: "t", mark: "m1", picks, kept: 0, notKept: null }, keeper);
  assert.ok(picking !== null);
  const views = papersShown(
    sentences.map(({ words }) => called(words)),
    sentences,
    searched,
    "t",
    { picking, rests: sentences.map(() => null) },
  );
  const below = searchedShown(searched, () => [], picking);
  const presses = pressesIn([views, below]);
  return {
    ...{ texts: views.map((view) => JSON.stringify(view)), below: keysIn(below), presses },
    press: (key: string): readonly MemberPick[] => {
      presses.find((one) => one.key === key)?.does();
      return now;
    },
  };
}
const key = (name: string) => `"screen.assistant.${name}"`;
const labelOf = ({ presses }: ReturnType<typeof drawnBy>, name: string) =>
  presses.filter((one) => one.key === name).map(({ label }) => label.replace("screen.assistant.", ""));

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("each sentence, each label on two of them and each open part has its menu", () => {
  const { presses } = drawnBy([]);
  assert.deepEqual(
    presses.map((one) => [one.key, one.label.replace("screen.assistant.", "")]),
    [
      ["line-t-0", "leave-out"],
      ["differ-t-0-0-same", "say-same"],
      ["two-t-0-0-differ", "say-differ"],
      ["two-t-0-0-same", "say-same"],
      ["line-t-1", "leave-out"],
      ["line-t-2", "leave-out"],
      ["differ-t-0-2-same", "say-same"],
      ["two-t-0-2-differ", "say-differ"],
      ["two-t-0-2-same", "say-same"],
      ["line-t-3", "leave-out"],
      ["line-t-4", "put-with-answer"],
      ["part-t-2", "say-answered"],
    ],
  );
  // One that gives a thing in two ways by itself has no such menu.
  const alone = drawnBy([], SENTENCES, { ...SEARCHED, differ: [[0]], twoAmounts: [] });
  assert.ok(alone.texts[0]?.includes(key("paper-differs")));
  assert.ok(!alone.presses.some((one) => one.key.startsWith("differ-")));
});

test("no menu stands where nothing of the papers was named, where less is seen, and until the answer is settled here", () => {
  const settled = { key: "t", mark: "m1", picks: [], kept: 0, notKept: null };
  const keeper = { pick: async () => {} };
  const of = (searched: Extract<RunResult, { readonly is: "answer" }>["searched"], over: object = {}) =>
    pickingOf(SENTENCES, searched === undefined ? {} : { searched }, { ...settled, ...over }, keeper);
  assert.equal(of(undefined), null);
  assert.equal(of({ withheld: true, notes: [] }), null);
  assert.equal(of(SEARCHED, { mark: null }), null);
  assert.equal(of(SEARCHED, { kept: null }), null);
  assert.equal(pickingOf(SENTENCES, { searched: SEARCHED }, settled, null), null);
  assert.ok(of(SEARCHED, { kept: null, notKept: "shared" }) !== null);
});

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("a sentence left out keeps its place and number and holds what went with it, and the same button puts it back", () => {
  const picks = drawnBy([]).press("line-t-0");
  const left = drawnBy(picks);
  assert.equal(left.texts.length, 4);
  const [first = "", second = ""] = left.texts;
  for (const piece of [key("left-out-by-you"), NINETY, INSPECTED]) assert.ok(first.includes(piece), piece);
  assert.ok(!first.includes(key("read-with")) && !first.includes(key("papers-differ")));
  assert.ok(first.includes(`${key("sentence-place")},"values":{"number":1}`));
  assert.ok(second.includes(`${key("papers-differ")},"values":{"number":1}`));
  // Of two amounts only one stands still.
  assert.ok(!second.includes(key("two-amounts")));
  assert.deepEqual(labelOf(left, "line-t-0"), ["put-back"]);
  assert.deepEqual(left.press("line-t-0"), []);
});

test("that two don't differ takes the AI's label away, and leaves one that is proved", () => {
  const picks = drawnBy([]).press("differ-t-0-2-same");
  const said = drawnBy(picks);
  assert.ok(said.texts[1]?.includes(key("you-said-same")));
  assert.deepEqual(labelOf(said, "differ-t-0-2-same"), ["put-back"]);
  assert.deepEqual(said.press("differ-t-0-0-same"), []);
  const proved = drawnBy(picks, SENTENCES, { ...SEARCHED, differBy: ["amount"], twoAmounts: [] }).texts[1] ?? "";
  const label = proved.indexOf(codeWord("answer-check.answer-searched.differ-by", "amount"));
  assert.ok(label >= 0 && label < proved.indexOf(key("you-said-same")));
});

test("a part whose only sentence was left out is told as open by the member's hand, and answered once they say so", () => {
  const picks = drawnBy([]).press("line-t-3");
  const left = drawnBy(picks);
  for (const name of ["as-left-open", "nothing-found-for"] as const)
    assert.ok(left.below.includes(`screen.assistant.${name}`), name);
  const answered = drawnBy(left.press("part-t-1"));
  assert.ok(answered.below.includes("screen.assistant.you-said-answered"));
  assert.ok(!answered.below.includes("screen.assistant.as-left-open"));
  // With no sentence left there is nothing that could answer it.
  const all = ["line-t-0", "line-t-2", "line-t-3"].reduce<readonly MemberPick[]>(
    (stand, one) => drawnBy(stand).press(one),
    [],
  );
  const none = drawnBy(all);
  assert.ok(none.below.includes("screen.assistant.as-left-nothing"));
  assert.ok(!none.presses.some((one) => one.key.startsWith("part-")));
});

test("a sentence put with the answer stands last, outside the fold of those beyond eight", () => {
  const lines = Array.from({ length: 11 }, (_, n) => quote(`INFO-${n}`, `Line ${n}.`));
  const searched: AnswerSearched = {
    ...{ ...SEARCHED, answers: "all", notAnswered: [], first: [10] },
    ...{ differ: [], differBy: [], with: [], parts: [], twoAmounts: [] },
  };
  const before = drawnBy([], lines, searched);
  assert.ok(before.texts.at(-1)?.includes(key("named-at-first")));
  const put = drawnBy(before.press("line-t-10"), lines, searched);
  assert.equal(put.texts.length, 10);
  assert.ok(put.texts[8]?.includes(key("more-sentences")));
  assert.ok(put.texts[9]?.includes("Line 10.") && !put.texts[9]?.includes(key("named-at-first")));
  assert.deepEqual(labelOf(put, "line-t-10"), ["take-out-again"]);
  assert.deepEqual(put.press("line-t-10"), []);
});

test("of two contracts one may stand alone, and the other's sentences are then one line that brings them back", () => {
  const searched: AnswerSearched = {
    ...{ ...SEARCHED, differ: [], differBy: [], twoAmounts: [] },
    heads: [
      { number: "1204", at: [0] },
      { number: "1377", at: [2] },
    ],
  };
  const only = drawnBy(drawnBy([], SENTENCES, searched).press("head-t-1204"), SENTENCES, searched);
  const [chosen = "", other = "", none = ""] = only.texts;
  assert.ok(chosen.includes(NINETY) && chosen.includes(INSPECTED) && !chosen.includes(key("left-out-by-you")));
  assert.ok(other.includes(`${key("left-out-number")},"values":{"number":"1377"}`) && other.includes(NINETY_FIVE));
  assert.ok(none.includes(SIGNED));
  assert.deepEqual(labelOf(only, "head-t-1204"), ["show-others"]);
  assert.deepEqual(labelOf(only, "head-t-1377"), ["show-others"]);
  assert.deepEqual(only.press("head-t-1377"), []);
});
