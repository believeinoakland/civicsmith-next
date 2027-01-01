// Which sentences give one thing differently, where two replies each named some.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerFromRecord, answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, ...lines: readonly string[]): RecordPaper => ({
  ...{ id, title: `Paper ${id}`, day: null },
  pages: lines.length === 0 ? [] : [{ address: `${id}/1`, page: null, text: lines.join("\n\n") }],
});
const asked = (papers: readonly RecordPaper[], differ: readonly string[], before: AnswerFromRecord | null = null) => {
  const question = "What did the fence and the gate cost?";
  const sentences = papers.flatMap(({ pages }, p) =>
    pages.flatMap(({ text }) => text.split("\n\n").map((_, n) => `P${p + 1}.${n + 1}`)),
  );
  // A line that differs is named too.
  const reply = {
    answers: "all",
    sentences: [...new Set([...sentences, ...differ])],
    differ,
    replaced_or_same: [],
    not_answered: "",
  };
  return drive(answerFromRecord(HANDED, { question, papers, before }), inTurn(reply)).result;
};

test("what two replies say differs isn't made one, unless the second says so", () => {
  const first = asked([paper("a", "The fence cost $900."), paper("b", "The fence cost $950.")], ["P1.1", "P2.1"]);
  assert.deepEqual(first.differ, [[0, 1]]);
  const gates = paper("c", "The gate cost $100.", "The gate cost $120.");
  // The two sentences named before are P1.1 and P2.1, and the gate's two are behind them.
  const second = (...differ: readonly string[]) => asked([paper("a"), paper("b"), gates], differ, first).differ;
  assert.deepEqual(second("P3.1", "P3.2"), [
    [0, 1],
    [2, 3],
  ]);
  assert.deepEqual(second("P1.1", "P2.1", "P3.1"), [[0, 1, 2]]);
  assert.deepEqual(second("P2.1", "P1.1"), [[0, 1]]);
  // One that gives two amounts itself says so, whatever else it differs from.
  const both = paper("c", "The fence cost $900 and it cost $950.");
  assert.deepEqual(asked([paper("a"), paper("b"), both], ["P3.1"], first).differ, [[0, 1], [2]]);
});
