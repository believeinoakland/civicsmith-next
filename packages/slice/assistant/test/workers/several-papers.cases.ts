// A sentence that several papers have in equal words: each of them is named with it, and only those that whoever reads it may see.
import assert from "node:assert/strict";
import type { AnswerSentence } from "@civicsmith/slice-answer-check";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { runProgress } from "../../contract.ts";
import { names, onRecord, type Paper } from "./on-record.ts";

const HEADING = "PERMIT FEES";
const [FORTY, FIFTY] = ["The fee is $40.", "The fee is $50."] as const;
const PAID = "The city paid the vendor.";
const TAKEN_BACK = `${PAID} No payment was made on this item.`;
const PAPERS: readonly Paper[] = [
  { name: "Older schedule", pages: [`${HEADING}\n\n${FORTY}`] },
  { name: "Newer schedule", pages: [`${HEADING}\n\n${FIFTY}`] },
  // What comes next takes the same words back in the one and not in the other.
  { name: "Minutes", pages: [TAKEN_BACK] },
  { name: "Ledger", pages: [PAID] },
];

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "each paper that has a sentence is named with it, and one that a member lost since isn't": async (state, env) => {
    const { w, desk, ids, begin, held, ordered, did, result, searched } = await onRecord(state, env, PAPERS);
    const placesIn = (sentences: readonly AnswerSentence[]) =>
      sentences.map(({ words, rests }) => [
        words,
        ...rests.map((one) => (one.on === "words" && one.quote === words ? ids.indexOf(one.document) : null)),
      ]);
    const run = await begin({}, "bo");
    const reply = names("all", ["P1.1", "P1.2", "P2.1", "P2.2", "P3.1", "P4.1"]);
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply)), { halt: true });
    assert.deepEqual(placesIn(result(run).sentences), [
      [HEADING, 0, 1],
      [FORTY, 0],
      [FIFTY, 1],
      // What is to be said of the two isn't the same, so that they stand apart.
      [TAKEN_BACK, 2],
      [PAID, 3],
    ]);
    // The characters of "The city paid the vendor."
    assert.deepEqual(searched(run).notes, [{ at: 3, why: "with_next", ends: 25 }]);

    // Bo isn't joined there.
    await limit(w, ids[1] ?? "", [DUES]);
    const { result: left } = await w.done("bo", runProgress, { run });
    assert.ok(left?.is === "answer");
    assert.deepEqual(placesIn(left.sentences), [
      [HEADING, 0],
      [FORTY, 0],
      [TAKEN_BACK, 2],
      [PAID, 3],
    ]);
    assert.deepEqual(left.searched, { withheld: true, notes: [{ at: 2, why: "with_next", ends: 25 }] });
  },
});
