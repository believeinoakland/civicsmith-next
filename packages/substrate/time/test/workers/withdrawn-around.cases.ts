// A withdrawn event beside what else is done to it or to what it was one with: a joining and a parting, a splitting before
// and after, the same word given again, a later status, a limiting, and an expunging of what attested it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  bringEventBack,
  chooseGoverning,
  type Event,
  eventListed,
  eventPutOffFrom,
  eventPutRight,
  eventsOutside,
  eventWithdrawn,
  holdEvent,
  mergeEvents,
  partEvents,
  setStatus,
  splitEvent,
  withdrawEvent,
} from "../../contract.ts";
import {
  act,
  cascadesFed,
  document,
  entity,
  event,
  expungeDocument,
  finding,
  onPage,
  PROJECT_A,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "I took the agenda of another year for it.";

/** What attests by a document, which states the day. */
async function stating(w: World, doc: string, day: string) {
  const asked = { passage: onPage(doc, 1), kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}
const held = (w: World, attestation: unknown, more: object = {}) =>
  wrote(w, holdEvent, {
    ...{ kind: "meeting", status: "scheduled", attestation, where: null, concerns: [], within: null },
    ...more,
  });
const idOf = ({ attestations }: Pick<Event, "attestations">, at: number): string =>
  attestations.at(at)?.id ?? assert.fail("it isn't attested so often");
const dayOf = (w: World, ctx: CallContext, id: Id<string>) => eventListed(w.time, ctx, id)?.when?.value ?? null;

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "two that were joined are withdrawn as one, come back as one, and are parted as they were": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const pair = [await event(w, "vote", "2026-12-01"), await event(w, "vote", "2026-12-05")] as const;
    const [kept, taken] = pair;
    const before = pair.map(({ id }) => eventListed(w.time, ann, id));
    await wrote(w, mergeEvents, { keep: kept.id, absorb: taken.id, reason: "They are one vote." });
    const joined = eventListed(w.time, ann, kept.id);
    await wrote(w, withdrawEvent, { event: taken.id, reason }, bo);
    for (const { id } of pair) {
      assert.equal(eventListed(w.time, ann, id), null);
      const withdrawn = eventWithdrawn(w.time, ann, id).map((one) => one.event);
      assert.deepEqual(withdrawn, [kept.id, kept.id], "asked by either of its ids, it has the one it goes by");
    }
    const { event: back } = await wrote(w, bringEventBack, { event: kept.id });
    assert.deepEqual(back, joined);
    const parted = await wrote(w, partEvents, { event: taken.id, theirs: [], reason: "They are two." });
    assert.deepEqual([parted.kept, parted.parted], before);
  },

  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  "another joined into it while a part was withdrawn leaves the day to what gave it, once that is brought back": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const one = await event(w, "meeting", "2026-12-01");
    const mine = await stating(w, document(w, true), "2026-12-03");
    await wrote(w, attest, { event: one.id, attestation: mine });
    await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
    const other = await event(w, "meeting", "2026-12-07");
    await wrote(w, mergeEvents, { keep: one.id, absorb: other.id, reason: "They are one." });
    assert.deepEqual([dayOf(w, ann, one.id), dayOf(w, bo, one.id)], ["2026-12-03", "2026-12-07"]);
    await wrote(w, bringEventBack, { event: one.id }, bo);
    assert.deepEqual([dayOf(w, ann, one.id), dayOf(w, bo, one.id)], ["2026-12-01", "2026-12-01"]);
  },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "of two that were one, withdrawing the one takes nothing from the other": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const [body, outer] = [await entity(w, "body", "Harbor Council"), await event(w)];
    const more = { where: { stated: "Room 2" }, concerns: [body], within: outer.id };
    const one = await held(w, testimony("I was in the room.", "2026-12-05"), more);
    const second = await wrote(w, attest, { event: one.id, attestation: testimony("I heard.", "2026-12-09") });
    const moved = { event: one.id, status: "rescheduled", attestation: testimony("It was moved.") };
    const third = await wrote(w, setStatus, moved);
    const attestations = [idOf(second, 1), idOf(third, 2)];
    const { split } = await wrote(w, splitEvent, { event: one.id, attestations, reason: "They are two." });
    const read = () => {
      const now = eventListed(w.time, ann, split.id) ?? assert.fail("the other stands");
      return { now, off: eventPutOffFrom(w.time, ann, now).map((day) => day.value) };
    };
    const before = read();
    assert.deepEqual([before.now.concerns, before.now.within, before.now.where], [[body], outer.id, more.where]);
    assert.deepEqual([before.now.status, before.now.putOff, before.off], ["rescheduled", false, ["2026-12-05"]]);
    await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
    assert.equal(eventListed(w.time, ann, one.id), null);
    assert.deepEqual(read(), before);
  },

  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "joined again with the one it was split from, it states no more what was withdrawn from that, and who rests on it is told":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const where = { stated: "Room 2" };
      const one = await held(w, testimony("I was in the room.", "2026-12-05"), { where });
      await wrote(w, attest, { event: one.id, attestation: await stating(w, document(w, true), "2026-12-05") });
      const third = await wrote(w, attest, { event: one.id, attestation: testimony("I heard.", "2026-12-05") });
      const given = { event: one.id, attestations: [idOf(third, 2)], reason: "They are two." };
      const { split } = await wrote(w, splitEvent, given);
      await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
      assert.deepEqual(eventListed(w.time, ann, split.id)?.where, where);
      const resting = finding(w, [split.id]);
      const count = cascadesFed(w).length;
      const joining = { keep: split.id, absorb: one.id, reason: "They are one after all." };
      const { event: joined, cascade } = await wrote(w, mergeEvents, joining);
      assert.deepEqual([joined.where, cascade.flagged], [null, [resting]]);
      const fed = cascadesFed(w).slice(count);
      assert.deepEqual(
        fed.filter(([cause]) => cause === "event_withdrawn"),
        [["event_withdrawn", split.id]],
      );
      const { event: back } = await wrote(w, bringEventBack, { event: split.id }, bo);
      assert.deepEqual(back.where, where);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what is split from an event states nothing that was withdrawn from it before": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const body = await entity(w, "body", "Harbor Council");
    const more = { where: { stated: "Room 2" }, concerns: [body] };
    const one = await held(w, testimony("I was in the room.", "2026-12-05"), more);
    for (const day of ["2026-12-03", "2026-12-04"])
      await wrote(w, attest, { event: one.id, attestation: await stating(w, document(w, true), day) });
    await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
    const left = eventListed(w.time, ann, one.id) ?? assert.fail("it stands by the papers");
    assert.deepEqual([left.attestations.length, left.concerns, left.where, left.status], [2, [], null, null]);
    const given = { event: one.id, attestations: [idOf(left, 1)], reason: "They are two." };
    const { split } = await wrote(w, splitEvent, given);
    assert.deepEqual([split.concerns, split.where, split.status, split.when?.value], [[], null, null, "2026-12-04"]);
    assert.equal(eventListed(w.time, bo, split.id), null);
  },

  "the same word given again while it is withdrawn is another, which counts": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const word = testimony("I was in the room.", "2026-12-01");
    const one = await held(w, word);
    await wrote(w, attest, { event: one.id, attestation: await stating(w, document(w, true), "2026-12-03") });
    await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
    assert.equal(eventListed(w.time, bo, one.id), null);
    const again = await wrote(w, attest, { event: one.id, attestation: word });
    assert.equal(again.attestations.length, 2);
    assert.notEqual(idOf(again, 1), idOf(one, 0));
    assert.equal(dayOf(w, bo, one.id), "2026-12-01");
    assert.deepEqual(eventWithdrawn(w.time, bo, one.id), [], "it stands for them now");
    assert.equal(value(await act(w, eventPutRight, { event: one.id }, bo)).withdrawn?.reason, reason);
    assert.equal(dayOf(w, ann, one.id), "2026-12-03");
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a status stated after one that was withdrawn still tells from what day the meeting was put off": async (s) => {
    const w = await world(s);
    const { bo } = w.ctx;
    const first = await stating(w, document(w, true), "2026-12-03");
    const one = await held(w, first);
    await wrote(w, setStatus, { event: one.id, status: "postponed", attestation: first });
    await wrote(w, setStatus, { event: one.id, status: "scheduled", attestation: testimony("It stands.") });
    await wrote(w, withdrawEvent, { event: one.id, reason }, bo);
    const later = await stating(w, document(w, true), "2026-12-09");
    const given = await wrote(w, attest, { event: one.id, attestation: later });
    const chosen = { event: one.id, attestation: idOf(given, 1), reason: "It is the later." };
    await wrote(w, chooseGoverning, chosen);
    const word = testimony("It was moved.");
    const now = await wrote(w, setStatus, { event: one.id, status: "rescheduled", attestation: word });
    assert.deepEqual([now.status, now.when?.value, now.putOff], ["rescheduled", "2026-12-09", false]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an event that stands by a paper alone goes with it, whatever was withdrawn beside it": async (s) => {
    const w = await world(s);
    const { bo } = w.ctx;
    const [paper, other] = [document(w), await event(w)];
    const one = await event(w);
    const mine = await stating(w, document(w, true), "2026-12-03");
    await wrote(w, attest, { event: one.id, attestation: mine });
    for (const { id } of [one, other]) await wrote(w, withdrawEvent, { event: id, reason }, bo);
    await wrote(w, attest, { event: one.id, attestation: await stating(w, paper, "2026-12-05") });
    const asked = { documents: [paper as Id<string>], within: [PROJECT_A], projects: [PROJECT_A] };
    const stands = eventsOutside(w.time, asked);
    assert.deepEqual([stands(one.id), stands(other.id)], ["goes", "apart"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a paper expunged while it was withdrawn doesn't come back with the rest": async (s) => {
    const w = await world(s);
    const { ann } = w.ctx;
    const paper = document(w, true);
    const mine = await stating(w, paper, "2026-12-03");
    const [alone, both] = [await held(w, mine), await event(w)];
    await wrote(w, attest, { event: both.id, attestation: mine });
    for (const { id } of [alone, both]) await wrote(w, withdrawEvent, { event: id, reason });
    await expungeDocument(w, paper, { ground: "unlawful_to_hold" });
    const { event: back } = await wrote(w, bringEventBack, { event: both.id });
    assert.deepEqual([back.attestations.map(({ id }) => id), back.when], [[idOf(both, 0)], both.when]);
    refusedWith(await act(w, bringEventBack, { event: alone.id }), "event_unknown");
    refusedWith(await act(w, eventPutRight, { event: alone.id }), "event_unknown");
    assert.deepEqual(eventWithdrawn(w.time, ann, alone.id), []);
  },
});
