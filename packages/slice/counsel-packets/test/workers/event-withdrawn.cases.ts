// What a packet says to a member who withdrew an event that it goes by, as recorded by mistake: that something of it is gone,
// and never that it is withheld, whether or not a paper that the member doesn't see still holds the event.
import assert from "node:assert/strict";
import { askForDate, attest, bringEventBack, holdEvent, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { readPacket } from "../../contract.ts";
import { assembled } from "./saying.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a packet about an act whose event a member withdrew is read whole by them, with something gone and nothing withheld for it":
    async (state, env) => {
      const w = world(state, env);
      for (const isHeld of [false, true]) {
        const { determination, event, office } = await oneOfEach(w);
        if (isHeld) {
          const { document } = await bring(w, "The office did it on 2026-05-01.");
          await limit(w, document, [DUES]);
          const passage = { document, extent: paragraph(0) };
          const value = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
          const read = { passage, kind: "meeting", value, method: "read" };
          const { id: datedFact } = await w.done("ann", askForDate, read as never);
          await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
        }
        const { packet } = await assembled(w, { project: TIPS, about: [{ determination }] }, "bo");
        const told = async () => {
          const { holds, moved } = (await w.done("bo", readPacket, { packet, version: 1 })).packet;
          return [holds?.gone ?? "by its head alone", moved];
        };
        assert.deepEqual(await told(), [false, false]);
        await w.pass(SECOND);
        await w.done("bo", withdrawEvent, { event, reason: "It was never done." });
        assert.deepEqual(await told(), [true, true], `held by a hidden paper: ${isHeld}`);
        if (isHeld) {
          await w.pass(SECOND);
          const since = await assembled(w, { project: TIPS, about: [{ determination }] }, "ann");
          const ofSince = async () =>
            (await w.done("bo", readPacket, { packet: since.packet, version: 1 })).packet.holds;
          assert.equal(await ofSince(), null, "one made since says nothing of what it pins");
          // hold_event: as tools/world-actions `oneOfEach` has it, by ann's word, which bo sees too.
          const date = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
          const { id: other } = await w.done("ann", holdEvent, {
            ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
            attestation: { testimony: { basis: "I was there too.", date } },
          } as never);
          await w.pass(SECOND);
          // merge_events: event-acts.ts:717-725, ann sees the one by her paper and the other by her word; a reason.
          await w.done("ann", mergeEvents, { keep: event, absorb: other, reason: "They are one act." });
          assert.deepEqual(await told(), [true, true], "another joined into it changes nothing");
          assert.equal(await ofSince(), null);
        }
        await w.pass(SECOND);
        await w.done("bo", bringEventBack, { event });
        assert.equal((await told())[0], false);
      }
    },
});
