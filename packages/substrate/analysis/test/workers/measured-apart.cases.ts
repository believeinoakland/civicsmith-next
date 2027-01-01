// What a calculation measured of a duty that a hearing set off, which was withdrawn for somebody and then joined into one
// that they read.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import type { ObligationId } from "@civicsmith/substrate-obligations";
import { attest, holdEvent, mergeEvents, recordDatedFacts, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "../../contract.ts";
import {
  captured,
  column,
  day,
  heldDuty,
  later,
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
  "a calculation that measured a duty whose event was withdrawn for somebody measures no other that it was joined to for them, and one made since does":
    async (s) => {
      const w = await world(s);
      const { bea, carl } = w.ctx;
      const { clerk, obligation } = await heldDuty(w, (entity) => ({ kind: "event", eventKind: "hearing", entity }));
      const stating = async (project: typeof PROJECT_A) => {
        const document = captured(w, project);
        const passage = { passage: page(document), kind: "issued", value: day("2026-02-10"), method: "reader" };
        const requestedBy = captured(w, project, "tester", [document]);
        const given = { document, requestedBy, facts: [{ ...passage, grade: "B" }] };
        const [fact] = await wrote(w, recordDatedFacts, given, carl);
        return { datedFact: fact?.id, passage: null };
      };
      const hearing = async () => {
        const given = { kind: "hearing", status: "scheduled", where: null, concerns: [clerk], within: null };
        return (await wrote(w, holdEvent, { ...given, attestation: await stating(PROJECT_B) }, carl)).id;
      };
      const [open, mistaken] = [await hearing(), await hearing()];
      // Carl reads it by a paper of another project besides.
      await wrote(w, attest, { event: mistaken, attestation: await stating(PROJECT_A) }, carl);
      const keyOf = (event: string) => occurrenceKeyOf(obligation as ObligationId, "event", event);
      const all = value(await table(w, "a\r\n1\r\n", [column("a")])).written.key;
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

      const before = await measured(mistaken);
      later(w, 1);
      await wrote(w, withdrawEvent, { event: mistaken, reason: "It was another's." }, bea);
      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: mistaken, reason: "They are one hearing." }, carl);
      later(w, 1);
      const since = await measured(open);
      assert.deepEqual([evidence(carl, open), evidence(bea, open)], [[before, since], [since]]);
    },
});
