// A question asked as a job after another one: which go so, what goes along, and what stays of it once that turn goes.
import assert from "node:assert/strict";
import type { SaidBefore } from "@civicsmith/slice-run-kinds";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, TIPS } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { ASSISTANT_PACKAGE, expungeFromAssistant, quoteRun } from "../../contract.ts";
import { wordsOf } from "../../src/words.ts";
import { names, onRecord, wordsGiven } from "./on-record.ts";

const COST = "Under contract C-7731 Bly gets $189,500.";
const END = "Contract C-7731 ended on 3 May 2051.";
const ASKED = "What does it cost?";
const WORDS = "And when did it end?";
const AGAIN = `"${COST}"`;
const WHY = { ground: { ground: "confidential" }, reason: "It names a source." } as const;

/** A record of a hundred papers, in which a question on the cost was answered by the first, and what goes along of that. */
async function answered(state: DurableObjectState, env: CasesEnv) {
  const d = await onRecord(state, env, [
    { name: "Contract", pages: [COST] },
    { name: "Notice", pages: [END] },
  ]);
  Object.assign(d.how, { total: 100, found: { "cost*": [0], [AGAIN]: [0], '"C-7731"': [0, 1] } });
  const asks = async (): Promise<string> => {
    const run = await d.begin({ asked: { is: "ask", words: ASKED, before: [] } });
    const reply = d.did(await d.ordered(run), names("all", ["P1.1"]));
    assert.deepEqual(await d.desk.next(d.held(run), reply), { halt: true });
    return run;
  };
  const turn = (run: string, quotes = [{ document: d.ids[0] ?? "", quote: COST }]): readonly SaidBefore[] => [
    { by: "member", words: ASKED, run },
    { by: "assistant", words: COST, run, quotes },
  ];
  const former = await asks();
  const follows = (over = {}) => d.begin({ asked: { is: "ask", words: WORDS, before: turn(former) }, ...over });
  d.how.asked.length = 0;
  return { ...d, asks, turn, former, follows };
}

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "a follow-up is searched by both questions and the lines shown before, and told them by their numbers": async (
    state,
    env,
  ) => {
    const { desk, how, held, ordered, did, spent, ends, searched, said, follows } = await answered(state, env);
    const run = await follows();
    const order = await ordered(run);
    assert.deepEqual(how.asked, ["end", "cost*", AGAIN, '"C-7731"']);
    // The list, four searches and a page of each paper.
    assert.equal(spent(run).looks, 7);
    for (const line of [`${ASKED}\nThe lines shown for it: P1.1.\n`, `P1.1 ${COST}`, `P2.1 ${END}`])
      assert.ok(String(order.asked).includes(line), line);
    assert.deepEqual(await desk.next(held(run), did(order, names("all", ["P2.1"]))), { halt: true });
    assert.deepEqual([ends(run), said(run)], [{ why: "finished" }, [END]]);
    assert.deepEqual(
      searched(run).words,
      ["end", "cost", "C-7731"].map((says) => ({ says, byAi: false })),
    );
  },

  "what is left open is asked by both questions too, and new pages that weren't shown before are told as none": async (
    state,
    env,
  ) => {
    const { desk, how, held, ordered, did, said, follows } = await answered(state, env);
    Object.assign(how, { found: { "cost*": [0], [AGAIN]: [0], "expir*": [1] } });
    const run = await follows();
    const words = await ordered(run, did(await ordered(run), names("none", [])));
    assert.ok(String(words.asked).includes(`${WORDS}\nBefore this, the member asked: ${ASKED}\nA search found`));
    const more = await ordered(run, did(words, wordsGiven("cost", "expiry")));
    assert.deepEqual(how.asked, ["end", "cost*", AGAIN, '"C-7731"', "expir*"]);
    assert.ok(String(more.asked).includes(`${ASKED}\nWhere the member's question leans`));
    assert.ok(!String(more.asked).includes("The lines shown for it"));
    assert.deepEqual(await desk.next(held(run), did(more, names("all", ["P1.1"]))), { halt: true });
    assert.deepEqual(said(run), [END]);
  },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "only a question answered with quotes, and only the last turn sent, goes with the new one; each other goes as before":
    async (state, env) => {
      const { w, own, begin, kept, asks, turn, former } = await answered(state, env);
      const later = await asks();
      const check = await begin({ asked: { is: "check" } });
      const quoted = (before: readonly SaidBefore[], words = WORDS) =>
        w.done("ann", quoteRun, {
          ...{ over: { kind: "project", item: TIPS }, bounds: null, remakes: null, agreed: [] },
          asked: { is: "ask", words, before },
        });
      const plain = (run: string): readonly SaidBefore[] => turn(run).map(({ by, words }) => ({ by, words, run }));
      const wrote: readonly SaidBefore[] = turn(later).map((one) =>
        one.by === "member" ? { ...one, words: "Write a letter to Bly." } : one,
      );
      const cases: readonly (readonly [string, readonly SaidBefore[], boolean, number, string?])[] = [
        ["the last", turn(later), true, 0],
        ["the last of two", [...turn(former), ...turn(later)], true, 2],
        ["a page from before sends no quotes", plain(later), false, 0],
        ["the last has no quotes, and the one before it has", [...turn(former), ...plain(later)], false, 0],
        ["quotes of no words", turn(later, [{ document: "", quote: " " }]), false, 0],
        ["the last is none of the member's", [...turn(former), ...turn("RUN-404")], false, 2],
        ["the last was no question", [...turn(former), ...turn(check)], false, 0],
        ["the last was a request", wrote, false, 0],
        ["the new one is a request", turn(later), false, 0, "Make it shorter."],
      ];
      for (const [what, before, isJob, leavesOut, words] of cases) {
        const { bounds, leavesOut: left, cannot } = await quoted(before, words);
        // A job asks the open web for nothing.
        assert.deepEqual([bounds.web === 0, left, cannot], [isJob, leavesOut, null], what);
      }
      const many = turn(
        later,
        Array.from({ length: 21 }, () => ({ document: "", quote: COST })),
      );
      assert.equal((await quoted(many)).cannot?.code, "words_malformed");

      // What goes the old way is told no quotes, and what goes as a job has the last turn alone.
      const beforeOf = async (before: readonly SaidBefore[], words: string) => {
        const asked = wordsOf(own, kept(await begin({ asked: { is: "ask", words, before } })), 1, "asked")?.asked;
        return asked?.is === "ask" ? asked.before : null;
      };
      const both = [...turn(former), ...turn(later)];
      assert.deepEqual(await beforeOf(both, "Make it shorter."), [...plain(former), ...plain(later)]);
      assert.deepEqual(await beforeOf(both, WORDS), turn(later));
    },

  // canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
  "a turn that may be had no more goes under way with its question, its lines and the words searched, and the question is asked alone":
    async (state, env) => {
      const { w, own, desk, how, ids, papers, kept, held, ordered, did, result, said, follows } = await answered(
        state,
        env,
      );
      const run = await follows();
      await ordered(run, did(await ordered(run), names("all", ["P2.1", "P9.9"])));
      assert.deepEqual(said(run), [END]);
      await limit(w, id(ids[0] ?? ""), [DUES]);
      papers.delete(ids[0] ?? "");
      assert.deepEqual(await desk.next(held(run), null), { halt: true });
      assert.equal(wordsOf(own, kept(run), 1, "exchange"), null);
      assert.deepEqual([said(run), result(run).searched], [[END], { withheld: true, notes: [] }]);
      assert.deepEqual(wordsOf(own, kept(run), 1, "asked")?.asked, { is: "ask", words: WORDS, before: [] });
      Object.assign(how, { asked: [], found: { end: [1] } });
      const order = String((await ordered(run)).asked);
      assert.deepEqual(how.asked, ["end"]);
      assert.ok(order.includes(`P1.1 ${END}`) && !order.includes("Before this") && !order.includes("cost"));
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2fvj3r — Expunging
  "once the run before is expunged its question stands nowhere in a run at work, nor in an answer that waits": async (
    state,
    env,
  ) => {
    const { w, own, desk, kept, held, ordered, did, result, searched, said, former, follows } = await answered(
      state,
      env,
    );
    const works = await follows();
    const waits = await follows();
    await ordered(works, did(await ordered(works), names("all", ["P2.1", "P9.9"])));
    assert.deepEqual(await desk.next(held(waits), did(await ordered(waits), names("all", ["P2.1"]))), { halt: true });
    for (const run of [works, waits]) assert.equal(searched(run).words[1]?.says, "cost");
    await w.done("ann", expungeFromAssistant, { what: { run: former }, ...WHY });
    for (const run of [works, waits]) {
      assert.equal(wordsOf(own, kept(run), 1, "exchange"), null);
      assert.deepEqual([said(run), result(run).searched], [[END], { withheld: true, notes: [] }]);
      assert.deepEqual(wordsOf(own, kept(run), 1, "asked")?.asked, { is: "ask", words: WORDS, before: [] });
    }
    assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, "cost"), []);
    assert.equal(kept(works).work?.state, "working");
  },

  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  "a search that was cut off shares out its looks as it did before, and ends at no bound": async (state, env) => {
    const { desk, how, held, asked, ahead, ordered, spent, kept, follows } = await answered(state, env);
    const run = await follows({ bounds: { looks: 10 } });
    how.meanwhile = async () => {
      throw new Error("the program stopped");
    };
    const searches = ahead(await asked(run));
    await assert.rejects(desk.next(held(run), searches), /the program stopped/);
    how.meanwhile = async () => {};
    const order = await ordered(run);
    // Of nine looks that were left behind the list four are searches, and the fourth is the number's.
    assert.deepEqual(how.asked, ["end", "cost*", AGAIN, '"C-7731"']);
    assert.ok(String(order.asked).includes(`P2.1 ${END}`));
    assert.deepEqual([spent(run).looks, kept(run).work?.short ?? null], [7, null]);
  },
});
