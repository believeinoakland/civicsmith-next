// What a second message leaves of a first answer where it names nothing more, and when there is none.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { names, onRecord, type Paper, wordsGiven } from "./on-record.ts";

const PAID = "The board paid $5,000 for the audit.";
const PAPERS: readonly Paper[] = [
  { name: "Minutes", pages: [PAID] },
  { name: "Ledger", pages: ["Fee of $6,000 to Bly."] },
];
/** A record of a hundred papers, of which the question's own words find the first, and "fee" the second. */
const LARGE = { total: 100, found: { "paid*": [0], "audit*": [0], fee: [1] } };
const SOME = names("some", ["P1.1"], { left: "the audit" });
/** What the question is searched by: "What was paid for the audit?" */
const OWN = [
  { says: "paid", byAi: false },
  { says: "audit", byAi: false },
];

export const Cases = casesObject({
  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  "a second reply that no line answers leaves the first answer, by all the pages; one that nobody can read leaves it as it stood":
    async (state, env) => {
      const { desk, how, begin, held, ordered, did, ends, searched, said } = await onRecord(state, env, PAPERS);
      Object.assign(how, LARGE);
      const second = async (run: string) =>
        ordered(run, did(await ordered(run, did(await ordered(run), SOME)), wordsGiven("fee")));
      const toldOf = (run: string) => {
        const { answers, notAnswered, words, read } = searched(run);
        return { end: ends(run), said: said(run), answers, notAnswered, words, read };
      };
      const first = { end: { why: "finished" }, said: [PAID], answers: "some", notAnswered: ["the audit"] };

      const run = await begin();
      assert.deepEqual(await desk.next(held(run), did(await second(run), names("none", []))), { halt: true });
      assert.deepEqual(toldOf(run), {
        ...first,
        words: [...OWN, { says: "fee", byAi: true }],
        read: { pages: 2, papers: 2 },
      });

      const other = await begin();
      let order = await second(other);
      for (let tries = 1; ends(other) === undefined && tries <= 6; tries++) {
        const next = await desk.next(held(other), did(order, "I can't tell."));
        if (!("halt" in next)) order = next;
      }
      assert.deepEqual(toldOf(other), { ...first, words: OWN, read: { pages: 1, papers: 1 } });
    },

  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "with no look left no AI is asked for other words, which nobody could search by": async (state, env) => {
    const { desk, how, begin, held, ordered, did, spent, ends, searched } = await onRecord(state, env, PAPERS);
    Object.assign(how, LARGE);
    // The list, two words and the one page that they find.
    const run = await begin({ bounds: { looks: 4 } });
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), SOME)), { halt: true });
    assert.deepEqual([ends(run), spent(run).looks, searched(run).answers], [{ why: "finished" }, 4, "some"]);
  },
});
