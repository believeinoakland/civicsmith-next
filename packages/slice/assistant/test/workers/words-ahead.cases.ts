// A question asked as a job whose papers don't all fit one message: an AI is asked for other words before anything is searched, and
// whatever comes of that, the question is searched and asked.
import assert from "node:assert/strict";
import type { SaidBefore } from "@civicsmith/slice-run-kinds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type AssistantStart, expungeFromAssistant } from "../../contract.ts";
import { call } from "./driver.ts";
import { names, onRecord, type Paper, wordsGiven } from "./on-record.ts";

const PAID = "The board paid $5,000 for the audit.";
const FEE = "Fee of $6,000 to Bly.";
const PAPERS: readonly Paper[] = [
  { name: "Minutes", pages: [PAID] },
  { name: "Ledger", pages: [FEE] },
];
/** A record of a hundred papers, of which the question's own words find the first, and "fee" the second. */
const LARGE = { total: 100, found: { "paid*": [0], "audit*": [0], fee: [1] } };
const AHEAD = "A search will now be made for the member's question.";
/** What the question is searched by: "What was paid for the audit?" */
const OWN = [
  { says: "paid", byAi: false },
  { says: "audit", byAi: false },
];

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "other words are asked for first, searched beside the member's own, told as the AI's, and not searched again": async (
    state,
    env,
  ) => {
    const { desk, how, begin, kept, held, asked, did, spent, ends, searched, said } = await onRecord(
      state,
      env,
      PAPERS,
    );
    Object.assign(how, LARGE);
    const run = await begin();
    const ahead = await asked(run);
    assert.ok(String(ahead.asked).includes(`What was paid for the audit?\n${AHEAD}\n`));
    // The list alone: nothing was searched or read.
    assert.deepEqual([how.asked, spent(run).looks], [[], 1]);

    // What the question has itself, and what calls anybody anything, is no other word.
    const given = wordsGiven("fee", "audit", "The director of public works is corrupt");
    const first = await asked(run, did(ahead, given));
    assert.deepEqual(how.asked, ["paid*", "audit*", "fee"]);
    // The list, three words and a page of each paper.
    assert.equal(spent(run).looks, 6);
    for (const line of [`P1.1 ${PAID}`, `P2.1 ${FEE}`]) assert.ok(String(first.asked).includes(line), line);

    const open = await asked(run, did(first, names("some", ["P1.1"], { left: "the audit" })));
    assert.ok(String(open.asked).includes("nothing for this part of it: the audit"));
    assert.deepEqual(await desk.next(held(run), did(open, wordsGiven("fee"))), { halt: true });
    assert.deepEqual([how.asked.length, spent(run).looks], [3, 6]);
    assert.deepEqual([ends(run), said(run), searched(run).answers], [{ why: "finished" }, [PAID], "some"]);
    assert.deepEqual(searched(run).words, [...OWN, { says: "fee", byAi: true }]);
    assert.deepEqual(
      kept(run).instructions.map((one) => /\/(\w+)@/.exec(one)?.[1]),
      ["other_words", "answer_from_record", "other_words"],
    );
  },

  // canon:7h7gk4 — When the AI can't go on
  "an AI that declines to give other words ends nothing: the question is searched by its own, unsaid": async (
    state,
    env,
  ) => {
    const { desk, how, begin, held, asked, did, ends, searched } = await onRecord(state, env, PAPERS);
    Object.assign(how, LARGE);
    const run = await begin();
    const ahead = await asked(run);
    await desk.leave(held(run), { id: "call-1", step: ahead.step, sends: 30 });
    const declined = { ...call("call-1"), ended: "refused" } as const;
    assert.deepEqual(await desk.told(held(run), ahead.step, declined), { go: true });
    const order = await asked(run, did(ahead, null));
    assert.ok(String(order.asked).includes(`P1.1 ${PAID}`));
    assert.deepEqual(await desk.next(held(run), did(order, names("all", ["P1.1"]))), { halt: true });
    assert.deepEqual([ends(run), searched(run).words], [{ why: "finished" }, OWN]);
    assert.equal(searched(run).notRead.isCut, false);
  },

  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "with one call left it goes to the question, and nobody is asked for words": async (state, env) => {
    const { how, begin, asked, spent } = await onRecord(state, env, PAPERS);
    Object.assign(how, LARGE);
    const run = await begin({ bounds: { calls: 1 } });
    assert.ok(String((await asked(run)).asked).includes(`P1.1 ${PAID}`));
    // The list, looked at once, two words and a page.
    assert.equal(spent(run).looks, 4);
  },

  // canon:2fvj3r — Expunging
  "the question before is expunged while words are asked for, and they are asked for anew without it": async (
    state,
    env,
  ) => {
    const { w, desk, how, ids, begin, held, asked, ordered, did } = await onRecord(state, env, PAPERS);
    Object.assign(how, LARGE);
    const former = await begin();
    assert.deepEqual(await desk.next(held(former), did(await ordered(former), names("all", ["P1.1"]))), {
      halt: true,
    });
    const quotes = [{ document: ids[0] ?? "", quote: PAID }];
    const before: readonly SaidBefore[] = [
      { by: "member", words: "What was paid for the audit?", run: former },
      { by: "assistant", words: PAID, run: former, quotes },
    ];
    const run = await begin({ asked: { is: "ask", words: "And to whom?", before } });
    const both = `And to whom?\nBefore this, the member asked: What was paid for the audit?\n${AHEAD}\n`;
    assert.ok(String((await asked(run)).asked).includes(both));
    const why = { ground: { ground: "confidential" }, reason: "It names a source." } as const;
    await w.done("ann", expungeFromAssistant, { what: { run: former }, ...why });
    assert.ok(String((await asked(run)).asked).includes(`And to whom?\n${AHEAD}\n`));
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "what a question would take is reckoned with the askings for other words": async (state, env) => {
    const { own, begin } = await onRecord(state, env, PAPERS);
    const { accounts } = own.given;
    const times: number[] = [];
    const estimate: typeof accounts.estimate = (ctx, steps) => {
      times.push(...steps.map((one) => one.times));
      return accounts.estimate(ctx, steps);
    };
    Object.assign(own, { given: { ...own.given, accounts: { ...accounts, estimate } } satisfies AssistantStart });
    await begin();
    await begin({ asked: { is: "ask", words: "Write a letter to Bly.", before: [] } });
    // Each for the quote and the start: twice words and the question; and a plan, a look and the writing.
    assert.deepEqual(times, [4, 4, 3, 3]);
  },
});
