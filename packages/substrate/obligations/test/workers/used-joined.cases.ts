// An act linked to a power as a use of it, once its event was joined into another: who linked it and why is told to
// whoever saw that event, and nobody else learns by it that there was one.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { heldUses, linkUse, usesOfPower } from "../../contract.ts";
import {
  declared,
  entity,
  fields,
  heldFact,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a use linked before its event was joined into another is told to whoever saw that event alone, its unlinking too, and one linked since to all":
    async (s) => {
      const w = await world(s);
      const { ann, bo, ada } = w.ctx;
      const eve = { ...bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
      const at = (hour: string) => w.clock.set(Date.parse(`2026-03-10T${hour}:00:00Z`));
      at("09");
      const waiver = async (project: typeof PROJECT_A) => {
        const attestation = { datedFact: await heldFact(w, "2026-02-10", project), passage: null };
        const given = { kind: "waiver", status: "scheduled", attestation, where: null, concerns: [], within: null };
        return (await wrote(w, holdEvent, given, ada)).id;
      };
      const [kept, joined] = [await waiver(PROJECT_A), await waiver(PROJECT_B)];
      const inForce = await norm(w);
      const performance = { act: "waive a fee", moneyFacts: [], reaches: [] };
      const obligation = await declared(w, fields(await entity(w), inForce, { modality: "power", performance }));
      const link = (ctx: CallContext, event: string, linked: boolean, reason: string) =>
        wrote(w, linkUse, { obligation, event, linked, reason }, ctx);
      const read = async (ctx: CallContext) => {
        const page = await looked(w, usesOfPower, { obligation, from: null, to: null, after: null, limit: 10 }, ctx);
        return page.items.map(({ event, linked, reason }) => [event, linked, reason]);
      };
      // Eve, who sees the joined alone, asks as the packages above do.
      const ofEve = () =>
        value(heldUses(w.obligations, eve, { office: null, from: null, to: null, limit: 10 })).uses.map(
          ({ event }) => event,
        );
      await link(ada, joined, true, "Of the joined.");
      at("10");
      await wrote(w, mergeEvents, { keep: kept, absorb: joined, reason: "They are one." }, ada);
      const its = [[kept, true, "Of the joined."]];
      assert.deepEqual([await read(ada), ofEve(), await read(ann)], [its, [kept], []]);
      at("11");
      await link(ada, joined, false, "It waived nothing.");
      const none = [[kept, false, "It waived nothing."]];
      assert.deepEqual([await read(ada), ofEve(), await read(ann)], [none, [], []]);
      at("12");
      await link(ann, kept, true, "Since.");
      const since = [[kept, true, "Since."]];
      assert.deepEqual([await read(ada), ofEve(), await read(ann)], [since, [kept], since]);
    },
});
