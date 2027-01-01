// What a calculation that met a duty says once the event was withdrawn at which the duty's rule began, where a table that
// one project alone sees made it stale to that project. Duties' changes are recorded by what the whole record is told of it.
import assert from "node:assert/strict";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "../../contract.ts";
import {
  column,
  day,
  entity,
  event,
  fireOnce,
  heldDuty,
  issued,
  later,
  occurrenceOf,
  PROJECT_A,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const ZONE = "America/Halifax";

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:m3nb22 — A count is a disclosure
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation that is stale to some, and goes by a withdrawn event, says to nobody any more that the duty was met, the call that speaks for all among them":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);
      const vote = (await event(w, "vote", day("2020-01-01"))).id;
      const least = { value: "0.2", sign: "+", precision: "exact" };
      const began = { stated: true, event: vote };
      const norm = (await targetPolicy(w, harbour, "at_least", least, false, false, began)).id;
      const tableOf = async (csv: string) => value(await table(w, csv, [column("office")])).written.key;
      const vintage = {
        key: "answered",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: ZONE } },
      };
      /** A table of the answers, as a paper issued on the day tells them, for all to see or for one project. */
      const answered = async (csv: string, on: string, focus: string | null) => {
        const over = { vintage, focus, capture: await issued(w, csv, on) };
        return value(await table(w, csv, [column("office")], over)).written.key;
      };
      const part = await answered("office\r\nClerk\r\n", "2025-02-03", null);
      const all = await tableOf("office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n");
      const { id } = await wrote(w, createCalculation, {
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
      });
      await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
      const says = () => {
        const rule = { norm, path: null, body: harbour };
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule } as never;
        return [w.ctx.bo, w.ctx.ann, w.ctx.scheduler].map((ctx) =>
          value(occurrenceEvidence(w.analysis)(ctx, ask)).evidence.map((one) => [one.current, one.meets]),
        );
      };
      assert.deepEqual(says(), [[[true, true]], [[true, true]], [[true, true]]]);
      await answered("office\r\nClerk\r\nPorts\r\n", "2025-03-03", PROJECT_A);
      for (const _ of [1, 2]) {
        later(w, 61);
        await fireOnce(w);
      }
      assert.deepEqual(says(), [[[true, true]], [[false, true]], [[false, true]]]);
      await wrote(w, withdrawEvent, { event: vote, reason: "I read the wrong line." });
      assert.deepEqual(says(), [[[true, null]], [[false, null]], [[false, null]]]);
    },
});
