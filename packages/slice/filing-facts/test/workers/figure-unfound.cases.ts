// What a letter may rest on of a calculation that counts an amount which the passage cited for it was found not to have:
// nothing, its question among it, in which a member could write the same number; and that of any other the question stands
// apart, as what a member asked.
import assert from "node:assert/strict";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { sightOnNone } from "../../contract.ts";
import { Eyes } from "../../src/sight.ts";
import { calculationTexts } from "../../src/worked-out.ts";
import { factsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a calculation bears a letter out where the amount it counts was found, and where that can't be told, and in nothing where it wasn't":
    async (state, env) => {
      const w = world(state, env);
      let found: boolean | null = true;
      value(registerFigureReader(moneyOf(w), async () => ({ amount: found, period: true })));
      const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
      const { document } = await bring(w, "The award was $50,000.");
      const passage = { document, extent: paragraph(0) };
      const question = "Were 90,000 permits given?";
      const texts = async (gives: boolean | null) => {
        found = gives;
        const { fact } = await w.done("ann", recordFact, {
          ...{ figure: "$50,000", kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
          ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null, concerns: [] },
          ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, inquiry: null },
          ...{ source: { passage }, method: "typed" },
        } as never);
        const { id } = await w.done("ann", createCalculation, {
          ...{ question, period: day("2026-03-03"), kind: "count" },
          terms: { counts: "awards", population: null, definition: null, measuresOn: null, figures: null },
          inputs: [{ name: "awards", ref: { moneyFacts: [fact] } }],
          ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
        } as never);
        return calculationTexts(Eyes.of(sightOnNone(factsOf(w), await w.as("ann"))), id);
      };
      for (const gives of [true, null]) {
        const held = await texts(gives);
        assert.deepEqual([held?.membersWords.includes(question), held?.texts.includes(question)], [true, false]);
      }
      assert.equal(await texts(false), null);
    },
});
