// What is told of a figure, and of what was done, where either is a calculation that counts an amount which the passage
// cited for it was found not to have; and that nobody is told of it who may not see the calculation.
import assert from "node:assert/strict";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { beginDetermination, figureNow } from "../../contract.ts";
import { begun, day, seenBy, ZONE } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a figure and a row from a calculation say that it counts an amount not found, and of one found or untold nothing":
    async (state, env) => {
      const w = world(state, env);
      let found: boolean | null = true;
      value(registerFigureReader(moneyOf(w), async () => ({ amount: found, period: true })));
      const { breach } = await begun(w);
      const [first] = breach.norms;
      const [row] = first?.rows ?? [];
      assert.ok(first !== undefined && row !== undefined);
      const told = async (gives: boolean | null) => {
        found = gives;
        const { document } = await bring(w, `The award was $4,100, the minutes say (${String(gives)}).`);
        const { fact } = await w.done("ann", recordFact, {
          ...{ figure: "$4,100", kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
          ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null, concerns: [] },
          ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, inquiry: null },
          ...{ source: { passage: { document, extent: paragraph(0) } }, method: "typed" },
        } as never);
        // A ratio, since what was done is shown by one that says what it is out of.
        const { id } = await w.done("ann", createCalculation, {
          ...{
            question: "How do the two compare?",
            kind: "ratio",
            period: { value: "2026", precision: "edtf", zone: ZONE },
          },
          terms: { counts: "awards", population: null, definition: null, measuresOn: null },
          inputs: ["a", "b"].map((name) => ({ name, ref: { moneyFacts: [fact] } })),
          ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
        } as never);
        const norms = [{ ...first, rows: [{ ...row, did: { calculation: id as string } }] }];
        const asked = { project: TIPS, ...breach, norms };
        const { determination } = await w.done("ann", beginDetermination, asked);
        const read = value(figureNow(determinationsOf(w), await w.as("ann"), TIPS, { calculation: id }, null));
        const marks = async () => {
          const did = (await seenBy(w, determination)).norms[0]?.rows[0]?.did ?? null;
          const { from } = read.figure;
          return [from, did].map((one) => (one !== null && "countsUnfound" in one ? one.countsUnfound : null));
        };
        return { document, determination, id, pin: read.pin, marks: await marks() };
      };
      const [sound, untold, unsound] = [await told(true), await told(null), await told(false)];
      assert.deepEqual(
        [sound.marks, untold.marks, unsound.marks],
        [
          [null, null],
          [null, null],
          [true, true],
        ],
      );

      // Whoever may not see the amount's paper is told neither the figure nor that there is a doubt.
      await limit(w, unsound.document, [DUES]);
      const from = { calculation: unsound.id };
      const bo = value(figureNow(determinationsOf(w), await w.as("bo"), TIPS, from, unsound.pin));
      assert.equal(bo.figure.value, null);
      const seen = JSON.stringify([bo.figure, (await seenBy(w, unsound.determination, "bo")).norms]);
      assert.ok(!seen.includes("countsUnfound"));
    },
});
