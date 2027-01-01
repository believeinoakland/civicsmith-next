// An objective judged by what was paid, where some of the amounts, or their days, weren't found in the words cited.
import assert from "node:assert/strict";
import { declareRelation } from "@civicsmith/substrate-entities";
import { registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import * as C from "../../contract.ts";
import { condition, FIRST, flow, paid, placed, purchase, stated } from "./support.ts";
import { world } from "./world.ts";

/** Of 200 dollars the words cited don't have the amount, and of 70 they name another day; of any other they have both. */
function reading(w: World): void {
  const filled = registerFigureReader(moneyOf(w), async (_ctx, _passage, { figure }) => {
    const is = "value" in figure ? figure.value : null;
    return { amount: is !== "200", period: is !== "70" };
  });
  value(filled);
}
/** A body of the harbor's, with one payment as a paper states it. */
async function paying(w: World, harbor: string, name: string, figure: string) {
  const body = await entity(w, "body", name);
  await w.done("ann", declareRelation, {
    ...{ from: body, to: harbor, kind: "member_of", justification: "The charter says so.", cites: null },
  } as never);
  const paper = String((await bring(w, `${name} paid ${figure}.`)).document);
  await placed(w, body, "award", paper);
  return { body, fact: await paid(w, body, paper, figure, "2026-03-01") };
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "an amount that the words cited don't have, or whose day they don't, meets no objective and leaves nothing out of one":
    async (state, env) => {
      const w = world(state, env);
      reading(w);
      await purchase(w);
      await stated(w, "What was spent on tips.");
      const harbor = await entity(w, "body", "The harbor");
      const amiss = await paying(w, harbor, "Pier one", "$200");
      const undated = await paying(w, harbor, "Pier two", "$70");
      const right = await paying(w, harbor, "Pier three", "$150");
      const set = async (min: string, share: number, was: string | null) => {
        const amount = { min, max: null, currency: "USD", kind: "payment", phase: null, from: null, to: null };
        const needs = [flow(harbor, { through: "member_of", stages: ["award"], amount, share })];
        return (await w.done("ann", C.setCondition, condition(needs, { was }))).act;
      };
      const stands = async () => {
        const { state: how, why, needs } = await w.done("ann", C.progressOf, { project: TIPS });
        const need = needs[0]?.key ?? assert.fail("it has no need");
        const { items } = await w.done("ann", C.instancesOf, { project: TIPS, need, state: null, ...FIRST });
        const { gaps } = await w.done("ann", C.gapsOf, { project: TIPS, ...FIRST });
        const read = new Map(items.map((one) => [String(one.of), [one.state, one.amount]]));
        return { progress: [how, why], read, gaps: gaps.items.length };
      };
      const unfound = ({ fact }: { readonly fact: string }, total: string) => [
        "undetermined",
        { total, from: [fact], unfound: [fact] },
      ];
      // Of the two that can't be told, one comes to more than is asked for and one to less.
      const all = await set("100", 100, null);
      const first = await stands();
      assert.deepEqual(first.progress, ["undetermined", "some_undetermined"]);
      assert.deepEqual(first.read.get(String(amiss.body)), unfound(amiss, "200"));
      assert.deepEqual(first.read.get(String(undated.body)), unfound(undated, "70"));
      assert.deepEqual(first.read.get(String(right.body)), ["meets", { total: "150", from: [right.fact] }]);
      assert.equal(first.gaps, 0);
      // One that was found reaches a share of a third by itself.
      const third = await set("100", 33, all);
      assert.deepEqual((await stands()).progress, ["met", null]);
      // Where the one that was found is too little, it alone is left out, and nobody is told that none is held.
      await set("300", 100, third);
      const over = await stands();
      assert.deepEqual(over.progress, ["undetermined", "some_undetermined"]);
      assert.deepEqual([...over.read.keys()].sort(), [String(amiss.body), String(undated.body)].sort());
      assert.equal(over.gaps, 0);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "an amount entered to a year that its words don't have isn't left out of a sum as one of that year": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    reading(w);
    await purchase(w);
    await stated(w, "What was spent on tips.");
    const pier = await entity(w, "body", "Pier one");
    const pays = async (figure: string, day: string) => {
      const paper = String((await bring(w, `Pier one paid ${figure} then.`)).document);
      return { paper, fact: await paid(w, pier, paper, figure, day) };
    };
    const inYear = await pays("$150", "2026-03-01");
    await placed(w, pier, "award", inYear.paper);
    const amount = { currency: "USD", kind: "payment", phase: null, from: "2026-01-01", to: "2026-12-31" };
    const needs = [flow(pier, { stages: ["award"], amount: { ...amount, min: null, max: "200" } })];
    await w.done("ann", C.setCondition, condition(needs));
    const stands = async () => {
      const { state: how, needs: read } = await w.done("ann", C.progressOf, { project: TIPS });
      const need = read[0]?.key ?? assert.fail("it has no need");
      const { items } = await w.done("ann", C.instancesOf, { project: TIPS, need, state: null, ...FIRST });
      return [how, items.map((one) => one.amount)];
    };
    // One whose words have its year is left out as any other of that year.
    await pays("$30", "2019-03-01");
    assert.deepEqual(await stands(), ["met", [{ total: "150", from: [inYear.fact] }]]);
    await pays("$70", "2019-04-01");
    assert.deepEqual(await stands(), ["undetermined", [{ total: null, why: "period_undetermined", apart: null }]]);
  },
});
