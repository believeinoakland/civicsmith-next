// A question asked as a job from its start to its answer, where something goes otherwise on the way.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { answerTaken, runProgress, stopRun } from "../../contract.ts";
import { wordsOf } from "../../src/words.ts";
import { call } from "./driver.ts";
import { names, onRecord, type Paper } from "./on-record.ts";

const PAID = "The board paid $5,000 for the audit.";
const COST = "The audit cost $6,000.";
const PAPERS: readonly Paper[] = [
  { name: "Minutes", pages: [PAID] },
  { name: "Ledger", pages: [COST] },
];
const FOUND = { "paid*": [0, 1], "audit*": [0] };

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "a sentence that the next one takes back is shown with that one, and a row of a table is called one": async (
    state,
    env,
  ) => {
    const both = "The city paid the vendor. It was reversed.";
    const [row, line] = ["Vendor | Paid", "Signed:   Jane Doe"];
    const { desk, begin, held, ordered, did, ends, searched, said } = await onRecord(
      state,
      env,
      [both, row, line].map((text, n) => ({ name: `Paper ${n + 1}`, pages: [text] })),
    );
    const run = await begin();
    const reply = names("all", ["P1.1", "P2.1", "P3.1"]);
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply)), { halt: true });
    assert.deepEqual([ends(run), said(run)], [{ why: "finished" }, [both, row, line]]);
    assert.deepEqual(
      [searched(run).answers, searched(run).notes],
      [
        "all",
        [
          // "The city paid the vendor."
          { at: 0, why: "with_next", ends: 25 },
          { at: 1, why: "table_row" },
        ],
      ],
    );
  },

  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "a bound met while searching ends it with what was read, what wasn't is told, and nothing more is looked for": async (
    state,
    env,
  ) => {
    const { desk, how, begin, held, ordered, did, spent, ends, searched, said } = await onRecord(state, env, PAPERS);
    Object.assign(how, { total: 100, found: FOUND });
    // The list, two words, and one page of two.
    const run = await begin({ bounds: { looks: 4 } });
    const order = await ordered(run);
    assert.equal(spent(run).looks, 4);
    assert.ok(!String(order.asked).includes(COST));
    assert.deepEqual(await desk.next(held(run), did(order, names("some", ["P1.1"]))), { halt: true });
    assert.deepEqual(ends(run), { why: "bound", bound: "looks", at: "compose" });
    assert.deepEqual([said(run), searched(run).answers, searched(run).notRead.pages], [[PAID], "some", 1]);
  },

  // canon:7h7gk4 — When the AI can't go on
  "an AI that declines after a reply leaves what that reply named, and says nothing of how far it goes": async (
    state,
    env,
  ) => {
    const { desk, begin, held, ordered, did, ends, searched, said } = await onRecord(state, env, PAPERS);
    const run = await begin();
    const again = await ordered(run, did(await ordered(run), names("all", ["P1.1", "P9.9"])));
    await desk.leave(held(run), { id: "call-1", step: again.step, sends: 30 });
    const declined = { ...call("call-1"), ended: "refused" } as const;
    assert.deepEqual(await desk.told(held(run), again.step, declined), { halt: true });
    assert.deepEqual([ends(run), said(run), searched(run).answers], [{ why: "declined" }, [PAID], null]);
  },

  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  "a search that a stop of the program cut off goes on where it was, and no look counts twice": async (state, env) => {
    const { desk, how, begin, held, asked, ahead, ordered, spent } = await onRecord(state, env, PAPERS);
    Object.assign(how, {
      ...{ total: 100, found: FOUND },
      meanwhile: async () => {
        throw new Error("the program stopped");
      },
    });
    const run = await begin();
    const searches = ahead(await asked(run));
    await assert.rejects(desk.next(held(run), searches), /the program stopped/);
    how.meanwhile = async () => {};
    assert.ok(String((await ordered(run)).asked).includes(`P2.1 ${COST}`));
    assert.deepEqual(how.asked, ["paid*", "audit*"]);
    assert.equal(spent(run).looks, 5);
  },

  "its member stops it while it searches, and nothing is asked or answered": async (state, env) => {
    const { w, own, desk, how, begin, kept, held, spent, ends } = await onRecord(state, env, PAPERS);
    const run = await begin();
    how.meanwhile = async () => {
      how.meanwhile = async () => {};
      await w.done("ann", stopRun, { run });
    };
    assert.deepEqual(await desk.next(held(run), null), { halt: true });
    assert.deepEqual([ends(run), spent(run).calls], [{ why: "stopped" }, 0]);
    assert.equal(wordsOf(own, kept(run), 1, "exchange"), null);
    assert.equal((await w.done("ann", runProgress, { run })).result, null);
  },

  "where no paper has a word nobody is asked, and a search that is refused ends it by its code": async (state, env) => {
    const { desk, how, ids, begin, held, asked, ahead, spent, ends, searched, said } = await onRecord(state, env, [
      { name: "Scan", pages: ["Seen by nobody."] },
    ]);
    how.textless = new Set(ids);
    const run = await begin();
    assert.deepEqual(await desk.next(held(run), null), { halt: true });
    assert.deepEqual([ends(run), spent(run).calls, said(run)], [{ why: "finished" }, 0, []]);
    assert.deepEqual([searched(run).answers, searched(run).notRead.withoutText], [null, 1]);

    Object.assign(how, { total: 100, refuses: "query_too_large" });
    const refused = await begin();
    assert.deepEqual(await desk.next(held(refused), ahead(await asked(refused))), { halt: true });
    assert.deepEqual(ends(refused), { why: "refused", code: "query_too_large", by: null });
  },

  // canon:2fvj3r — Expunging
  // canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
  "a paper expunged between two messages goes from all that is held, and the question is asked anew without it": async (
    state,
    env,
  ) => {
    const { w, own, desk, papers, ids, begin, kept, held, ordered, did, result, searched, said } = await onRecord(
      state,
      env,
      PAPERS,
    );
    const run = await begin();
    await ordered(run, did(await ordered(run), names("all", ["P1.1", "P2.1", "P9.9"])));
    const [, second = ""] = ids;
    papers.delete(second);
    const why = { ground: { ground: "confidential" }, reason: "It names a source." } as const;
    await w.done("ann", expungeDocument, { document: id(second), ...why });
    await w.settle();
    assert.equal(wordsOf(own, kept(run), 1, "exchange"), null);
    assert.deepEqual([said(run), result(run).searched], [[PAID], { withheld: true, notes: [] }]);
    const order = await ordered(run);
    assert.ok(String(order.asked).includes(PAID) && !String(order.asked).includes("6,000"));
    assert.deepEqual(await desk.next(held(run), did(order, names("all", ["P1.1"]))), { halt: true });
    assert.deepEqual([said(run), searched(run).read], [[PAID], { pages: 1, papers: 1 }]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a member who lost one paper since reads the other's sentences, that something was left out, and no count": async (
    state,
    env,
  ) => {
    const { w, desk, ids, begin, held, ordered, did } = await onRecord(state, env, PAPERS);
    const run = await begin({}, "bo");
    const reply = names("all", ["P1.1", "P2.1"], { differ: ["P1.1", "P2.1"] });
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), reply)), { halt: true });
    // Bo isn't joined there.
    await limit(w, ids[1] ?? "", [DUES]);
    const { result, mark } = await w.done("bo", runProgress, { run });
    assert.ok(result?.is === "answer");
    assert.deepEqual(
      [result.sentences.map(({ words }) => words), result.searched, result.withheld],
      [[PAID], { withheld: true, notes: [] }, ["no_longer_seen"]],
    );
    assert.deepEqual(await w.done("bo", answerTaken, { run, mark: mark ?? "" }), { run });
  },
});
