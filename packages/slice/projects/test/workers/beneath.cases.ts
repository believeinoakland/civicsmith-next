// An objective judged by an amount that was read from another figure, whose amount, or day, wasn't found in the words
// cited for it: it is as one that wasn't found itself.
import assert from "node:assert/strict";
import { type MoneyFactId, registerFigureReader } from "@civicsmith/substrate-money";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import * as C from "../../contract.ts";
import { condition, FIRST, flow, paid, placed, purchase, stated } from "./support.ts";
import { world } from "./world.ts";

/** A pier of which 200 dollars at most are to be paid within the year, once awarded; the words cited don't have 400
 *  dollars, and name another day for 70. */
async function pier(state: DurableObjectState, env: CasesEnv) {
  const w = world(state, env);
  const filled = registerFigureReader(moneyOf(w), async (_ctx, _passage, { figure }) => {
    const is = "value" in figure ? figure.value : null;
    return { amount: is !== "400", period: is !== "70" };
  });
  value(filled);
  await purchase(w);
  await stated(w, "What was spent on tips.");
  const [one, other] = [await entity(w, "body", "Pier one"), await entity(w, "body", "Pier two")];
  const paper = async (words: string) => String((await bring(w, words)).document);
  await placed(w, one, "award", await paper("It went to Pier one."));
  const amount = { currency: "USD", kind: "payment", phase: null, from: "2026-01-01", to: "2026-12-31" };
  const needs = [flow(one, { stages: ["award"], amount: { ...amount, min: null, max: "200" } })];
  await w.done("ann", C.setCondition, condition(needs));
  return {
    pays: async (figure: string, day: string) => paid(w, one, await paper(`Pier one paid ${figure}.`), figure, day),
    /** An amount of the pier's that is read from another's, each with its day. */
    reads: async (figure: string, day: string, [beneath, on]: readonly [string, string]) => {
      const fact: MoneyFactId = await paid(w, other, await paper(`Pier two paid ${beneath}.`), beneath, on);
      return paid(w, one, "", figure, day, { fact });
    },
    stands: async () => {
      const { state: how, needs: read } = await w.done("ann", C.progressOf, { project: TIPS });
      const need = read[0]?.key ?? assert.fail("it has no need");
      const { items } = await w.done("ann", C.instancesOf, { project: TIPS, need, state: null, ...FIRST });
      return [how, items.map((one) => one.amount)];
    },
  };
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "an amount read from one that its words don't have meets no objective": async (state, env) => {
    const { reads, stands } = await pier(state, env);
    const fact = await reads("$150", "2026-03-01", ["$400", "2026-02-01"]);
    assert.deepEqual(await stands(), ["undetermined", [{ total: "150", from: [fact], unfound: [fact] }]]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "nor is one read from a figure whose day its words don't have left out as of another year": async (state, env) => {
    const { pays, reads, stands } = await pier(state, env);
    const inYear = await pays("$150", "2026-03-01");
    await reads("$30", "2019-03-01", ["$50", "2019-02-01"]);
    assert.deepEqual(await stands(), ["met", [{ total: "150", from: [inYear] }]]);
    await reads("$40", "2019-05-01", ["$70", "2019-04-01"]);
    assert.deepEqual(await stands(), ["undetermined", [{ total: null, why: "period_undetermined", apart: null }]]);
  },
});
