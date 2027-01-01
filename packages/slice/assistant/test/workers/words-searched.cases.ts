// What a second asking for other words tells of the first search.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { names, onRecord, type Paper } from "./on-record.ts";

const PAPERS: readonly Paper[] = [
  { name: "Minutes", pages: ["Under contract C-7731 Bly was paid $5,000."] },
  { name: "Ledger", pages: ["Fee of $6,000."] },
];

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "the words searched already are told, the AI's first, and no number that the search read in a paper": async (
    state,
    env,
  ) => {
    const { how, begin, ordered, did, searched } = await onRecord(state, env, PAPERS);
    const found = { '"Bly"': [0], "paid*": [0], '"C-7731"': [0], fee: [1] };
    Object.assign(how, { total: 100, found, ahead: ["fee"] });
    const run = await begin({ asked: { is: "ask", words: "What was Bly paid?", before: [] } });
    const open = await ordered(run, did(await ordered(run), names("some", ["P1.1"], { left: "paid" })));
    assert.deepEqual(how.asked, ['"Bly"', "paid*", '"C-7731"', "fee"]);
    const line =
      "A search found nothing for this part of it: paid\nSearched already, so give others: fee, Bly, paid.\n";
    assert.ok(String(open.asked).includes(line));
    assert.ok(!String(open.asked).includes("7731"));
    // Its member reads of the number all the same.
    assert.deepEqual(
      searched(run).words.map(({ says }) => says),
      ["Bly", "paid", "C-7731", "fee"],
    );
  },
});
