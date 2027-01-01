// A sentence of a paper that the check holds back: shown with what comes next in its paper, or by itself with one word on why.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { names, onRecord } from "./on-record.ts";

const PAID = ["The city paid the vendor.", "The city paid Bly.", "The city paid Cole."];
const [VENDOR, BLY, COLE] = PAID;
const PAGES = [
  `${VENDOR} No payment was made on this item.`,
  // What takes nothing back has the same form.
  `${BLY}\nClerks are asked to file it.`,
  // No question is shown as what comes next, so that the first stands alone.
  `${COLE} Was it refunded?`,
];

export const Cases = casesObject({
  // canon:ej0xnp — The assistant answers only from what the team holds
  "a line that may be taken back always stands with the next, which is told apart from it, or with a word on why":
    async (state, env) => {
      const papers = PAGES.map((page, n) => ({ name: `Minutes ${n + 1}`, pages: [page] }));
      const { desk, begin, held, ordered, did, searched, said } = await onRecord(state, env, papers);
      const run = await begin();
      const reply = names("all", ["P1.1", "P2.1", "P3.1"]);
      assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply)), { halt: true });
      assert.deepEqual(said(run), [PAGES[0], PAGES[1], COLE]);
      assert.deepEqual(searched(run).notes, [
        // The characters of "The city paid the vendor." and of "The city paid Bly."
        { at: 0, why: "with_next", ends: 25 },
        { at: 1, why: "with_next", ends: 18 },
        { at: 2, why: "around" },
      ]);
    },
});
