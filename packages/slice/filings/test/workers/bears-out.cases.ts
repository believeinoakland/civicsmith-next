// What a member asked, or entered without the words cited for it having it, bears out no statement of fact in a letter.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { recordConsequence } from "@civicsmith/slice-breach-effects";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { beforePreparing, type SentenceMark } from "../../contract.ts";
import { codes, findingOf, mark, readBy, stating } from "./cited.ts";
import { opened, words, world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
/** An amount that a member reads in from a paper of its own. */
async function amount(w: World, figure: string): Promise<string> {
  const { document } = await bring(w, `The award was ${figure}.`);
  const { fact } = await w.done("ann", recordFact, {
    ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
    ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null, concerns: [] },
    ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, inquiry: null },
    ...{ source: { passage: { document, extent: paragraph(0) } }, method: "typed" },
  } as never);
  return fact;
}
/** What came to all of some amounts. */
async function total(w: World, question: string, facts: readonly string[]): Promise<Id<"CALC">> {
  const { id } = await w.done("ann", createCalculation, {
    ...{ question, period: { value: "2026", precision: "edtf", zone: "America/Halifax" }, kind: "total" },
    terms: { counts: "awards", population: null, definition: null, measuresOn: null, figures: null },
    inputs: [{ name: "awards", ref: { moneyFacts: facts } }],
    ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
  } as never);
  return id;
}
/** What is found of each sentence that a letter to an office states so, by all that it cites. */
async function foundOf(
  w: World,
  office: string,
  cites: SentenceMark["cites"],
  said: readonly (readonly [string, SentenceMark["as"]])[],
) {
  const marks = said.map(([one, as]) => mark(one, { as, cites }));
  const text = await stating(w, await opened(w, office), said.map(([one]) => one).join("\n\n"), { marks });
  return (await readBy(w, text)).sentences.map((one) => codes(one));
}
const UNBORNE = ["sentence_fact_not_cited"];

export const Cases = casesObject({
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  "the question of a finding and of a calculation bears out no statement of fact, and a letter may ask it again":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const { document } = await bring(w, "The rent was $1,150.\n\nThe rent is $4,200.");
      const typed = (figure: string, para: number) => ({
        name: `f${para}`,
        ref: {
          figure: { value: figure, sign: "+", precision: "exact", currency: "CAD" },
          cites: { document, extent: paragraph(para) },
        },
      });
      const { id: calculation } = await w.done("ann", createCalculation, {
        ...{ question: "Were 90,000 permits given?", period: day("2026-03-03"), kind: "difference" },
        terms: { counts: "the rent of 31 berths", population: null, definition: null, measuresOn: null, figures: null },
        inputs: [typed("4200", 1), typed("1150", 0)],
        ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
      } as never);
      const { asked } = await findingOf(w, {
        asks: "Did 12 boats leave?",
        also: [{ target: { kind: "calculation", calculation } }],
      });
      const found = await foundOf(
        w,
        office,
        [{ finding: asked }],
        [
          ["90,000 permits were given.", "fact"],
          ["12 boats left.", "fact"],
          ["There are 31 berths.", "fact"],
          ["The rent went up by $3,050.", "fact"],
          ["We asked whether 90,000 permits were given.", "fact"],
          ["Were 90,000 permits given?", "question"],
          ["Did 12 boats leave?", "question"],
        ],
      );
      assert.deepEqual(found, [UNBORNE, UNBORNE, UNBORNE, [], [], [], []]);
    },

  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  "a question that a determination waits on bears out no statement of fact": async (state, env) => {
    const w = world(state, env);
    const { office, rule, question } = await oneOfEach(w);
    const { id: event } = await w.done("ann", holdEvent, {
      ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
      attestation: { testimony: { basis: "I was there too.", date: day("2026-09-10") } },
    } as never);
    const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
    const asks = "Did 12 boats leave before the vote?";
    const determination = await judged(w, { event, office, rule, findings, asks }, "unclear");
    await w.settle();
    const found = await foundOf(
      w,
      office,
      [{ determination }],
      [
        ["12 boats left.", "fact"],
        ["Did 12 boats leave?", "question"],
      ],
    );
    assert.deepEqual(found, [UNBORNE, []]);
  },

  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a harm is given without its amount where that wasn't found, or rests on one that wasn't, and no sentence may state it":
    async (state, env) => {
      const w = world(state, env);
      let found: boolean | null = null;
      value(registerFigureReader(moneyOf(w), async () => ({ amount: found, period: true })));
      const { determination, norm, office } = await oneOfEach(w);
      const harmed = (whom: string, from: { readonly fact: string } | { readonly calculation: string }) =>
        w.done("ann", recordConsequence, {
          determination,
          states: {
            ...{ norm, portion: null, period: { from: "2026-06-01", to: "2026-06-30" }, followsBy: null },
            affected: { is: "class", says: words(whom), entity: null },
            measure: { in: "money", currency: "USD" },
            extent: { state: "computed", from },
          },
        });
      await harmed("The tenants", { fact: await amount(w, "$4,100") });
      found = false;
      const unfound = await amount(w, "$900");
      await harmed("The ferrymen", { fact: unfound });
      await harmed("The clerks", { calculation: await total(w, "What was awarded?", [unfound]) });

      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, office, { rests, tier: "file_freely" });
      const { points } = await w.done("ann", beforePreparing, { action, purpose: { for: "action" } });
      assert.deepEqual(
        points.filter(({ point }) => point === "consequence").map(({ says }) => says),
        ["The tenants: 4100 USD", "The ferrymen", "The clerks"],
      );
      const said = [
        ["The tenants were charged $4,100.", "fact"],
        ["The ferrymen were charged $900.", "fact"],
      ] as const;
      assert.deepEqual(await foundOf(w, office, [{ determination }], said), [[], UNBORNE]);
    },
});
