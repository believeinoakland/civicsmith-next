// What was kept by an event's id, for who saw nothing of that event any more as another that they read was joined into it:
// the id names the other to them since, so `eventLost` alone says that what they knew was withdrawn, or is gone.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  bringEventBack,
  eventLost,
  eventWithdrawn,
  holdEvent,
  mergeEvents,
  withdrawEvent,
} from "../../contract.ts";
import { document, event, expungeDocument, onPage, type World, world, wrote } from "./support.ts";

/** What attests by a paper, which states the day. */
async function stating(w: World, doc: string, day: string) {
  const asked = { passage: onPage(doc, 1), kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}
/** The instant now, and the clock a second on. */
function passing(w: World): Instant {
  const now = new Date(w.clock.now()).toISOString() as Instant;
  w.clock.advance(1000);
  return now;
}
const join = (w: World, keep: string, absorb: string) =>
  wrote(w, mergeEvents, { keep, absorb, reason: "They are one." });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what was kept of an event before another was joined into it is told as withdrawn to who had withdrawn it, till it is brought back":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [one, other, third] = [(await event(w)).id, (await event(w)).id, (await event(w)).id];
      await wrote(w, attest, { event: one, attestation: await stating(w, document(w, true), "2026-12-03") });
      const made = passing(w);
      await wrote(w, withdrawEvent, { event: one, reason: "I took another year's agenda for it." }, bo);
      passing(w);
      const lost = (ctx: CallContext, id: Id<string>, at: Instant | null = made) => eventLost(w.time, ctx, id, at);
      assert.deepEqual([lost(bo, one), eventWithdrawn(w.time, bo, one).length], [null, 1]);

      await join(w, one, other);
      passing(w);
      const since = passing(w);
      assert.deepEqual([lost(bo, one), lost(bo, one, null)], ["withdrawn", "withdrawn"]);
      assert.deepEqual([lost(bo, one, since), lost(bo, other), lost(ann, one)], [null, null, null]);

      await join(w, third, one);
      passing(w);
      assert.deepEqual([lost(bo, one), lost(bo, other), lost(bo, third)], ["withdrawn", null, null]);

      await wrote(w, bringEventBack, { event: one }, bo);
      assert.equal(lost(bo, one), null);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what was kept of an event whose paper was removed before another was joined into it is told as gone": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const paper = document(w);
    const more = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    const one = (await wrote(w, holdEvent, { ...more, attestation: await stating(w, paper, "2026-12-01") })).id;
    await wrote(w, attest, { event: one, attestation: await stating(w, document(w, true), "2026-12-03") });
    const other = (await event(w)).id;
    const made = passing(w);
    await expungeDocument(w, paper, { ground: "unlawful_to_hold" });
    passing(w);
    await join(w, one, other);
    assert.deepEqual([eventLost(w.time, bo, one, made), eventLost(w.time, ann, one, made)], ["gone", null]);
  },
});
