// What a second reply leaves of two lines that differed in the first answer, where it names one of them alone. All of it is invented, and no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerFromRecord, answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const [LOW, HIGH, NOTE] = ["The fence cost $900.", "The fence cost $950.", "Some of it was for the gate."] as const;
const paper = (id: string, ...lines: readonly string[]): RecordPaper => ({
  ...{ id, title: `Paper ${id}`, day: null },
  pages: lines.length === 0 ? [] : [{ address: `${id}/1`, page: null, text: lines.join("\n\n") }],
});
const came = (papers: readonly RecordPaper[], given: unknown, before: AnswerFromRecord | null) =>
  drive(answerFromRecord(HANDED, { question: "What did the fence cost?", papers, before }), inTurn(given)).result;
const FIRST = came(
  [paper("a", LOW), paper("b", HIGH, NOTE)],
  {
    parts: [{ asked: "", lines: ["P1.1", "P2.1"], whole: true }],
    with: [{ lines: ["P2.1"], needs: ["P2.2"] }],
    differ: [["P1.1", "P2.1"]],
  },
  null,
);
/** The second reply, with a line of a new paper, P3.1. */
function second(line: string, given: unknown) {
  const { sentences, ...rest } = came([paper("a"), paper("b"), paper("c", line)], given, FIRST);
  return { ...rest, texts: sentences.map(({ text }) => text) };
}

// canon:b7szx9 — Six jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, evidence for and against a claim, and a question answered from the record
test("the other line still answers beside the one named again, with what it needed, and no more is answered by it", () => {
  const PAID = "The fence was paid for on Monday.";
  const { texts, parts, differ, answers, notAnswered, ...rest } = second(PAID, {
    parts: [
      { asked: "", lines: ["P3.1"], whole: true },
      { asked: "fence", lines: ["P1.1"], whole: false },
    ],
    ...{ with: [], differ: [] },
  });
  assert.deepEqual(texts, [PAID, LOW, HIGH, NOTE]);
  assert.deepEqual(
    parts.map(({ lines }) => lines),
    [[0], [1, 2]],
  );
  assert.deepEqual([differ, rest.with, rest.namedAtFirst], [[[1, 2]], [{ lines: [2], needs: [3], replaced: [] }], []]);
  assert.deepEqual([answers, notAnswered], ["some", ["fence"]]);
});

test("a line that the second reply puts beneath the one that changed it doesn't answer, and differs from none", () => {
  const CHANGED = "The price of $950 is corrected to $900 in all.";
  const { texts, parts, differ, ...rest } = second(CHANGED, {
    parts: [{ asked: "", lines: ["P1.1", "P3.1"], whole: true }],
    with: [{ lines: ["P3.1"], needs: ["P2.1"] }],
    differ: [],
  });
  assert.deepEqual(texts, [LOW, CHANGED, HIGH, NOTE]);
  assert.deepEqual([parts[0]?.lines, differ, rest.answers], [[0, 1], [], "all"]);
  assert.deepEqual([rest.with, rest.namedAtFirst], [[{ lines: [1], needs: [2], replaced: [] }], [3]]);
});
