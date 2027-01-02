// An answer by the parts of its question: how far it goes, which lines stand beneath another, which differ, and what a second reply
// leaves of a first. All of it is invented, and no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerFromRecord, answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";
import { reply } from "./replies.ts";

const paper = (id: string, ...lines: readonly string[]): RecordPaper => ({
  ...{ id, title: `Paper ${id}`, day: null },
  pages: lines.length === 0 ? [] : [{ address: `${id}/1`, page: null, text: lines.join("\n\n") }],
});
const QUESTION = "Who won the bid and what was Bly paid?";
function came(papers: readonly RecordPaper[], given: unknown, before: AnswerFromRecord | null = null) {
  const { sent, result } = drive(answerFromRecord(HANDED, { question: QUESTION, papers, before }), inTurn(given));
  return { result, sent: sent.length, texts: result.sentences.map(({ text }) => text) };
}
const TABLE = [paper("a", "Vendor, Paid", "Bly, 4,100"), paper("b", "Osk won the bid.")];

// canon:b7szx9 — Six jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, evidence for and against a claim, and a question answered from the record
test("the program works out how far an answer goes, by its parts, and a heading stands behind the lines that answer", () => {
  const given = (asked: string) => ({
    parts: [
      { asked: '"Who won the bid"', lines: ["P2.1"], whole: true },
      { asked, lines: ["P1.2"], whole: false },
    ],
    with: [
      { lines: ["P1.2"], needs: ["P1.1"] },
      // It stands beside a line that answers nothing.
      { lines: ["P1.1"], needs: ["P2.1"] },
    ],
    differ: [],
  });
  const { result, sent, texts } = came(TABLE, given("what was Bly paid?"));
  assert.deepEqual([sent, texts], [1, ["Osk won the bid.", "Bly, 4,100", "Vendor, Paid"]]);
  const { sentences: _, ...rest } = result;
  assert.deepEqual(rest, {
    ...{ answers: "some", notAnswered: ["what was Bly paid"], isOpenUntold: false },
    parts: [
      { asked: "Who won the bid", lines: [0], isWhole: true },
      { asked: "what was Bly paid", lines: [1], isWhole: false },
    ],
    ...{
      with: [{ lines: [1], needs: [2], replaced: [] }],
      differ: [],
      differBy: [],
      twoAmounts: [],
      heads: [],
      namedAtFirst: [],
    },
    ...{ counted: null, mayBeMore: false, faults: [], open: null },
  });
  // Words that don't stand in the question tell nobody what is open.
  const { notAnswered, isOpenUntold, parts } = came(TABLE, given("the sum")).result;
  assert.deepEqual([notAnswered, isOpenUntold, parts[1]?.asked], [[], true, null]);
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a line that only differs is never dropped, and two that give the same figures don't differ by them", () => {
  const [low, same, high] = [
    "The fence cost $900.",
    "The fence cost nine hundred dollars ($900).",
    "The fence cost $950.",
  ];
  const differing = (lines: readonly string[], differ: unknown) => {
    const papers = lines.map((line, n) => paper(String(n), line));
    const { sent, result } = came(papers, { ...reply("all", ["P1.1"]), differ });
    return [sent, result.parts[0]?.lines, result.differ];
  };
  const both = [1, [0, 1], [[0, 1]]];
  assert.deepEqual(differing([low, high], [["P1.1", "P2.1"]]), both);
  assert.deepEqual(differing([low, high], ["P1.1", "P2.1"]), both);
  assert.deepEqual(differing([low, same], [["P1.1", "P2.1"]]), [1, [0, 1], []]);
  // What two lines with the same figures may clash by: a unit, a scale, a person, "not", and which figure stands where.
  for (const [one, other] of [
    ["The fee is $900 a month.", "The fee is $900 a year."],
    ["Bly holds 4.5 million gallons.", "Bly holds 4.5 thousand gallons."],
    ["Bly pays $900.", "Osk pays $900."],
    ["Bly owes $900.", "Bly doesn't owe $900."],
    ["Bly owes $900.", "Bly owes -$900."],
    ["Bly pays $900 and Osk $950.", "Bly pays $950 and Osk $900."],
  ] as const)
    assert.deepEqual(differing([one, other], [["P1.1", "P2.1"]]), both, other);
  assert.deepEqual(differing([low, same, high], [["P1.1", "P2.1", "P3.1"]]), [
    1,
    [0, 1, 2],
    [
      [0, 2],
      [1, 2],
    ],
  ]);
});

test("a whole second reply is the answer: a line of before that it leaves out stands last, but for a heading of a line kept", () => {
  const papers = [...TABLE, paper("d", "Dee, 90")];
  const { result: first } = came(papers, {
    ...reply("all", ["P1.2", "P3.1"]),
    with: [{ lines: ["P1.2"], needs: ["P1.1"] }],
  });
  assert.deepEqual(first.with, [{ lines: [0], needs: [2], replaced: [] }]);
  // P1.1 is the row of before, P1.2 its heading and P2.1 the line on Dee.
  const more = [paper("a"), paper("d"), paper("c", "Bly, 4,300")];
  const { result, texts } = came(more, reply("all", ["P1.1", "P3.1"]), first);
  assert.deepEqual(texts, ["Bly, 4,100", "Bly, 4,300", "Vendor, Paid", "Dee, 90"]);
  assert.deepEqual(
    [result.answers, result.with, result.namedAtFirst],
    ["all", [{ lines: [0], needs: [2], replaced: [] }], [3]],
  );
  // With none of its own the first answer stands as it was.
  assert.deepEqual(came(more, reply("none", []), first).result, first);
});
