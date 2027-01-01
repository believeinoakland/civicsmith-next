// Under an answer, what else the pages read have under its contract's number: three sentences, and how many more.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { names, onRecord } from "./on-record.ts";

const PAYS = "The City pays Bly $189,500.";
const billed = (amount: string) => `Contract C-7731 was billed at ${amount}.`;
const BILLED = ["$214,000", "$215,000", "$216,000", "$217,000"].map(billed);
const INVOICES = [
  // A row, a question, and a sentence that the next one may take back: none may stand without a word on it.
  ...["Contract C-7731 | $9,000", "Was $7,000 paid on contract C-7731?"],
  "The city paid $8,000 on contract C-7731. Was it refunded?",
  ...BILLED,
];

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "three sentences that can stand alone are shown under the answer, the others are counted, and nothing while it isn't settled":
    async (state, env) => {
      const { desk, begin, held, ordered, did, ids, searched, said } = await onRecord(state, env, [
        { name: "Contract C-7731", pages: [PAYS] },
        { name: "Invoices", pages: INVOICES },
      ]);
      const run = await begin({
        asked: { is: "ask", words: "What does the Pell Creek contract cost?", before: [] },
      });
      const again = await ordered(run, did(await ordered(run), names("all", ["P1.1", "P9.9"])));
      assert.deepEqual([said(run), searched(run).also], [[PAYS], []]);
      assert.deepEqual(await desk.next(held(run), did(again, names("all", ["P1.1"]))), { halt: true });
      assert.deepEqual(said(run), [PAYS]);
      assert.deepEqual(searched(run).also, [
        {
          ...{ number: "C-7731", of: "amount" },
          // They stand on the fourth page and the two behind it.
          sentences: BILLED.slice(0, 3).map((words, n) => ({
            ...{ words, says: "quote" },
            rests: [{ on: "words", document: ids[1], address: `page ${n + 4}`, quote: words }],
          })),
          // The row, the question, the sentence held back, and the fourth invoice.
          more: 4,
        },
      ]);
    },
});
