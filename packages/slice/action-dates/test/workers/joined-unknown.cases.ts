// A date counted from a hidden event, once that was joined to one that everybody sees.
import assert from "node:assert/strict";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { clockOf } from "../../contract.ts";
import { datesOf, day, opened, stated, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "it stays without its day and its basis for who didn't know that event, and reads to them as no more overdue than before":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"), { kind: "other" });
      const { document } = await bring(w, "The board met on the 1st.", { limitedTo: [DUES] });
      const passage = { document, extent: paragraph(0) };
      const on = day("2026-12-01");
      const { id: datedFact } = await w.done("ann", askForDate, {
        ...{ passage, kind: "meeting", value: on, method: "read" },
      } as never);
      const meeting = async (attestation: object) =>
        (
          await w.done("ann", holdEvent, {
            ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null, attestation },
          } as never)
        ).id;
      const hidden = await meeting({ datedFact, passage });
      const open = await meeting({ testimony: { basis: "I was there.", date: on } });
      const { clock } = await stated(w, action, {
        basis: { basis: "dependency", precedes: hidden, lead: 1, why: "It comes first." },
      } as never);
      const told = async (who: Who) => {
        const read = clockOf(datesOf(w), await w.as(who), clock);
        assert.ok(read.ok);
        const { basis, due, stands, withheld } = read.value;
        return [basis !== null && "precedes" in basis ? basis.precedes : null, due !== null, stands, withheld];
      };
      const before = [await told("ann"), await told("bo")];
      assert.deepEqual(before, [
        [hidden, true, "overdue", false],
        [null, false, "undetermined", true],
      ]);
      await w.pass(60_000);
      await w.done("ann", mergeEvents, { keep: open, absorb: hidden, reason: "One meeting." });
      await w.pass(60_000);
      assert.deepEqual([await told("ann"), await told("bo")], before);

      // One counted from it since is of the one meeting, which each is told by the id that they know.
      const { clock: since } = await stated(w, action, {
        basis: { basis: "dependency", precedes: hidden, lead: 2, why: "So we write." },
      } as never);
      const read = clockOf(datesOf(w), await w.as("bo"), since);
      assert.ok(read.ok && read.value.basis !== null && "precedes" in read.value.basis);
      assert.deepEqual([read.value.basis.precedes, read.value.due !== null], [open, true]);
    },
});
