// What is told of an event that was withdrawn, to whoever sees nothing else of it, once a member who reads it by a hidden
// paper has joined it to another that stands by such a paper alone: nothing of the joining.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventPutRight,
  eventRelationChangesSeen,
  eventRelationsChangedAfter,
  eventWithdrawn,
  holdEvent,
  mergeEvents,
  relateEvents,
  withdrawEvent,
  withdrawEventRelation,
} from "../../contract.ts";
import { act, document, event, onPage, testimony, value, type World, world, wrote } from "./support.ts";

/** What attests by a limited paper, which states the day. */
async function hidden(w: World, day: string) {
  const asked = { passage: onPage(document(w, true), 1), kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an event withdrawn has the id it had then, though a hidden paper let somebody join it to another": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const one = await event(w, "meeting", "2026-12-01");
    await wrote(w, attest, { event: one.id, attestation: await hidden(w, "2026-12-03") });
    const more = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    const other = await wrote(w, holdEvent, { ...more, attestation: await hidden(w, "2026-12-07") });
    await wrote(w, withdrawEvent, { event: one.id, reason: "I took another year's agenda for it." }, bo);
    const told = async () => {
      const { withdrawn, joined } = value(await act(w, eventPutRight, { event: one.id }, bo));
      return [eventWithdrawn(w.time, bo, one.id), withdrawn, joined];
    };
    const before = await told();
    assert.equal(eventWithdrawn(w.time, bo, one.id)[0]?.event, one.id);
    w.clock.advance(1000);
    await wrote(w, mergeEvents, { keep: other.id, absorb: one.id, reason: "They are one." });
    assert.deepEqual(await told(), before);
    assert.deepEqual(eventWithdrawn(w.time, ann, one.id), [], "she reads it still");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "two that were withdrawn stay two to who withdrew them, though hidden papers let somebody join them, and no change of a link tells of it":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [one, other, reversal] = [await event(w), await event(w, "meeting", "2026-12-08"), await event(w)];
      const taking = { from: reversal.id, to: one.id, kind: "reverses", attestation: testimony("They took it back.") };
      await wrote(w, relateEvents, taking);
      for (const { id } of [one, other]) {
        await wrote(w, attest, { event: id, attestation: await hidden(w, "2026-12-03") });
        await wrote(w, withdrawEvent, { event: id, reason: "I took another year's agenda for it." }, bo);
      }
      const told = async (id: string) => {
        const { withdrawn, joined } = value(await act(w, eventPutRight, { event: id }, bo));
        return [eventWithdrawn(w.time, bo, id), withdrawn, joined];
      };
      const both = async () => [await told(one.id), await told(other.id)];
      const before = await both();
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: one.id, absorb: other.id, reason: "They are one." });
      assert.deepEqual(await both(), before);
      const { changes } = eventRelationsChangedAfter(w.time, null, 500);
      const seenBy = [bo, ann].map((ctx) =>
        eventRelationChangesSeen(
          w.time,
          ctx,
          changes.map(({ position }) => position),
        ),
      );
      assert.deepEqual(seenBy, [
        ["seen", "withheld"],
        ["seen", "seen"],
      ]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a withdrawn event lay within is told as it was then, whatever link somebody who still reads it made or withdrew since":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const [hearing, session] = [await event(w, "hearing"), await event(w)];
      const within = (from: string) => ({ from, to: session.id, kind: "within", attestation: testimony("It was so.") });
      const withdrawn = async () => {
        const { id } = await event(w);
        await wrote(w, attest, { event: id, attestation: await hidden(w, "2026-12-03") });
        return id;
      };
      const [linked, alone, joined] = [await withdrawn(), await withdrawn(), await withdrawn()];
      const link = await wrote(w, relateEvents, within(linked));
      const more = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const other = await wrote(w, holdEvent, { ...more, attestation: await hidden(w, "2026-12-07") });
      await wrote(w, relateEvents, { ...within(other.id), to: hearing.id });
      for (const id of [linked, alone, joined]) await wrote(w, withdrawEvent, { event: id, reason: "My mistake." }, bo);
      const told = async () => {
        const all = [linked, alone, joined].map(async (id) => {
          const { withdrawn } = value(await act(w, eventPutRight, { event: id }, bo));
          return withdrawn?.was.within;
        });
        return Promise.all(all);
      };
      assert.deepEqual(await told(), [session.id, null, null]);
      w.clock.advance(1000);
      await wrote(w, withdrawEventRelation, { relation: link.id, reason: "It was another." });
      await wrote(w, relateEvents, within(alone));
      await wrote(w, mergeEvents, { keep: joined, absorb: other.id, reason: "They are one." });
      assert.deepEqual(await told(), [session.id, null, null]);
    },
});
