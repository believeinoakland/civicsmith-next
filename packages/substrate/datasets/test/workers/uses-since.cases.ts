// Who reads a table of uses that was frozen once the event of a use had been joined into another, which everybody sees: as
// the power's own page, it tells of a use linked before that to nobody who sees the other event alone.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { linkUse, usesOfPower } from "@civicsmith/substrate-obligations";
import { holdEvent, mergeEvents, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, readTable } from "../../contract.ts";
import { act, captured, event, heldUses, issuedOn, later, looked, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "a table of uses frozen after a joining, and its number of those canceled, is read by whom the power's own page tells of the use":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const open = (await event(w, "waiver", "2026-02-10")).id;
      const fact = await issuedOn(w, captured(w, true), "2026-02-10", true);
      const attestation = { datedFact: fact?.id, passage: null };
      const given = { kind: "waiver", status: "scheduled", attestation, where: null, concerns: [], within: null };
      const hidden = (await wrote(w, holdEvent, given)).id;
      const [before, since] = [(await heldUses(w, [])).power, (await heldUses(w, [])).power];
      const link = (obligation: string, used: string) =>
        wrote(w, linkUse, { obligation, event: used, linked: true, reason: "It cites § 12." });
      later(w, 1);
      await link(before, hidden);
      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "They are one waiver." });
      later(w, 1);
      await link(since, open);
      later(w, 1);
      /** How many uses the power's page tells each, and whether each reads a table of them that Ann freezes now. */
      const told = async (power: string) => {
        const asked = { powers: [power], office: null, from: null, to: null, classBy: null, focus: null };
        const { key } = (await wrote(w, freezeUses, asked)).table;
        const of = { obligation: power, from: null, to: null, after: null, limit: 10 };
        const reads = async (ctx: CallContext) => [
          (await looked(w, usesOfPower, of, ctx)).items.length,
          (await act(w, readTable, { table: key, after: null, limit: 1 }, ctx)).ok,
        ];
        return [await reads(ann), await reads(bo)];
      };
      const expected = [
        [
          [1, true],
          [0, false],
        ],
        [
          [1, true],
          [1, true],
        ],
      ];
      assert.deepEqual([await told(before), await told(since)], expected);
      const said = { testimony: { basis: "The notice says so.", date: null } };
      await wrote(w, setStatus, { event: open, status: "canceled", attestation: said });
      later(w, 1);
      assert.deepEqual([await told(before), await told(since)], expected);
    },
});
