// An outcome that a member carried since another withdrew an event that it goes by, as recorded by mistake: only who sees
// that event by another paper can have carried it then, so the member who withdrew it isn't told of it.
import assert from "node:assert/strict";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { addParticipant, attest, bringEventBack, eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome, outcomesCarried, withdrawCarried } from "../../contract.ts";
import { breach, carrying, piece, rested } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an outcome carried since a member withdrew the letter's event isn't told to them while a hidden paper alone holds it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const letter = await canceled(w, { on: "2024-08-04", by: its.office });
      const undone = await passage(w, letter.document, 0);
      const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
      const { cure } = (await w.done("ann", linkCure, linking)).cure;
      const carry = async () => (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried.carried;
      const first = await carry();

      // That the office wrote the letter is told by its event; and, to ann alone, by a paper of her other project too.
      const days = { from: "2024-08-04", to: null };
      const read = eventsConcerning(timeOf(w), await w.as("ann"), its.office as never, ["termination"], 100, days);
      const own = (read.ok ? read.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
      const by = own.attestations[0]?.by;
      assert.ok(by !== undefined && "datedFact" in by);
      const paper = await piece(w, "The office wrote that letter.", DUES);
      const hidden = { document: paper.document, extent: paragraph(0) };
      const attestation = { datedFact: by.datedFact, passage: hidden };
      const held = await w.done("ann", attest, { event: own.id, attestation } as never);
      const known = new Set<string>(own.attestations.map(({ id }) => id));
      const added = held.attestations.find(({ id }) => !known.has(id))?.id ?? assert.fail("it isn't attested anew");
      const author = { event: own.id, entity: its.office, role: "author", attestation: added, vote: null };
      await w.done("ann", addParticipant, author as never);
      const told = async (who: Who) => {
        await rested();
        const waits = await w.done(who, outcomesCarried, { case: its.case });
        return waits.carried.map(({ holds, out }) => [holds, out?.why ?? null]);
      };
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: own.id, reason: "The office never wrote it." });
      const inNoCase = [true, "event_withdrawn"];
      assert.deepEqual([await told("ann"), await told("bo")], [[inNoCase], [[false, "event_withdrawn"]]]);

      await w.pass(SECOND);
      await w.done("ann", withdrawCarried, { carried: first });
      const since = await carry();
      assert.deepEqual([await told("ann"), await told("bo")], [[inNoCase], []]);
      assert.equal(await w.refused("bo", withdrawCarried, { carried: since }), "carried_unknown");
      await w.pass(SECOND);
      await w.done("bo", bringEventBack, { event: own.id });
      assert.deepEqual(await told("bo"), [[true, null]]);
    },
});
