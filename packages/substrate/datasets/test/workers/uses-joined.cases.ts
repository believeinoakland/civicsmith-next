// What becomes of a frozen table of uses once the event of one was joined into another, which everybody sees.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { linkUse } from "@civicsmith/substrate-obligations";
import { holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, readTable } from "../../contract.ts";
import { act, captured, event, heldUses, issuedOn, later, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a frozen table of a use whose event was joined into one that everybody sees is read by whoever knew that event, as before":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const frozen = async (power: string) => {
        const uses = { powers: [power], office: null, from: null, to: null, classBy: null, focus: null };
        return (await wrote(w, freezeUses, uses)).table.key;
      };
      const fact = await issuedOn(w, captured(w, true), "2026-02-10", true);
      const attestation = { datedFact: fact?.id, passage: null };
      const given = { kind: "waiver", status: "scheduled", attestation, where: null, concerns: [], within: null };
      const hidden = (await wrote(w, holdEvent, given)).id;
      const { power } = await heldUses(w, []);
      await wrote(w, linkUse, { obligation: power, event: hidden, linked: true, reason: "It cites § 12." });
      const [ofHidden, ofOpen] = [await frozen(power), await frozen((await heldUses(w, ["waiver"])).power)];
      const reads = async (table: string, ctx: CallContext) =>
        (await act(w, readTable, { table, after: null, limit: 1 }, ctx)).ok;
      const all = () => Promise.all([reads(ofHidden, ann), reads(ofHidden, bo), reads(ofOpen, bo)]);
      assert.deepEqual(await all(), [true, false, true]);
      later(w, 1);
      const open = (await event(w, "waiver", "2026-02-10")).id;
      await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "They are one waiver." });
      later(w, 1);
      assert.deepEqual(await all(), [true, false, true]);
    },
});
