// What a calculation says of a duty whose rule began at an event that Bo withdrew as recorded by mistake, and that somebody
// else reads by a paper that he can't see, once another event, which he reads, is joined into it.
import assert from "node:assert/strict";
import { attest, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "../../contract.ts";
import {
  column,
  day,
  entity,
  event,
  heldDuty,
  hiddenEvent,
  later,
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
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a calculation whose rule began at a vote withdrawn for somebody stays once another is joined into that, and says of no duty that it was met":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const harbour = await entity(w, "body", "Harbour Board");
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);
      const vote = (await hiddenEvent(w, "vote", "2020-01-01")).id;
      const attestation = { testimony: { basis: "I was there.", date: day("2020-01-01") } };
      await wrote(w, attest, { event: vote, attestation });
      const other = (await event(w, "vote", day("2020-02-01"))).id;
      const least = { value: "0.2", sign: "+", precision: "exact" };
      const began = { stated: true, event: vote };
      const norm = (await targetPolicy(w, harbour, "at_least", least, false, false, began)).id;
      const tableOf = async (csv: string) => value(await table(w, csv, [column("office")])).written.key;
      const part = await tableOf("office\r\nClerk\r\n");
      const all = await tableOf("office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n");
      const { id } = await wrote(
        w,
        createCalculation,
        {
          question: "What share was answered?",
          terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2026-02-20") },
          ...{ period: YEAR, kind: "target", threshold: { norm, path: null }, methodNote: null, focus: null },
          inputs: [
            { name: "part", ref: { table: part } },
            { name: "all", ref: { table: all } },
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
          evidenceOf: [{ obligation, occurrence }],
        },
        bo,
      );
      await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." }, bo);
      const says = () => {
        const rule = { norm, path: null, body: harbour };
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule } as never;
        const { evidence } = value(occurrenceEvidence(w.analysis)(bo, ask));
        return evidence.map((one) => [one.calculation, one.meets, one.withdrawn]);
      };
      assert.deepEqual(says(), [[id, true, undefined]]);
      later(w, 1);
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." }, bo);
      assert.deepEqual(says(), [[id, null, [vote]]]);
      later(w, 1);
      await wrote(w, mergeEvents, { keep: vote, absorb: other, reason: "They are one." });
      assert.deepEqual(says(), [[id, null, [vote]]]);
    },
});
