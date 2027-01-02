// What an answer tells so that a member may change it: the parts of its question and the days counted, each by the places of the
// sentences as they are shown. And what goes along where a member left none of them, or none was found.
import assert from "node:assert/strict";
import type { SaidBefore } from "@civicsmith/slice-run-kinds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { quoteRun } from "../../contract.ts";
import { names, onRecord, type Paper } from "./on-record.ts";

const PAID = "The city paid the vendor.";
const TAKEN_BACK = `${PAID} No payment was made on this item.`;
const [BEGAN, ENDED] = ["The work began on 3 May 2051.", "The work ended on 8 May 2051."] as const;
const PAPERS: readonly Paper[] = [
  // What comes next takes the same words back in the one and not in the other, so that one sentence is shown twice.
  { name: "Minutes", pages: [TAKEN_BACK] },
  { name: "Ledger", pages: [PAID] },
  { name: "Agreement", pages: [BEGAN] },
  { name: "Completion record", pages: [ENDED] },
];
const ASKED = "How long did the work take?";

export const Cases = casesObject({
  // canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
  "the parts of a question and the days counted name the sentences as they are shown, and nothing of it is told before it is settled":
    async (state, env) => {
      const { desk, begin, held, ordered, did, searched, said } = await onRecord(state, env, PAPERS);
      const run = await begin({ asked: { is: "ask", words: ASKED, before: [] } });
      const again = await ordered(run, did(await ordered(run), names("all", ["P3.1", "P9.9"])));
      assert.deepEqual([said(run), searched(run).answers], [[BEGAN], null]);
      assert.ok(!("parts" in searched(run)));

      const parts = [
        { asked: "", lines: ["P1.1", "P2.1"], whole: true },
        { asked: "How long", lines: ["P3.1", "P4.1"], whole: true },
      ];
      const reply = JSON.stringify({ parts, with: [], differ: [] });
      assert.deepEqual(await desk.next(held(run), did(again, reply)), { halt: true });
      assert.deepEqual(said(run), [TAKEN_BACK, PAID, BEGAN, ENDED]);
      assert.deepEqual(searched(run).parts, [
        { asked: null, lines: [0, 1], isWhole: true },
        { asked: "How long", lines: [2, 3], isWhole: true },
      ]);
      assert.deepEqual(searched(run).counted, { from: "2051-05-03", to: "2051-05-08", days: 5, at: [[2], [3]] });
    },

  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "a question after one to which no sentence stands as the answer is asked of the papers too": async (state, env) => {
    const { w, desk, begin, held, ordered, did } = await onRecord(state, env, PAPERS);
    const former = await begin({ asked: { is: "ask", words: ASKED, before: [] } });
    assert.deepEqual(await desk.next(held(former), did(await ordered(former), names("none", []))), { halt: true });
    const before: readonly SaidBefore[] = [
      { by: "member", words: ASKED, run: former },
      { by: "assistant", words: "No sentence of the papers stands as an answer.", run: former, quotes: [] },
    ];
    const asked = { is: "ask", words: "And who was paid?", before } as const;
    const { bounds, leavesOut } = await w.done("ann", quoteRun, {
      ...{ over: { kind: "project", item: TIPS }, bounds: null, remakes: null, agreed: [] },
      asked,
    });
    // A job asks the open web for nothing.
    assert.deepEqual([bounds.web, leavesOut], [0, 0]);
    const order = String((await ordered(await begin({ asked }))).asked);
    assert.ok(order.includes(ASKED) && !order.includes("The lines shown for it"));
  },
});
