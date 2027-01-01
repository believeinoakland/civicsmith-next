// A table of acts frozen while an act's event was joined to another, once the two are parted.
import assert from "node:assert/strict";
import { linkUse } from "@civicsmith/substrate-obligations";
import { holdEvent, mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, readTable } from "../../contract.ts";
import { captured, heldUses, issuedOn, later, looked, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "a table that was frozen of two events joined is still told, once they are parted, to who knew one of them alone":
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
      assert.deepEqual(await acts(), [hidden.id]);
    },
});
