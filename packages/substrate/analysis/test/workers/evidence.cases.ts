// Whether a calculation says that a duty is met: only by a limit that is the duty's own rule, for whoever owes it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "../../contract.ts";
import {
  column,
  day,
  entity,
  heldDuty,
  occurrenceOf,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation meets a duty only by the duty's own rule, for the body that owes it, and says so where it isn't met":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);
      const columns = [column("office")];
      const whole = value(await table(w, "office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n", columns)).written.key;
      const part = value(await table(w, "office\r\nClerk\r\n", columns)).written.key;
      const share = {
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
      };
      const made = async (norm: string | null) => {
        const { id } = await wrote(w, createCalculation, {
          question: "What share was answered?",
          terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2026-02-20") },
          period: YEAR,
          kind: norm === null ? "share" : "target",
          inputs: [
            { name: "part", ref: { table: part } },
            { name: "all", ref: { table: whole } },
          ],
          recipe: share,
          threshold: norm === null ? null : { norm, path: null },
          methodNote: null,
          evidenceOf: [{ obligation, occurrence }],
          focus: null,
        });
        await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
        return id;
      };
      const atLeast = async (least: string) =>
        (await targetPolicy(w, harbour, "at_least", { value: least, sign: "+", precision: "exact" })).id;
      const [low, high] = [await atLeast("0.2"), await atLeast("0.4")];
      const [met, missed, bare] = [await made(low), await made(high), await made(null)];
      const says = (rule: { norm: string; path: string | null; body: string } | null) => {
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule } as never;
        const { evidence } = value(occurrenceEvidence(w.analysis)(w.ctx.ann, ask));
        return Object.fromEntries(evidence.map((one) => [one.calculation, one.meets]));
      };
      const of = (one: boolean | null, other: boolean | null) => ({ [met]: one, [missed]: other, [bare]: null });
      assert.deepEqual(says({ norm: low, path: null, body: harbour }), of(true, null));
      assert.deepEqual(says({ norm: high, path: null, body: harbour }), of(null, false));
      assert.deepEqual(says({ norm: low, path: "4.2", body: harbour }), of(null, null));
      assert.deepEqual(says({ norm: low, path: null, body: await entity(w, "body", "Ports Board") }), of(null, null));
      assert.deepEqual(says(null), of(null, null));
    },
});
