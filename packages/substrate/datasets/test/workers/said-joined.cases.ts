// Who reads a frozen table that shows what an office said of an act whose event was joined to another.
import assert from "node:assert/strict";
import { linkUse } from "@civicsmith/substrate-obligations";
import { stateOfAct } from "@civicsmith/substrate-office-acts";
import { holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeUses, readTable } from "../../contract.ts";
import { act, captured, heldUses, issuedOn, later, page, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a table that shows what was said of an event before it was joined is read by who knew that event then, and one that shows what was said since by whoever sees the act":
    async (s) => {
      const w = await world(s);
      /** Whether Ann and Bo read a table that Ann froze, where she said something of the hidden event before or after. */
      const reads = async (isBefore: boolean) => {
        const { events, power } = await heldUses(w, ["discretion"]);
        const fact = await issuedOn(w, captured(w, true), "2026-02-10", true);
        const given = { kind: "discretion", status: "scheduled", attestation: { datedFact: fact?.id, passage: null } };
        const hidden = (await wrote(w, holdEvent, { ...given, where: null, concerns: [], within: null })).id;
        await wrote(w, linkUse, { obligation: power, event: hidden, linked: true, reason: "it cites § 12" });
        const cites = page(captured(w));
        const says = { says: { part: "reason" }, said: "reported", words: "The hall is closed.", cites };
        const say = () => wrote(w, stateOfAct, { act: { power, event: hidden }, ...says });
        if (isBefore) await say();
        later(w, 1);
        await wrote(w, mergeEvents, { keep: events[0]?.id, absorb: hidden, reason: "One act." });
        later(w, 1);
        if (!isBefore) await say();
        later(w, 1);
        const asked = { powers: [power], classBy: null, office: null, from: null, to: null, focus: null };
        const table = { table: (await wrote(w, freezeUses, asked)).table.key, after: null, limit: 9 };
        return [(await act(w, readTable, table)).ok, (await act(w, readTable, table, w.ctx.bo)).ok];
      };
      assert.deepEqual(await reads(true), [true, false]);
      assert.deepEqual(await reads(false), [true, true]);
    },
});
