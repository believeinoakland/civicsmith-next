// Which sentences an AI sets apart, as replaced or repeated by another: what is amiss in that alone unsettles nothing. No AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerFromRecord, answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, ...lines: readonly string[]): RecordPaper => ({
  ...{ id, title: `Paper ${id}`, day: null },
  pages: lines.length === 0 ? [] : [{ address: `${id}/1`, page: null, text: lines.join("\n\n") }],
});
const PRICES = [
  paper("a", "The price shall not exceed $210,000."),
  // It contradicts itself, and the next paper replaces it.
  paper("b", "The City pays one hundred ninety-eight thousand five hundred dollars ($189,500)."),
  paper("c", "The price is now $214,000."),
  paper("d", "The culvert costs $200,000."),
];
type Given = {
  readonly sentences: readonly string[];
  readonly differ?: readonly string[];
  readonly [name: string]: unknown;
};
function came(papers: readonly RecordPaper[], given: Given, before: AnswerFromRecord | null = null) {
  const reply = { answers: "all", differ: [], ...given, not_answered: "" };
  const question = "What does the culvert cost?";
  const { sent, result } = drive(answerFromRecord(HANDED, { question, papers, before }), inTurn(reply));
  const { answers, sentences, differ, apart, faults } = result;
  return { result, sent: sent.length, told: { answers, count: sentences.length, differ, apart, faults } };
}
const told = (count: number, apart: readonly number[], differ: AnswerFromRecord["differ"] = []) => ({
  ...{ answers: "all", count, differ, apart, faults: [] },
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a line that contradicts itself and was replaced: one that differs is never set apart, and else it may be", () => {
  const sentences = ["P1.1", "P2.1", "P3.1", "P4.1"];
  const cases: readonly (readonly [differ: readonly string[], marked: readonly string[], told: object])[] = [
    [["P3.1", "P4.1"], ["P2.1"], told(4, [1], [[2, 3]])],
    [["P2.1"], [], told(4, [], [[1]])],
    [["P2.1"], ["P2.1"], told(4, [], [[1]])],
    [["P2.1", "P4.1"], ["P2.1"], told(4, [], [[1, 3]])],
    [[], ["P2.1"], told(4, [1])],
  ];
  for (const [differ, marked, is] of cases) {
    const one = came(PRICES, { sentences, differ, replaced_or_same: marked });
    assert.deepEqual([one.sent, one.told], [1, is], JSON.stringify([differ, marked]));
  }
});

test("whatever stands in that list, nothing goes back for it, and what can't be meant is left out", () => {
  const sentences = ["P1.1", "P3.1"];
  const cases: readonly (readonly [given: unknown, count: number, apart: readonly number[]])[] = [
    ...([undefined, null, "none", [], ["P7.7"], ["P1"], ["None of them."]] as const).map(
      (one) => [one, 2, []] as const,
    ),
    ...([[{ line: "P1.1" }], ["P1.1 (see P3.1)"]] as const).map((one) => [one, 2, []] as const),
    ...(["P1.1", "P1.1,P9.9", ["sentence P1.1."], ["P1", "P1.1"]] as const).map((one) => [one, 2, [0]] as const),
    // One that wasn't named is named with it, and never are all set apart.
    [["P2.1"], 3, [1]],
    [["P1.1", "P3.1"], 2, []],
  ];
  for (const [given, count, apart] of cases) {
    const one = came(PRICES, { sentences, replaced_or_same: given });
    assert.deepEqual([one.sent, one.told], [1, told(count, apart)], JSON.stringify(given));
  }
  const none = came(PRICES, { answers: "none", sentences: [], replaced_or_same: ["P1.1"] });
  assert.deepEqual([none.sent, none.told], [1, { ...told(0, []), answers: "none" }]);
  // Under another name it is asked for again; given so once more, the answer stands without it.
  assert.deepEqual(came(PRICES, { sentences, replaced: ["P1.1"] }).told, told(2, []));
});

test("a sentence is set apart with all its named copies alone, and a second reply sorts those that it names", () => {
  const papers = [paper("a", "It costs $5."), paper("b", "It costs $5."), paper("c", "It costs $9 now.")];
  const sentences = ["P1.1", "P2.1", "P3.1"];
  assert.deepEqual(came(papers, { sentences, replaced_or_same: ["P1.1"] }).told, told(2, []));
  const { result: first, told: both } = came(papers, { sentences, replaced_or_same: ["P1.1", "P2.1"] });
  assert.deepEqual(both, told(2, [0]));

  // P1.1 and P2.1 are the two named before.
  const more = [paper("a"), paper("c"), paper("d", "It costs $12 from May.")];
  const second = (named: readonly string[], marked: readonly string[], differ: readonly string[] = []) =>
    came(more, { sentences: named, differ, replaced_or_same: marked }, first).told;
  assert.deepEqual(second(["P3.1"], []), told(3, [0]));
  assert.deepEqual(second(["P1.1", "P3.1"], []), told(3, []));
  assert.deepEqual(second(["P2.1", "P3.1"], ["P2.1"]), told(3, [0, 1]));
  assert.deepEqual(second(["P2.1", "P3.1"], ["P2.1", "P3.1"]), told(3, []));
  assert.deepEqual(second(["P1.1", "P3.1"], [], ["P1.1", "P3.1"]), told(3, [], [[0, 2]]));
  // A new copy repeats the sentence of before, which isn't set apart for that; and one that was stays so.
  const again = [paper("a"), paper("c"), paper("d", "It costs $5.", "It costs $12 from May.")];
  const copied = (from: AnswerFromRecord, marked: readonly string[]) =>
    came(again, { sentences: ["P3.1", "P3.2"], replaced_or_same: marked }, from).told;
  assert.deepEqual(copied({ ...first, apart: [] }, ["P3.1"]), told(3, []));
  assert.deepEqual(copied(first, ["P3.1"]), told(3, [0]));
  assert.deepEqual(copied(first, []), told(3, []));
  // An older release kept an answer without it.
  const { apart: _, ...older } = first;
  assert.deepEqual(came(more, { sentences: ["P3.1"], replaced_or_same: [] }, older).told, told(3, []));
});
