// Who saw nothing of an event any more, since all that they had seen of it was withdrawn or gone, as somebody who reads it
// by a hidden paper joined it to another that they do read: to them the two are two still, whichever was kept.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aliasAct,
  askForDate,
  attest,
  bringEventBack,
  eventDetails,
  eventForAct,
  eventIdsSeen,
  eventKnownAs,
  eventListed,
  eventOf,
  eventOffs,
  eventPutRight,
  eventRelationChangesSeen,
  eventRelationsChangedAfter,
  eventsBefore,
  eventWithdrawn,
  holdEvent,
  knownBy,
  mergeEvents,
  readEvent,
  relateEvents,
  relationsOfEvents,
  teamTime,
  whoWasSent,
  withdrawEvent,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  event,
  expungeDocument,
  onPage,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const ACT = "ACT-2025-0042";
const reason = "I took another year's agenda for it.";

/** What attests by a paper, which states the day. */
async function stating(w: World, doc: string, day: string) {
  const asked = { passage: onPage(doc, 1), kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
}

/** An event concerning a body, with the number of an old act, which a third reversed; and another, concerning another body.
 *  Ann reads the first by a limited paper besides, and everybody could by what is given, until Bo withdrew it. */
async function two(w: World) {
  const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Port Board")];
  const one = await event(w, "meeting", "2026-12-01", [council]);
  const other = await event(w, "meeting", "2026-12-08", [board]);
  const reversing = await event(w, "vote", "2026-12-09");
  await wrote(w, attest, { event: one.id, attestation: await stating(w, document(w, true), "2026-12-03") });
  await wrote(w, aliasAct, { act: ACT, event: one.id, reason: "It is so." });
  const taking = { from: reversing.id, to: one.id, kind: "reverses", attestation: testimony("They took it back.") };
  await wrote(w, relateEvents, taking);
  w.clock.advance(1000);
  await wrote(w, withdrawEvent, { event: one.id, reason }, w.ctx.bo);
  w.clock.advance(1000);
  return { one: one.id, other: other.id, council: council as Id<string>, board: board as Id<string> };
}
const join = (w: World, keep: string, absorb: string) =>
  wrote(w, mergeEvents, { keep, absorb, reason: "They are one." });

/** All that time answers a call of an event by an id of it. */
async function told(w: World, ctx: CallContext, id: Id<string>) {
  const { time } = w;
  const [of, team] = [eventOf(time, ctx, id), teamTime(time, ctx)];
  const [read, putRight, sent] = [
    await act(w, readEvent, { event: id }, ctx),
    await act(w, eventPutRight, { event: id }, ctx),
    await act(w, whoWasSent, { event: id }, ctx),
  ];
  return {
    ...{ read, putRight, sent, isRead: of.ok, isListed: eventListed(time, ctx, id) !== null },
    ...{ details: eventDetails(time, ctx, id), offs: eventOffs(time, ctx, id), team: team.event(id) },
    ...{ isTeamWithdrawn: team.withdrawn(id), withdrawn: eventWithdrawn(time, ctx, id, true) },
    ...{ as: eventKnownAs(time, ctx, id), knownBy: knownBy(time, ctx, id, null) },
  };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an event withdrawn reads as it did, and so does another that it was joined into, to who saw nothing of it any more":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const { one, other, council, board } = await two(w);
      const all = async () => ({
        ...{ one: await told(w, bo, one), other: await told(w, bo, other) },
        ids: eventIdsSeen(w.time, bo, one),
        // Of the other a link to the one is read since: a member reads it still, and nobody is told that it was to another.
        relations: value(await act(w, relationsOfEvents, { events: [one] }, bo)),
        before: [council, board].map((body) => eventsBefore(w.time, bo, body)),
        act: value(await act(w, eventForAct, { act: ACT }, bo)),
      });
      const before = await all();
      assert.deepEqual([before.one.isRead, before.one.isTeamWithdrawn, before.act.event], [false, true, null]);
      assert.deepEqual([before.one.withdrawn[0]?.event, before.before.map((list) => list.length)], [one, [1, 0]]);
      await join(w, other, one);
      assert.deepEqual(await all(), before);
      refusedWith(await act(w, bringEventBack, { event: other }, bo), "event_unknown");

      // What is kept by its id since is of both, and told to him as to who never saw it.
      const [first, second] = eventIdsSeen(w.time, bo, other);
      assert.deepEqual([first?.id, first?.since, second?.id], [other, null, one]);
      assert.ok(second !== undefined && second.since !== null && second.since === second.joined[other]);

      assert.equal(eventListed(w.time, ann, one)?.id, other, "she reads the two as one");
      assert.deepEqual(value(await act(w, eventForAct, { act: ACT })), { event: other });

      const { event: back } = await wrote(w, bringEventBack, { event: one }, bo);
      assert.deepEqual(
        [back.id, eventListed(w.time, bo, one)?.id, eventWithdrawn(w.time, bo, one)],
        [other, other, []],
      );
      const { joined } = value(await act(w, eventPutRight, { event: other }, bo));
      assert.deepEqual(
        joined.map((joining) => joining.event),
        [one],
        "he is told of the joining as whoever reads both",
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "where the one kept is the one withdrawn, the other goes by its own id, and what was kept by the first before is withheld":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const { one, other } = await two(w);
      assert.deepEqual(knownBy(w.time, bo, one, null), [[]]);
      await join(w, one, other);
      const as = (ctx: CallContext) => [one, other].map((id) => eventKnownAs(w.time, ctx, id));
      assert.deepEqual(
        [as(bo), as(ann)],
        [
          [other, other],
          [one, other],
        ],
      );
      assert.deepEqual([knownBy(w.time, bo, one, null), knownBy(w.time, bo, other, null)], [[], [[]]]);
      const { joined } = value(await act(w, eventPutRight, { event: other }, bo));
      assert.deepEqual([value(await act(w, readEvent, { event: other }, bo)).aliases, joined], [[ACT], []]);
      await wrote(w, bringEventBack, { event: one }, bo);
      assert.deepEqual(as(bo), [one, other]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an event whose paper was removed is told of as before, and the paper by no other that it was joined into": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const paper = document(w);
    const more = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    const one = (await wrote(w, holdEvent, { ...more, attestation: await stating(w, paper, "2026-12-01") })).id;
    await wrote(w, attest, { event: one, attestation: await stating(w, document(w, true), "2026-12-03") });
    const other = (await event(w, "meeting", "2026-12-08")).id;
    w.clock.advance(1000);
    await expungeDocument(w, paper, { ground: "unlawful_to_hold" });
    w.clock.advance(1000);
    const all = async () => [await told(w, bo, one), await told(w, bo, other), eventIdsSeen(w.time, bo, one)];
    const before = await all();
    await join(w, other, one);
    assert.deepEqual(await all(), before);
    assert.deepEqual(value(await act(w, readEvent, { event: other }, ann)).aliases, [one]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a joining tells who saw nothing of one of the two of no link of that one": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const { one, other } = await two(w);
    await join(w, other, one);
    const positions = eventRelationsChangedAfter(w.time, null, 500).changes.map(({ position }) => position);
    const seenBy = [bo, ann].map((ctx) => eventRelationChangesSeen(w.time, ctx, positions));
    assert.deepEqual(seenBy, [
      ["seen", "withheld"],
      ["seen", "seen"],
    ]);
  },
});
