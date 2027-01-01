// Who can tell, from the number of acts linked to none of a table's powers, that an act uses a power hidden from them.
import assert from "node:assert/strict";
import { linkUse } from "@civicsmith/substrate-obligations";
import { correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, frozenStands, readTable } from "../../contract.ts";
import { act, event, heldUses, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "an act that uses a power hidden from a reader is in the number of a table of other powers, and a table that leaves it out isn't theirs":
    async (s) => {
      const w = await world(s);
      const { ann, bo, ada } = w.ctx;
      const open = await heldUses(w, []);
      const hidden = await heldUses(w, [], true);
      await wrote(w, correctOffice, { office: hidden.clerk, to: open.clerk }, ada);
      const waiver = await event(w, "waiver", "2026-02-10", [open.clerk]);
      await wrote(w, linkUse, { obligation: hidden.power, event: waiver.id, linked: true, reason: "It cites § 12." });
      /** The number that Ann's table tells, and what Ann and Bo, who sees the act and not the power, read of it. */
      const told = async (over: object) => {
        const asked = { powers: null, office: null, from: null, to: null, classBy: null, focus: null, ...over };
        const { key, frozen } = (await wrote(w, freezeUses, asked)).table;
        const reads = async (ctx: typeof ann) => {
          const read = await act(w, readTable, { table: key, after: null, limit: 1 }, ctx);
          const stands = await act(w, frozenStands, { table: key }, ctx);
          return [read.ok ? read.value.rows.items.length : read.code, stands.ok ? stands.value.now : stands.code];
        };
        return [frozen?.of === "uses" && frozen.unlinked, await reads(ann), await reads(bo)];
      };
      assert.deepEqual(await told({ powers: [open.power] }), [1, [0, "same"], [0, "same"]]);
      const unseen = ["table_unknown", "table_unknown"];
      assert.deepEqual(await told({ office: open.clerk }), [0, [0, "same"], unseen]);
    },
});
