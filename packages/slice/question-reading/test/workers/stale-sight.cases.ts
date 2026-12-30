// That a calculation under a leg went stale is told to each from the day on which it did for them. Ann works in every
// project, Cy in the second alone, and Bo not in it.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact, stateStanding } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "./callers.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const HOUR = 60 * 60 * 1000;
const PAID = "Acme was paid $100 and then $50, and each is final.\n";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "that a calculation went stale is told to each from the day on which it did for them, and to nobody else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const t = using(w);
    const from = { document: await t.read(PAID), extent: para(0) as never };
    const paid = async (figure: string): Promise<string> => {
      const { fact } = await t.done("ann", recordFact, {
        figure,
        kind: "payment",
        phase: "actual",
        stage: "paid",
        adjusts: null,
        standing: { standing: "final", words: "is final", passage: from },
        basis: "cash",
        period: { period: { value: "2026-11-01", precision: "day", zone: "America/Los_Angeles" } as never },
        debtPart: null,
        payer: { stated: false },
        payee: { stated: true, asWritten: "Acme" },
        balanceClass: null,
        buys: null,
        concerns: [],
        source: { passage: from },
        method: "typed",
        inquiry: null,
      });
      return fact;
    };
    const [first, second] = [await paid("$100"), await paid("$50")];
    const { id: calculation } = await t.done("ann", createCalculation, {
      question: "How much more was paid at first?",
      terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
      period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
      kind: "difference",
      inputs: [
        { name: "a", ref: { moneyFacts: [first] } },
        { name: "b", ref: { moneyFacts: [second] } },
      ],
      recipe: null,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
    });
    const cites = async (words: string) => {
      const { id } = await t.asked(words);
      return { id, leg: await t.cited(id, t.cites({ kind: "calculation", calculation })) };
    };
    /** Days on, a letter says how settled the first payment is, and the hourly pass marks what moved by it. */
    const says = async (standing: string, limitedTo: Id<string> | null = null) => {
      await t.pass(2 * DAY);
      const on = new Date(w.clock.now()).toISOString().slice(0, 10);
      const words = `The first payment is ${standing}, as of ${on}.\n`;
      const document = await t.read(words, `https://port.example.org/${on}`);
      if (limitedTo !== null) await t.limit(document, [limitedTo]);
      const passage = { document, extent: para(0) as never };
      await t.done("ann", stateStanding, {
        fact: first,
        standing: { standing, words: `is ${standing}`, passage },
      });
      await t.pass(2 * HOUR);
      return on;
    };
    type Cited = { readonly id: string; readonly leg: HeldLeg };
    const told = async ({ id, leg }: Cited) => {
      const of = async (who: "ann" | "bo" | "cy") => (await t.shown(id, leg, who)).conditions;
      const [ann, bo, cy] = [await of("ann"), await of("bo"), await of("cy")];
      const days = [ann, bo, cy].map((all) => all.map(({ what, since }) => [what, since?.slice(0, 10)]));
      return { days, moves: [ann, bo, cy].map(([one]) => one?.move) };
    };

    const early = await cites("Was more paid at first?");
    assert.deepEqual((await told(early)).days, [[], [], []]);

    const hidden = await says("preliminary", DUES);
    assert.deepEqual((await told(early)).days, [[["stale", hidden]], [], [["stale", hidden]]]);
    // A leg written now stands on what Ann and Cy already know, and what Bo doesn't.
    const between = await cites("Was the second payment the lesser?");
    assert.deepEqual((await told(between)).days, [[], [], []]);

    const open = await says("preliminary");
    assert.notEqual(open, hidden);
    const now = await told(early);
    assert.deepEqual(now.days, [[["stale", hidden]], [["stale", open]], [["stale", hidden]]]);
    assert.equal(now.moves[0], now.moves[2]);
    assert.notEqual(now.moves[0], now.moves[1]);
    assert.deepEqual((await told(between)).days, [[], [["stale", open]], []]);

    // Once the figure stands as it did when the calculation was made, nobody is told that it changed.
    await says("final");
    assert.deepEqual((await told(early)).days, [[], [], []]);
  },
});
