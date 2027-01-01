// What a calculation measured of a duty that a hearing set off, once that hearing was joined into another: it counts still
// for whoever knew the hearing, nobody else learns of it, and each has their own again once the two are parted.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import type { ObligationId } from "@civicsmith/substrate-obligations";
import { holdEvent, mergeEvents, partEvents, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence, readCalculation } from "../../contract.ts";
import {
  captured,
  column,
  day,
  heldDuty,
  later,
  looked,
  PROJECT_A,
  PROJECT_B,
  page,
  table,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a calculation that measured a duty whose event was joined into another counts for whoever knew that event, and one made since is its maker's again once they are parted":
    async (s) => {
      const w = await world(s);
      const { ann, bea, carl } = w.ctx;
      const { clerk, obligation } = await heldDuty(w, (entity) => ({ kind: "event", eventKind: "hearing", entity }));
      const hearing = async (project: typeof PROJECT_A) => {
        const document = captured(w, project);
        const passage = { passage: page(document), kind: "issued", value: day("2026-02-10"), method: "reader" };
        const requestedBy = captured(w, project, "tester", [document]);
        const given = { document, requestedBy, facts: [{ ...passage, grade: "B" }] };
        const [fact] = await wrote(w, recordDatedFacts, given, carl);
        const attestation = { datedFact: fact?.id, passage: null };
        const held = {
          kind: "hearing",
          status: "scheduled",
          attestation,
          where: null,
          concerns: [clerk],
          within: null,
        };
        return (await wrote(w, holdEvent, held, carl)).id;
      };
      const [kept, joined] = [await hearing(PROJECT_A), await hearing(PROJECT_B)];
      const keyOf = (event: string) => occurrenceKeyOf(obligation as ObligationId, "event", event);
      const all = value(await table(w, "a\r\n1\r\n", [column("a")])).written.key;
      /** Bea, who saw the joined hearing alone, measures the occurrence of the event given. */
      const measured = async (event: string) => {
        const given = {
          question: "How many replies were sent?",
          terms: { counts: "replies", population: null, definition: null, measuresOn: day("2026-02-20") },
          ...{ period: YEAR, kind: "count", inputs: [{ name: "all", ref: { table: all } }], recipe: null },
          ...{ threshold: null, methodNote: null, focus: null },
          evidenceOf: [{ obligation, occurrence: keyOf(event) }],
        };
        const { id } = await wrote(w, createCalculation, given, bea);
        await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." }, bea);
        return id;
      };
      const evidence = (ctx: CallContext, event: string): readonly string[] => {
        const trigger = { kind: "event", ref: event, when: null, label: null };
        const ask = { obligation, version: 1, occurrence: keyOf(event), trigger, due: {}, rule: null } as never;
        return value(occurrenceEvidence(w.analysis)(ctx, ask)).evidence.map(({ calculation }) => calculation);
      };
      const measures = async (ctx: CallContext, calculation: string) =>
        (await looked(w, readCalculation, { calculation }, ctx)).evidenceOf.map(({ occurrence }) => occurrence);

      const before = await measured(joined);
      later(w, 1);
      await wrote(w, mergeEvents, { keep: kept, absorb: joined, reason: "They are one hearing." }, carl);
      later(w, 1);
      assert.deepEqual([evidence(bea, kept), evidence(carl, kept), evidence(ann, kept)], [[before], [before], []]);
      assert.deepEqual([await measures(bea, before), await measures(ann, before)], [[keyOf(joined)], []]);

      // One made since is of the one hearing, so it is told to all, each by the key that they know.
      const since = await measured(kept);
      assert.deepEqual([evidence(bea, kept), evidence(ann, kept)], [[before, since], [since]]);
      assert.deepEqual([await measures(bea, since), await measures(ann, since)], [[keyOf(joined)], [keyOf(kept)]]);

      later(w, 1);
      await wrote(w, partEvents, { event: joined, theirs: [], reason: "They are two." }, carl);
      assert.deepEqual([evidence(bea, joined), evidence(ann, kept)], [[before, since], []]);
    },
});
