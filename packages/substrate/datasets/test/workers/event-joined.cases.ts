// A table of acts frozen while an act's event was joined to another, once the two are parted.
import assert from "node:assert/strict";
import { linkUse } from "@civicsmith/substrate-obligations";
import { recordLine } from "@civicsmith/substrate-organisations";
import { addParticipant, holdEvent, mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, readTable } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  event,
  heldUses,
  issuedOn,
  later,
  looked,
  page,
  world,
  wrote,
  ZONE,
} from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "a table frozen of two events joined is read by who knew one of them alone while they are one, and not once they are parted":
    async (s) => {
      const w = await world(s);
      const { events, power } = await heldUses(w, ["discretion"]);
      const his = events[0]?.id as string;
      const fact = await issuedOn(w, captured(w, true), "2026-02-10", true);
      const hidden = await wrote(w, holdEvent, {
        ...{ kind: "discretion", status: "scheduled", attestation: { datedFact: fact?.id, passage: null } },
        ...{ where: null, concerns: [], within: null },
      });
      await wrote(w, linkUse, { obligation: power, event: hidden.id, linked: true, reason: "it cites § 12" });
      later(w, 1);
      await wrote(w, mergeEvents, { keep: hidden.id, absorb: his, reason: "One act." });
      later(w, 1);
      const asked = { powers: [power], classBy: null, office: null, from: null, to: null, focus: null };
      const { table } = await wrote(w, freezeUses, asked, w.ctx.bo);
      const acts = async () =>
        (await looked(w, readTable, { table: table.key, after: null, limit: 9 }, w.ctx.bo)).rows.items.map(
          ({ cells }) => cells[0],
        );
      assert.deepEqual(await acts(), [hidden.id], "a row names the one that stands");
      await wrote(w, partEvents, { event: his, theirs: [], reason: "They are two." });
      const reads = (ctx?: typeof w.ctx.bo) => act(w, readTable, { table: table.key, after: null, limit: 9 }, ctx);
      assert.equal((await reads(w.ctx.bo)).ok, false, "it names one that he never knew");
      assert.ok((await reads()).ok, "who knew both reads it still");
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a table made after the joining tells of a line that an event bounds to who knew that event as the line was recorded":
    async (s) => {
      const w = await world(s);
      const { clerk, power } = await heldUses(w, []);
      const mara = await entity(w, "person", "Mara Quill");
      const done = await event(w, "waiver", "2026-02-12", [clerk]);
      const by = { event: done.id, attestation: done.attestations[0]?.id, vote: null };
      await wrote(w, addParticipant, { ...by, entity: mara, role: "subject" });
      await wrote(w, linkUse, { obligation: power, event: done.id, linked: true, reason: "it cites § 12" });
      const appointed = async (restricted: boolean) => {
        const fact = await issuedOn(w, captured(w, restricted), "2026-02-01", restricted);
        const given = { kind: "appointment", status: "scheduled", attestation: { datedFact: fact?.id, passage: null } };
        return (await wrote(w, holdEvent, { ...given, where: null, concerns: [], within: null })).id;
      };
      const [hidden, open] = [await appointed(true), await appointed(false)];
      const asked = { powers: [power], classBy: null, office: null, from: null, to: null, focus: null };
      /** What a table made now tells of the line, and whether Bo, who sees the act, sees the table. */
      const told = async () => {
        const given = { table: (await wrote(w, freezeUses, asked)).table.key, after: null, limit: 9 };
        const { cells } = (await looked(w, readTable, given)).rows.items[0] ?? assert.fail("the act has a row");
        return [cells[7], (await act(w, readTable, given, w.ctx.bo)).ok];
      };
      assert.deepEqual(await told(), ["none held", true]);
      const from = { event: hidden, edge: "start" };
      await wrote(w, recordLine, {
        ...{ kind: "holds", from: mara, to: clerk, role: null, capacity: "employee", title: null },
        valid: { valid: { from, to: "2029-12-31", precision: "day", zone: ZONE } },
        basis: { passage: page(captured(w)) },
      });
      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "One appointment." });
      later(w, 1);
      assert.deepEqual(await told(), ["holds", false]);
    },
});
