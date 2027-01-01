// The lines shown for the question before, told in the order in which the member saw them: "the second one" is the second there.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord, type RecordPaper } from "../contract.ts";
import { onlyJob } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, text: string): RecordPaper => ({
  ...{ id, title: `Paper ${id}`, day: null },
  pages: [{ address: `${id}/1`, page: 1, text }],
});

// canon:b7szx9 — Six jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, evidence for and against a claim, and a question answered from the record
test("a line that stood last for the member is told last, though its paper comes first in the message", () => {
  const papers = [paper("old", "The fee is $40. It was raised."), paper("new", "The fee is $55.")];
  const quotes = [
    { paper: "new", text: "The fee is $55." },
    { paper: "old", text: "The fee is $40. It was raised." },
    { paper: "new", text: "The fee is $55." },
  ];
  const former = { question: "What is the fee?", quotes };
  const made = answerFromRecord(HANDED, { question: "What is the second one?", papers, before: null, former });
  assert.ok(onlyJob(made).asks(null).includes("\nThe lines shown for it: P2.1, P1.1, P1.2.\n"));
});
