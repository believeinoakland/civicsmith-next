// A calculation held to a norm's limit of which it can't be told whether the passage cited has it says of a duty that it was
// met, or missed, once a member says that they read the limit there, and is told as resting on a member's reading; and says
// nothing again once that is withdrawn.
import assert from "node:assert/strict";
import { confirmLimit, registerLimitReader, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence, readCalculation } from "../../contract.ts";
import {
  column,
  day,
  entity,
  heldDuty,
  looked,
  occurrenceOf,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a limit that a member read counts for a duty, met or missed, as what they read, and no more once they take it back":
    async (s) => {
      const w = await world(s, {
        before: (_analysis, { norms }) => void value(registerLimitReader(norms, async () => null)),
      });
      const harbour = await entity(w, "body", "Harbour Board");
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);
      const counted = async (csv: string) => ({
        table: value(await table(w, csv, [column("office")])).written.key,
      });
      const [one, four] = [await counted("office\r\nClerk\r\n"), await counted("office\r\nA\r\nB\r\nC\r\nD\r\n")];

      /** One of four, 0.25, held to a limit of at least so much, and accepted as evidence of the duty. */
      const heldTo = async (least: string) => {
        const norm = (await targetPolicy(w, harbour, "at_least", { value: least, sign: "+", precision: "exact" })).id;
        const { id } = await wrote(w, createCalculation, {
          question: "What share was paid?",
          terms: { counts: "payments", population: "offices", definition: "paid", measuresOn: day("2026-02-20") },
          ...{ period: YEAR, kind: "target", threshold: { norm, path: null }, methodNote: null, focus: null },
          evidenceOf: [{ obligation, occurrence }],
          inputs: [
            { name: "part", ref: one },
            { name: "all", ref: four },
          ],
          recipe: {
            method: "bio-calc/1",
            inputs: [
              { name: "part", kind: "table" },
              { name: "all", kind: "table" },
            ],
            steps: [
              { as: "n", op: "count", from: "part" },
              { as: "d", op: "count", from: "all" },
              { as: "share", op: "ratio", numerator: "n", denominator: "d" },
            ],
            output: "share",
          },
        });
        await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
        return { calculation: id, norm };
      };
      /** What a member, and the assistant, are told of its limit; and whether it says that the duty was met. */
      const told = async ({ calculation, norm }: Awaited<ReturnType<typeof heldTo>>) => {
        const limits = [];
        for (const ctx of [w.ctx.bo, w.ctx.assistant]) {
          const read = await looked(w, readCalculation, { calculation }, ctx);
          limits.push(read.targetInText);
          assert.equal(read.countsUnfound, undefined);
        }
        const rule = { norm, path: null, body: harbour };
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule };
        const { evidence } = value(occurrenceEvidence(w.analysis)(w.ctx.bo, ask as never));
        return [...limits, evidence.find((each) => each.calculation === calculation)?.meets];
      };

      for (const [least, isMet] of [
        ["0.2", true],
        ["0.5", false],
      ] as const) {
        const held = await heldTo(least);
        assert.deepEqual(await told(held), [null, null, null]);
        // `limit_not_open`: the limit is `null` to Ann, who sees the open paper, and nobody has read it yet.
        const { id } = await wrote(w, confirmLimit, { norm: held.norm, reason: "The page gives that share." });
        assert.deepEqual(await told(held), ["member", "member", isMet]);
        // `fact_withdrawn`: it stands.
        await wrote(w, withdrawFact, { fact: id, reason: "I read another line." });
        assert.deepEqual(await told(held), [null, null, null]);
      }
    },
});
