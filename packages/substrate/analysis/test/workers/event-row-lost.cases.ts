// What a duty says to Bo that a calculation measured over a table of acts, one of which he withdrew as recorded by mistake,
// and somebody else reads by a paper that he can't see, once another act, which he reads, is joined into it; whether the
// calculation was made before they were joined or since.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { freezeOccurrences } from "@civicsmith/substrate-datasets";
import { declareObligation, type ObligationId, occurrencesOf, standsOn } from "@civicsmith/substrate-obligations";
import { mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence, readCalculation } from "../../contract.ts";
import {
  act,
  attested,
  column,
  day,
  entity,
  event,
  heldDuty,
  later,
  looked,
  occurrenceOf,
  refusedWith,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const asOf = "2026-03-09T16:00:00Z";

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a duty measured over a table of which an award is a row isn't overdue to who withdrew that once another is joined into it, and names no calculation":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [harbour, office] = [await entity(w, "body", "Harbour Board"), await entity(w)];
      const { obligation } = await heldDuty(w);
      const occurrence = await occurrenceOf(w, obligation);

      const award = (await event(w, "award", day("2026-02-02"), [office])).id;
      await attested(w, award, "2026-02-02", true);
      const nobody = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, observers: [], matter: null };
      const none = { reported: [], delegation: null, reviews: null, focus: null, exceptions: [] };
      const fields = {
        ...{ modality: "duty", obligor: office, ...nobody, ...none },
        performance: { act: "file the award", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The board reads it before the money goes." },
        trigger: { kind: "event", eventKind: "award", entity: office },
        due: { basis: "window", date: day("2026-02-28") },
      };
      const filing = await wrote(w, declareObligation, { fields, clause: "§ 2: shall file each award" });
      later(w, 1);
      const days = { from: "2026-01-01", to: "2026-03-08" };
      const freezing = { obligation: filing.obligation, asOf, ...days, classBy: null, focus: null };
      const part = (await wrote(w, freezeOccurrences, freezing, bo)).table.key;
      const offices = "office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n";
      const all = value(await table(w, offices, [column("office")])).written.key;

      const norm = (await targetPolicy(w, harbour, "at_least", { value: "0.2", sign: "+", precision: "exact" })).id;
      const measured = async (by: CallContext) => {
        const given = {
          question: "What share was filed?",
          terms: { counts: "awards", population: "acts", definition: "filed", measuresOn: day("2026-02-20") },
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
        };
        const { id } = await wrote(w, createCalculation, given, by);
        await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." }, by);
        return id;
      };
      const id = await measured(bo);

      /** What obligations is told of it, asked of the target's own rule. */
      const told = (ctx: CallContext) => {
        const rule = { norm, path: null, body: harbour };
        const ask = { obligation, version: 1, occurrence, trigger: {}, due: {}, rule } as never;
        const { evidence } = value(occurrenceEvidence(w.analysis)(ctx, ask));
        return evidence.map((one) => [one.calculation, one.meets, one.withdrawn, one.withheld]);
      };
      /** How the duty reads, whose own rule is another. */
      const read = async (ctx: CallContext) => {
        const asked = { obligation, asOf, from: null, to: null };
        const [one = assert.fail("it has one occurrence")] = (await looked(w, occurrencesOf, asked, ctx)).occurrences;
        return one;
      };
      const says = async (ctx: CallContext) => {
        const { state, reason, evidence } = await read(ctx);
        return [state, reason, evidence.map(({ calculation }) => calculation)];
      };
      const unjudged = ["undetermined", "measure_not_judged", [id]];
      assert.deepEqual([told(bo), await says(bo)], [[[id, true, undefined, undefined]], unjudged]);

      later(w, 1);
      await wrote(w, withdrawEvent, { event: award, reason: "I read the wrong line." }, bo);
      assert.deepEqual([told(bo), await says(bo)], [[[id, null, [award], undefined]], unjudged]);

      const second = (await event(w, "award", day("2026-02-01"), [office])).id;
      later(w, 1);
      await wrote(w, mergeEvents, { keep: award, absorb: second, reason: "They are one." });
      assert.deepEqual(told(bo), [[id, null, [award], true]]);
      assert.deepEqual(await says(bo), ["undetermined", "event_withdrawn", []]);
      refusedWith(await act(w, readCalculation, { calculation: id }, bo), "calculation_unknown");
      const on = { earliest: "2026-02-02", latest: "2026-02-02" };
      const one = await read(bo);
      const stands = standsOn(w.obligations, bo, { obligation: obligation as ObligationId, days: on, occurrence: one });
      assert.deepEqual(
        [award, id].map((each) => (stands.on as readonly string[]).includes(each)),
        [true, false],
      );
      assert.deepEqual([told(ann), await says(ann)], [[[id, true, undefined, undefined]], unjudged]);

      later(w, 1);
      const since = await measured(ann);
      assert.deepEqual(
        told(bo),
        [id, since].map((each) => [each, null, [award], true]),
      );
      assert.deepEqual(await says(bo), ["undetermined", "event_withdrawn", []]);
      assert.deepEqual(
        told(ann),
        [id, since].map((each) => [each, true, undefined, undefined]),
      );
    },
});
