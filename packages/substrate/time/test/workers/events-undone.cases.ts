// What a package above is told had undone an event and counts no more: what members are, to each call as it could see it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventPutRight,
  eventsUndone,
  holdEvent,
  mergeEvents,
  relateEvents,
  withdrawEvent,
} from "../../contract.ts";
import { act, document, event, onPage, testimony, value, type World, world, wrote } from "./support.ts";

/** What attests by a limited paper, which states the day. */
async function hidden(w: World) {
  const asked = { passage: onPage(document(w, true), 1), kind: "meeting", value: "2026-12-03", method: "I read it." };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a vote withdrawn that had reversed another is told to who saw it, also once it was joined to one that they see, and of no event unseen":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [vote, later, other] = [await event(w, "vote"), await event(w, "vote"), await event(w, "vote")];
      await wrote(w, attest, { event: later.id, attestation: await hidden(w) });
      const reversed = { kind: "reverses", attestation: testimony("It took that back.") };
      await wrote(w, relateEvents, { ...reversed, from: later.id, to: vote.id });
      const own = { kind: "vote", status: "scheduled", where: null, concerns: [], within: null };
      const unseen = await wrote(w, holdEvent, { ...own, attestation: await hidden(w) });
      await wrote(w, relateEvents, { ...reversed, from: later.id, to: unseen.id });
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: later.id, reason: "I took another year's minutes for it." }, bo);
      w.clock.advance(1000);
      const told = () => [vote.id, unseen.id, later.id].map((id) => eventsUndone(w.time, bo, id));
      const before = told();
      assert.deepEqual(
        before.map((list) => list.map(({ was }) => was.id)),
        [[later.id], [], []],
      );
      assert.deepEqual(before[0], value(await act(w, eventPutRight, { event: vote.id }, bo)).undone);
      assert.deepEqual(eventsUndone(w.time, ann, vote.id), [], "she reads the later one still");
      await wrote(w, mergeEvents, { keep: other.id, absorb: later.id, reason: "They are one." });
      assert.deepEqual(told(), before);
    },
});
