// A question asked as a job: which message a reply is read against, and what a member is told who may not see a paper that went.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { runProgress } from "../../contract.ts";
import { accept } from "../../src/values.ts";
import { putWords, wordsOf } from "../../src/words.ts";
import { PAID } from "./driver.ts";
import { asking, reply } from "./exchange.cases.ts";

const COST = "The audit cost $6,000.";

export const Cases = casesObject({
  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  "a reply is read against the message that was given out, and no other": async (state, env) => {
    const { own, desk, begin, kept, held, ordered, did, result } = await asking(state, env);
    const run = await begin();
    const order = await ordered(run);
    const exchange = wordsOf(own, kept(run), 1, "exchange") ?? assert.fail("there is no exchange");
    // As after a release that lays the papers out otherwise, and has the same version.
    own.transact(null, (tx) => {
      putWords(tx, kept(run), 1, "exchange", { ...exchange, papers: [...exchange.papers].reverse() });
      return accept(true);
    });
    const again = await ordered(run, did(order, reply(["P1.1"])));
    assert.equal(wordsOf(own, kept(run), 1, "result"), null);
    assert.ok(String(again.asked).includes(`P1.1 ${COST}`));
    assert.deepEqual(await desk.next(held(run), did(again, reply(["P1.1"]))), { halt: true });
    assert.deepEqual(
      result(run).sentences.map(({ words }) => words),
      [COST],
    );
  },

  // canon:m3nb22 — A count is a disclosure
  "an answer made anew without a paper that went says to whoever may not see it no word of one": async (state, env) => {
    const { w, desk, begin, held, ordered, did, papers } = await asking(state, env);
    const run = await begin({}, "bo");
    await ordered(run, did(await ordered(run), reply(["P1.1", "P2.1", "P9.9"])));
    const [, second = ""] = papers.keys();
    // Bo isn't joined there.
    await limit(w, id(second), [DUES]);
    papers.delete(second);
    assert.deepEqual(await desk.next(held(run), null), { halt: true });
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply(["P1.1"]))), { halt: true });
    const { result } = await w.done("bo", runProgress, { run });
    assert.ok(result?.is === "answer");
    assert.deepEqual([result.sentences.map(({ words }) => words), result.withheld], [[PAID], []]);
    const { searched } = result;
    assert.deepEqual(searched !== undefined && "read" in searched ? searched.read : null, { pages: 1, papers: 1 });
  },
});
