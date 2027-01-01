// Parting two events that were joined by mistake: each reads again as it did, what came since goes where the member says,
// and nobody is told of what they may not see.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { read, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  aliasAct,
  attest,
  chooseGoverning,
  eventMovesSeen,
  eventPutRight,
  holdEvent,
  mergeEvents,
  partEvents,
  readEvent,
  relateEvents,
  setStatus,
} from "../../contract.ts";
import { RELATION } from "../../src/tables.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  finding,
  flagged,
  heldApart,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const MISTAKE = "I took them for one.";
const JOINED = "They are one vote.";

/** How events read, and every relation as it is held. */
async function standing(s: DurableObjectState, w: World, ids: readonly string[]) {
  const events = [];
  for (const id of ids) events.push(value(await act(w, readEvent, { event: id })));
  const relations = value(
    read(
      heldApart(s),
      sql`SELECT id, kind, from_event, to_event, author, made_at, withdrawn_at FROM ${RELATION} ORDER BY seq`,
    ),
  );
  return { events, relations };
}
const held = (w: World, kind: string, more: object) =>
  wrote(w, holdEvent, {
    ...{ kind, status: "scheduled", attestation: testimony("I was in the room.", "2026-12-05") },
    ...{ where: null, concerns: [], within: null, ...more },
  });
const lastOf = (ids: readonly { readonly id: string }[]): string => ids.at(-1)?.id ?? assert.fail("none is held");

export const Cases = casesObject({
  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  // canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
  "parted, each event and each relation reads as before they were joined": async (s) => {
    const w = await world(s);
    const [kept, third, outer] = [await event(w, "vote"), await event(w), await event(w, "meeting")];
    const where = { stated: "Room 2" };
    const taken = await held(w, "vote", { where, concerns: [kept.id, third.id], within: outer.id });
    const inner = await held(w, "statement", { concerns: [taken.id], within: taken.id });
    const second = await wrote(w, attest, { event: taken.id, attestation: testimony("I heard.", "2026-12-08") });
    const governing = lastOf(second.attestations);
    await wrote(w, chooseGoverning, { event: taken.id, attestation: governing, reason: "It is the later." });
    for (const [of, name, vote] of [
      [kept, "Jo Park", "aye"],
      [taken, "Sam Ortiz", "nay"],
    ] as const) {
      const person = await entity(w, "person", name);
      const attestation = of.attestations[0]?.id;
      await wrote(w, addParticipant, { event: of.id, entity: person, role: "voted", attestation, vote });
    }
    await wrote(w, aliasAct, { act: "ACT-9", event: taken.id, reason: "Its old number." });
    await wrote(w, setStatus, { event: taken.id, status: "canceled", attestation: testimony("It was called off.") });
    for (const [from, to] of [
      [taken, kept],
      [third, taken],
      [taken, third],
    ] as const)
      await wrote(w, relateEvents, {
        from: from.id,
        to: to.id,
        kind: "answers",
        attestation: testimony("It says so."),
      });
    const ids = [kept, taken, third, outer, inner].map(({ id }) => id);
    const before = await standing(s, w, ids);

    await wrote(w, mergeEvents, { keep: kept.id, absorb: taken.id, reason: JOINED });
    const look = value(await act(w, eventPutRight, { event: kept.id }));
    assert.deepEqual(
      look.joined.map(({ at, ...one }) => one),
      [
        {
          ...{ event: taken.id, by: w.ctx.ann.caller, reason: JOINED },
          attestations: before.events[1]?.attestations.map(({ id }) => id),
          since: { attestations: [], relations: [] },
        },
      ],
    );
    const parted = await wrote(w, partEvents, { event: taken.id, theirs: [], reason: MISTAKE });
    assert.deepEqual([parted.kept, parted.parted], before.events.slice(0, 2));
    assert.deepEqual(await standing(s, w, ids), before);
    const now = value(await act(w, eventPutRight, { event: taken.id }));
    assert.deepEqual([now.joined, now.parted.map((one) => [one.event, one.reason])], [[], [[kept.id, MISTAKE]]]);
    refusedWith(await act(w, partEvents, { event: taken.id, theirs: [], reason: MISTAKE }), "events_not_joined");
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "what was added while they were joined goes where the member says, and no status keeps the other's day": async (
    s,
  ) => {
    const w = await world(s);
    const [kept, taken, third] = [await event(w), await event(w, "meeting", "2026-12-05"), await event(w)];
    await wrote(w, mergeEvents, { keep: kept.id, absorb: taken.id, reason: JOINED });
    const more = await wrote(w, attest, { event: kept.id, attestation: testimony("I heard.", "2026-12-09") });
    const heard = lastOf(more.attestations);
    const person = await entity(w, "person", "Sam Ortiz");
    await wrote(w, addParticipant, {
      ...{ event: kept.id, entity: person, role: "present", attestation: heard, vote: null },
    });
    const off = { event: kept.id, status: "rescheduled", attestation: testimony("It is put off.") };
    const said = lastOf((await wrote(w, setStatus, off)).attestations);
    const answers = { from: kept.id, to: third.id, kind: "answers", attestation: testimony("It says so.") };
    const { id: relation } = await wrote(w, relateEvents, answers);
    const [joined] = value(await act(w, eventPutRight, { event: kept.id })).joined;
    assert.deepEqual(joined?.since, { attestations: [heard, said], relations: [relation] });
    for (const own of [kept, taken]) {
      const theirs = [own.attestations[0]?.id];
      refusedWith(await act(w, partEvents, { event: taken.id, theirs, reason: MISTAKE }), "part_unknown");
    }
    const all = { event: taken.id, theirs: [heard, said, relation], reason: MISTAKE };
    const parted = await wrote(w, partEvents, all);
    assert.deepEqual(parted.kept, { ...kept, aliases: [] });
    assert.deepEqual(
      parted.parted?.participants.map((one) => one.entity),
      [person],
    );
    assert.deepEqual(
      [parted.parted?.status, parted.parted?.when?.value, parted.parted?.putOff],
      ["rescheduled", "2026-12-05", true],
      "it was put off from its own day, and never from the other's",
    );
    const { relations } = await standing(s, w, []);
    assert.deepEqual([relations[0]?.from_event, relations[0]?.to_event], [taken.id, third.id]);

    await wrote(w, mergeEvents, { keep: third.id, absorb: kept.id, reason: JOINED });
    const again = await wrote(w, attest, { event: third.id, attestation: testimony("I heard of it.") });
    const left = await wrote(w, partEvents, { event: kept.id, theirs: [], reason: MISTAKE });
    assert.equal(left.kept?.attestations.at(-1)?.id, lastOf(again.attestations), "what isn't named stays");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "what cites either is flagged though no day moved, and what is hidden is told to nobody who may not see it": async (
    s,
  ) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const [kept, taken, other] = [await event(w), await event(w), await event(w)];
    await wrote(w, mergeEvents, { keep: kept.id, absorb: taken.id, reason: JOINED });
    const [one, two, apart] = [kept, taken, other].map(({ id }) => finding(w, [id]));
    const { cascade } = await wrote(w, partEvents, { event: taken.id, theirs: [], reason: MISTAKE });
    assert.deepEqual(cascade, {
      flagged: [one, two].sort(),
      named: [],
      unreached: [kept.id, taken.id].map((fact) => ({ fact, why: "other_scope" })),
    });
    assert.ok(!flagged(w).includes(apart ?? ""));

    const papers = document(w, true);
    const cited = { datedFact: (await datedFact(w, papers, "2026-12-03")).id, passage: null };
    /** Whom the cascades of the last act over an event are told to. */
    const told = (source: string) => {
      const all = value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100)).cascades;
      const last = all.at(-1)?.at;
      const of = all.filter((change) => change.at === last && change.event.source === (source as Id<string>));
      const asked = of.map(({ at }) => ({ source: source as Id<string>, at }));
      assert.ok(asked.length > 0);
      return [ann, bo].map((ctx) => [...new Set(eventMovesSeen(w.time, ctx, asked))]);
    };
    const hidden = await held(w, "meeting", { attestation: cited });
    await wrote(w, mergeEvents, { keep: kept.id, absorb: hidden.id, reason: JOINED });
    for (const id of [hidden.id, taken.id, "EVT-2026-zzzzzzzzzzzzzzzz"])
      refusedWith(await act(w, partEvents, { event: id, theirs: [], reason: MISTAKE }, bo), "events_not_joined");
    assert.deepEqual(value(await act(w, eventPutRight, { event: kept.id }, bo)).joined, []);
    w.clock.advance(1000);
    await wrote(w, partEvents, { event: hidden.id, theirs: [], reason: MISTAKE });
    assert.deepEqual(
      [told(kept.id), told(hidden.id)],
      [
        [["seen"], ["withheld"]],
        [["seen"], ["withheld"]],
      ],
    );

    // Of both he sees something, and a paper that he may not see gave the day, which moved for Ann alone.
    const [undated, half] = [await event(w, "meeting", null), await event(w, "meeting", null)];
    await wrote(w, attest, { event: half.id, attestation: cited });
    await wrote(w, mergeEvents, { keep: undated.id, absorb: half.id, reason: JOINED });
    w.clock.advance(1000);
    const parted = await wrote(w, partEvents, { event: half.id, theirs: [], reason: MISTAKE }, bo);
    assert.equal(parted.parted?.attestations.length, 1);
    assert.deepEqual(told(undated.id), [["seen"], ["withheld"]], "no day is said to have moved that he never read");
    const read = value(await act(w, readEvent, { event: half.id }));
    assert.deepEqual([read.attestations.length, read.when?.value], [2, "2026-12-03"], "the hidden paper went along");
  },

  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  "of events joined one upon another, any may be parted first": async (s) => {
    const w = await world(s);
    for (const order of ["first", "last", "beside"] as const) {
      const [a, c] = [await event(w, "vote"), await event(w, "vote", "2026-12-07")];
      const b = await held(w, "vote", { concerns: [a.id], within: a.id });
      await wrote(w, setStatus, { event: b.id, status: "canceled", attestation: testimony("It was called off.") });
      const answers = { from: b.id, to: c.id, kind: "answers", attestation: testimony("It says so.") };
      await wrote(w, relateEvents, answers);
      const ids = [a.id, b.id, c.id];
      const before = await standing(s, w, ids);
      await wrote(w, mergeEvents, { keep: a.id, absorb: b.id, reason: JOINED });
      const [keep, absorb] = order === "beside" ? [a.id, c.id] : [c.id, a.id];
      await wrote(w, mergeEvents, { keep, absorb, reason: JOINED });
      const since = value(await act(w, eventPutRight, { event: a.id })).joined.map((one) => one.since);
      assert.deepEqual(
        since,
        [1, 2].map(() => ({ attestations: [], relations: [] })),
        "a joining adds nothing since",
      );
      const parting = order === "last" ? [a.id, b.id] : [b.id, absorb];
      for (const id of parting) await wrote(w, partEvents, { event: id, theirs: [], reason: MISTAKE });
      assert.deepEqual(await standing(s, w, ids), before, order);
    }
  },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "what an event states of another is its own again, in its order, whatever either was joined into meanwhile": async (
    s,
  ) => {
    const w = await world(s);
    const join = (keep: string, absorb: string) => wrote(w, mergeEvents, { keep, absorb, reason: JOINED });
    const part = (id: string) => wrote(w, partEvents, { event: id, theirs: [], reason: MISTAKE });
    const [a, c, larger, day] = [await event(w, "vote"), await event(w, "vote"), await event(w), await event(w)];
    // One that the kept event is joined with lies within the other, and concerns it, and the second lies elsewhere.
    for (const more of [
      { concerns: [day.id], within: day.id },
      { concerns: [], within: larger.id },
    ])
      await join(a.id, (await held(w, "vote", more)).id);
    const b = await held(w, "vote", { concerns: [larger.id], within: larger.id });
    await wrote(w, aliasAct, { act: "ACT-9", event: b.id, reason: "Its old number." });
    const ids = [a, b, c, larger, day].map(({ id }) => id);
    const before = await standing(s, w, ids);
    assert.deepEqual([before.events[0]?.within, before.events[1]?.within], [day.id, larger.id]);

    await join(a.id, day.id);
    await join(c.id, a.id);
    for (const id of [a.id, day.id]) await part(id);
    assert.deepEqual(await standing(s, w, ids), before, "the one dropped stands first again");

    await join(a.id, b.id);
    await join(a.id, larger.id);
    await part(b.id);
    assert.equal(value(await act(w, readEvent, { event: b.id })).within, a.id, "it lies in what stands for that one");
    await part(larger.id);
    assert.deepEqual(await standing(s, w, ids), before, "and never the one it was joined to");

    await join(a.id, b.id);
    await join(c.id, a.id);
    await part(b.id);
    await join(c.id, b.id);
    for (const id of [a.id, b.id]) await part(id);
    assert.deepEqual(await standing(s, w, ids), before, "joined again, it is no part of the other");
  },
});
