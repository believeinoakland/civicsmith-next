// A calculation counts a frozen table of a duty's acts, whose source is in force beside another version that a project alone
// sees with the letter that dates it, and a table of a paper that goes. Ann is in project A, and Bo isn't.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { freezeOccurrences } from "@civicsmith/substrate-datasets";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { releasePolicy } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { calculationRemoved, createCalculation, readCalculation } from "../../contract.ts";
import {
  capture,
  captured,
  column,
  day,
  entity,
  expungeDocument,
  fireOnce,
  later,
  looked,
  PROJECT_A,
  page,
  statedEvent,
  table,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a calculation went is told to who saw what it counts by not seeing another version, and not to who sees that version without its day":
    async (s) => {
      const w = await world(s);
      const [open, letter] = [captured(w), captured(w, true)];
      const stated = (on: string, document: string) => ({ stated: true, date: day(on), cites: page(document) });
      const version = (period: object, restrictedTo: readonly string[] | null) =>
        wrote(w, declareNorm, {
          ...{
            citation: "HSO 4/21",
            kind: "policy",
            issuer: { name: "Port Ellery Selectboard" },
            period,
            restrictedTo,
          },
          ...{
            held: { state: "text", text: [page(open)] },
            basis: null,
            supersedes: null,
            inquiry: null,
            detail: null,
          },
          copy: { declared: "official", saysOfItself: [], currentThrough: null },
          reason: "The selectboard governs the town under it.",
        });
      const first = await version({ start: stated("2020-01-01", open), end: stated("2099-12-31", open) }, null);
      const second = await version({ start: stated("2030-01-01", letter), end: { stated: false } }, [PROJECT_A]);

      const office = await entity(w);
      const nobody = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, observers: [], matter: null };
      const fields = {
        ...{ modality: "duty", obligor: office, ...nobody },
        ...{ reported: [], delegation: null, reviews: null, focus: null, exceptions: [] },
        performance: { act: "post the award", moneyFacts: [], reaches: [] },
        source: { kind: "norm", norm: first.id, path: null },
        trigger: { kind: "event", eventKind: "award", entity: office },
        due: { basis: "window", date: day("2026-02-28") },
      };
      const { obligation } = await wrote(w, declareObligation, { fields, clause: "§ 2: shall post each award" });
      await statedEvent(w, captured(w), "award", "2026-02-02", [office]);
      const acts = await wrote(w, freezeOccurrences, {
        ...{
          obligation,
          asOf: "2026-03-09T16:00:00Z",
          from: "2026-01-01",
          to: "2026-03-08",
          classBy: null,
          focus: null,
        },
      });

      const ports = "office\r\nPorts\r\n";
      const address = capture(w, ports);
      const paper = w.fakes.captures.get(address)?.document ?? assert.fail("it was captured");
      const held = value(await table(w, ports, [column("office")], { capture: address }));
      const { id } = await wrote(w, createCalculation, {
        question: "How many were posted?",
        terms: { counts: "awards", population: null, definition: null, measuresOn: day("2026-02-20") },
        ...{ period: YEAR, kind: "count", threshold: null, methodNote: null, evidenceOf: [], focus: null },
        inputs: [
          { name: "acts", ref: { table: acts.table.key } },
          { name: "ports", ref: { table: held.written.key } },
        ],
        recipe: {
          method: "bio-calc/1",
          inputs: [
            { name: "acts", kind: "table" },
            { name: "ports", kind: "table" },
          ],
          steps: [{ as: "n", op: "count", from: "acts" }],
          output: "n",
        },
      });
      const { ann, bo } = w.ctx;
      for (const ctx of [ann, bo]) assert.equal((await looked(w, readCalculation, { calculation: id }, ctx)).id, id);

      later(w, 1);
      await expungeDocument(w, paper, { ground: "unlawful_to_hold" });
      later(w, 1);
      await fireOnce(w);
      const told = (ctx: CallContext) => calculationRemoved(w.analysis, ctx, id).map(({ document }) => document);
      assert.deepEqual([told(ann), told(bo)], [[paper], [paper]]);

      await wrote(w, releasePolicy, { policy: second.id, reason: "The order was published." }, w.ctx.ada);
      assert.deepEqual([told(ann), told(bo)], [[paper], []]);
    },
});
