// What befalls an event that another was joined to, and what went of either, is told by no id of the other to who saw
// nothing of that one any more as they were joined.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventListed,
  eventMovesSeen,
  eventsRemoved,
  holdEvent,
  mergeEvents,
  withdrawEvent,
} from "../../contract.ts";
import { document, event, givesWay, onPage, value, type World, world, wrote } from "./support.ts";

/** What attests by a paper, which states the day. */
async function stating(w: World, doc: string) {
  const asked = { passage: onPage(doc, 1), kind: "meeting", value: "2026-12-03", method: "I read it." };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}
const join = (w: World, keep: string, absorb: string) =>
  wrote(w, mergeEvents, { keep, absorb, reason: "They are one." });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "what befalls the event that stands is answered and told by no id of one that was withdrawn before it was joined in":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [one, other] = [await event(w), await event(w, "meeting", "2026-12-08")];
      await wrote(w, attest, { event: one.id, attestation: await stating(w, document(w, true)) });
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: one.id, reason: "I took another year's agenda for it." }, bo);
      w.clock.advance(1000);
      await join(w, other.id, one.id);
      w.clock.advance(1000);
      const { cascade } = await wrote(w, withdrawEvent, { event: other.id, reason: "Nor was this one held." }, bo);
      assert.deepEqual(
        cascade.unreached.map(({ fact }) => fact),
        [other.id],
      );
      const { cascades } = value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100));
      const told = (id: Id<string>, ctx: CallContext) => {
        const of = cascades.filter((each) => each.event.source === id && each.event.cause === "event_withdrawn");
        const changes = of.map((each) => ({ ...each.event, at: each.at }));
        return eventMovesSeen(w.time, ctx, changes);
      };
      assert.deepEqual([told(one.id, bo), told(other.id, bo)], [["seen", "withheld"], ["seen"]]);
      assert.deepEqual([told(one.id, ann), told(other.id, ann)], [["seen", "seen"], ["seen"]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "an event read in a file that gave way before it was joined in goes by its own id still, and the file is told of by no other":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const letter = document(w);
      const more = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const one = (await wrote(w, holdEvent, { ...more, attestation: await stating(w, letter) })).id;
      await wrote(w, attest, { event: one, attestation: await stating(w, document(w, true)) });
      const other = (await event(w, "meeting", "2026-12-08")).id;
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      const all = () => ({
        read: [one, other].map((id) => eventListed(w.time, bo, id)),
        went: [one, other].map((id) =>
          eventsRemoved(w.time, bo, { event: id }, "other").map(({ document: gone }): string => gone),
        ),
      });
      const before = all();
      assert.deepEqual([before.read[0], before.read[1]?.id, before.went], [null, other, [[letter], []]]);
      await join(w, other, one);
      const after = all();
      assert.deepEqual(after.went, before.went);
      assert.deepEqual([after.read[0], after.read[1]?.when], [null, before.read[1]?.when]);
      assert.equal(eventListed(w.time, ann, one)?.id, other, "she reads the two as one");
    },
});
