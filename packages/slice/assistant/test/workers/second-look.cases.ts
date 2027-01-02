// The second look of a question asked as a job: what the first answer left open is looked for by an AI's other words, and the
// question is asked once more of new pages alone; and whatever stops it, the first answer stands.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { answerTaken, runProgress } from "../../contract.ts";
import { wordsOf } from "../../src/words.ts";
import { call } from "./driver.ts";
import { names, onRecord, type Paper, wordsGiven } from "./on-record.ts";

const PAID = "The board paid $5,000 for the audit.";
const FEE = "Fee of $6,000 to Bly.";
const PAPERS: readonly Paper[] = [
  { name: "Minutes", pages: [PAID] },
  { name: "Ledger", pages: [FEE] },
];
/** A record of a hundred papers, of which the question's own words find the first, and "fee" the second. */
const FOUND = { "paid*": [0], "audit*": [0], fee: [1] };
/** What the question is searched by: "What was paid for the audit?" */
const OWN = [
  { says: "paid", byAi: false },
  { says: "audit", byAi: false },
];

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  // canon:jyarfw — The assistant panel
  "a part left open is searched by other words, and the new page is asked about with the sentence named before": async (
    state,
    env,
  ) => {
    const { w, own, desk, how, begin, kept, held, ordered, did, spent, ends, result, searched, said } = await onRecord(
      state,
      env,
      PAPERS,
    );
    Object.assign(how, { total: 100, found: FOUND });
    const run = await begin();
    const first = await ordered(run);
    // The list, two words and one page.
    assert.equal(spent(run).looks, 4);
    assert.ok(String(first.asked).includes(`P1.1 ${PAID}`));

    const words = await ordered(run, did(first, names("some", ["P1.1"], { left: "the audit" })));
    assert.ok(String(words.asked).includes("nothing for this part of it: the audit"));
    assert.ok(!String(words.asked).includes(PAID));
    assert.deepEqual([said(run), searched(run).answers, searched(run).notAnswered], [[PAID], "some", ["the audit"]]);

    // What the question has already isn't searched again, and no word that calls anybody anything is searched or shown.
    const given = wordsGiven("fee", "audit", "The director of public works is corrupt");
    const more = await ordered(run, did(words, given));
    assert.deepEqual(how.asked, ["paid*", "audit*", "fee"]);
    assert.equal(spent(run).looks, 6);
    for (const line of ["[P1] Minutes", `P1.1 ${PAID}`, "[P2] Ledger", `P2.1 ${FEE}`])
      assert.ok(String(more.asked).includes(line), line);
    assert.equal(searched(run).answers, "some");

    const reply = names("all", ["P1.1", "P2.1"], { differ: ["P1.1", "P2.1"] });
    assert.deepEqual(await desk.next(held(run), did(more, reply)), { halt: true });
    assert.deepEqual([ends(run), said(run), result(run).withheld], [{ why: "finished" }, [PAID, FEE], []]);
    assert.deepEqual(searched(run), {
      ...{ answers: "all", notAnswered: [], differ: [[0, 1]], differBy: [null], notes: [] },
      parts: [{ asked: null, lines: [0, 1], isWhole: true }],
      ...{ counted: null, mayBeMore: false },
      ...{ words: [...OWN, { says: "fee", byAi: true }], read: { pages: 2, papers: 2 } },
      ...{ days: [], withoutDay: null, also: [], with: [], first: [], isOpenUntold: false },
      ...{ replaced: [], twoAmounts: [], heads: [] },
      notRead: {
        ...{ pages: 0, isMore: false, isCut: false, unsearched: [], withoutText: null },
        ...{ isBeside: false, isAllSearchable: true },
      },
    });
    assert.deepEqual(
      kept(run).instructions.map((one) => /\/(\w+)@/.exec(one)?.[1]),
      ["other_words", "answer_from_record", "other_words", "answer_from_record"],
    );

    // Its member reads the same, and once their device has it nothing of it is kept.
    const progress = await w.done("ann", runProgress, { run });
    assert.deepEqual(progress.result, result(run));
    await w.done("ann", answerTaken, { run, mark: progress.mark ?? "" });
    for (const kind of ["result", "exchange"] as const) assert.equal(wordsOf(own, kept(run), 1, kind), null);
  },

  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  "without a new page it ends with the first answer, and tells what was searched and what wasn't": async (
    state,
    env,
  ) => {
    const { desk, how, begin, held, ordered, did, ends, searched, said } = await onRecord(state, env, PAPERS);
    Object.assign(how, { total: 100, found: FOUND, more: new Set(["paid*"]), cut: new Set(["stipend*"]) });
    const run = await begin();
    const words = await ordered(run, did(await ordered(run), names("none", [])));
    assert.ok(String(words.asked).includes("nothing for this part of it: the whole question"));
    assert.deepEqual(await desk.next(held(run), did(words, wordsGiven("stipend"))), { halt: true });
    assert.deepEqual([ends(run), said(run)], [{ why: "finished" }, []]);
    const { answers, words: by, read, notRead } = searched(run);
    assert.deepEqual([answers, by], ["none", [...OWN, { says: "stipend", byAi: true }]]);
    assert.deepEqual([read, notRead.isMore, notRead.isCut], [{ pages: 1, papers: 1 }, true, true]);
  },

  "where the question's own words find no page, no AI is asked about any, but for other words": async (state, env) => {
    const { desk, how, begin, held, ordered, did, ends, searched, said } = await onRecord(state, env, PAPERS);
    Object.assign(how, { total: 100, found: { fee: [1] } });
    const run = await begin();
    const words = await ordered(run);
    assert.ok(String(words.asked).includes("nothing for this part of it: the whole question"));
    const order = await ordered(run, did(words, wordsGiven("fee")));
    assert.ok(String(order.asked).includes(`P1.1 ${FEE}`));
    assert.deepEqual(await desk.next(held(run), did(order, names("all", ["P1.1"]))), { halt: true });
    assert.deepEqual([ends(run), said(run), searched(run).answers], [{ why: "finished" }, [FEE], "all"]);
  },

  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "a bound met before the second answer leaves the first as it stood": async (state, env) => {
    const { desk, how, begin, held, ordered, did, ends, searched, said } = await onRecord(state, env, PAPERS);
    Object.assign(how, { total: 100, found: FOUND });
    const run = await begin({ bounds: { calls: 2 } });
    const calls = async (step: string, name: string) => {
      assert.ok(!("halt" in (await desk.leave(held(run), { id: name, step, sends: 30 }))), name);
      assert.deepEqual(await desk.told(held(run), step, call(name)), { go: true });
    };
    const first = await ordered(run);
    await calls(first.step, "call-1");
    const words = await ordered(run, did(first, names("some", ["P1.1"], { left: "the audit" })));
    await calls(words.step, "call-2");
    assert.deepEqual(await desk.next(held(run), did(words, wordsGiven("fee"))), { halt: true });
    assert.deepEqual(ends(run), { why: "bound", bound: "calls", at: "compose" });
    const { answers, notAnswered, words: by } = searched(run);
    assert.deepEqual([said(run), answers, notAnswered, by], [[PAID], "some", ["the audit"], OWN]);
  },
});
