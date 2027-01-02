// What a letter may rest on of a calculation that is worked out by a norm's limit of which it can't be told whether the words
// cited for it have it: nothing, also once a member says that they read it there. One that is only held to that limit says
// what it says without it.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { confirmLimit, declareNorm, registerLimitReader } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { sightOnNone } from "../../contract.ts";
import { Eyes } from "../../src/sight.ts";
import { calculationTexts } from "../../src/worked-out.ts";
import { factsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a calculation worked out by a limit that only a member read bears out no sentence of a letter, and one only held to it does":
    async (state, env) => {
      const w = world(state, env);
      let found: true | null = true;
      value(registerLimitReader(normsOf(w), async () => found));
      const body = await entity(w, "body", "Harbour Board");
      const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
      const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
      const { bytes } = await bring(w, "office\r\nClerk\r\n");
      const { key: table } = await w.done("ann", declareTable, {
        ...{ capture: sha256(bytes), extent: { whole: "file" }, columns: [{ ...column, name: "office" }] },
        ...{ header: ["office"], vintage: null, focus: null },
      } as never);
      const pledge = async (gives: true | null) => {
        found = gives;
        const { document } = await bring(w, `The board answers 0.2 of all requests each year (${gives}).`);
        const cites = { document, extent: paragraph(0) };
        const { id } = await w.done("ann", declareNorm, {
          ...{ citation: `Harbour Pledge ${gives}`, kind: "policy", issuer: { entity: body } },
          ...{ held: { state: "text", text: [cites] }, basis: null, supersedes: null, inquiry: null },
          copy: { declared: "official", saysOfItself: [], currentThrough: null },
          period: {
            start: { stated: true, date: day("2020-01-01"), cites },
            end: { stated: true, date: day("2030-12-31"), cites },
          },
          ...{ reason: "The harbour pledges its service.", restrictedTo: null },
          detail: {
            ...{ family: null, forceSource: null, owner: null },
            target: {
              metric: { words: "requests answered", cites },
              threshold: { comparator: "at_least", figure: { value: "0.2", sign: "+", precision: "exact" }, cites },
              period: { words: "each year", cites },
              definition: { stated: false },
            },
          },
        } as never);
        return id;
      };
      /** A share of the table's one row held to the limit, of all its rows; and the same over the limit. A share, what it
       *  is of and what counts are asked of all that is held to a norm (`population_missing`). */
      const worked = async (norm: string) => {
        const made: Id<"CALC">[] = [];
        for (const isOver of [false, true]) {
          const { id } = await w.done("ann", createCalculation, {
            question: "What share of the offices answered?",
            terms: { counts: "offices", population: "all offices", definition: "answered", measuresOn: null },
            period: { value: "2025", precision: "edtf", zone: "America/Halifax" },
            ...{ kind: "target", threshold: { norm, path: null }, methodNote: null, evidenceOf: [], focus: null },
            inputs: [{ name: "part", ref: { table } }],
            recipe: {
              method: "bio-calc/1",
              inputs: [{ name: "part", kind: "table" }, ...(isOver ? [{ name: "threshold", kind: "figure" }] : [])],
              steps: [
                { as: "n", op: "count", from: "part" },
                ...(isOver ? [] : [{ as: "all", op: "count", from: "part" }]),
                { as: "share", op: "ratio", numerator: "n", denominator: isOver ? "threshold" : "all" },
              ],
              output: "share",
            },
          } as never);
          made.push(id);
        }
        return made;
      };
      /** Whether each bears out a sentence. */
      const bears = async (made: readonly Id<"CALC">[]) => {
        const eyes = Eyes.of(sightOnNone(factsOf(w), await w.as("ann")));
        return made.map((id) => calculationTexts(eyes, id) !== null);
      };
      assert.deepEqual(await bears(await worked(await pledge(true))), [true, true]);
      const norm = await pledge(null);
      const made = await worked(norm);
      assert.deepEqual(await bears(made), [true, false]);
      // `limit_not_open`: the limit is `null` to Ann, who sees the open paper, and no reading stands.
      await w.done("ann", confirmLimit, { norm, reason: "The page gives that share." });
      assert.deepEqual(await bears(made), [true, false], "a letter would tell nobody whose word it is");
    },
});
