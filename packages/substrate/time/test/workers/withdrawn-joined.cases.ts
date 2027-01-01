// What is told of an event that was withdrawn, to whoever sees nothing else of it, once a member who reads it by a hidden
// paper has joined it to another that stands by such a paper alone: nothing of the joining.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventPutRight,
  eventWithdrawn,
  holdEvent,
  mergeEvents,
  withdrawEvent,
} from "../../contract.ts";
import { act, document, event, onPage, value, type World, world, wrote } from "./support.ts";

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
});
