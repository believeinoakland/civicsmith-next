// An entity's events, in every list of them and in the exploration, are those linked to it by an attestation the call
// may see: a participant, concern or `within` relation stated only by a document the call may not see, or only by a
// purged one, links nothing, though the event itself is seen through another attestation.
import assert from "node:assert/strict";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  attest,
  chooseGoverning,
  type Event,
  eventKinds,
  eventsFor,
  expectedMeetings,
  holdEvent,
  holdRecurrence,
  readEvent,
  relateEvents,
  statementsOf,
  timeline,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** An event of the kind given said to concern the target only by a document Bo may not see, attested and governed by
 *  a public document's fact of the date given, so Bo sees the event and its when, but not what it concerns. */
async function hiddenlyConcerning(w: World, kind: string, target: string, date: string): Promise<Event> {
  const secret = await datedFact(w, document(w, true), date);
  const held = await wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: secret.id, passage: null },
    where: null,
    concerns: [target],
    within: null,
  });
  const open = await datedFact(w, document(w), date);
  const attested = await wrote(w, attest, { event: held.id, attestation: { datedFact: open.id, passage: null } });
  const public_ = attested.attestations.find((a) => "datedFact" in a.by && a.by.datedFact === open.id)?.id;
  const chosen = await wrote(w, chooseGoverning, { event: held.id, attestation: public_, reason: "The public copy." });
  return chosen.event;
}

/** A public event of the kind given in which the entity takes part in the role given only through an attestation of a
 *  document Bo may not see. */
async function hiddenlyNaming(w: World, kind: string, who: string, role: string, date: string): Promise<Event> {
  const held = await event(w, kind, date);
  const secret = await datedFact(w, document(w, true), date);
  const named = await wrote(w, attest, { event: held.id, attestation: { datedFact: secret.id, passage: null } });
  await wrote(w, addParticipant, {
    event: held.id,
    entity: who,
    role,
    attestation: named.attestations.find((a) => "datedFact" in a.by)?.id,
    vote: null,
  });
  return held;
}

/** Whether the call's exploration reaches `to` from `from` in one hop of the kind given. */
function reaches(w: World, from: string, to: string, kind: RelationshipKindName, ctx = w.ctx.ann): boolean | null {
  return value(
    walk(w.traverse, ctx, {
      from: from as Id<string>,
      to: to as Id<string>,
      kinds: [kind],
      at: "2026-12-21T00:00:00Z" as Instant,
      depth: 1,
    }),
  ).reached;
}

const ids = (items: readonly { readonly id: string }[]) => items.map((one) => one.id);

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:vehp3e — Each participant cites the attestation that states it
  "an entity's events are listed only through an attestation the call may see stating the link": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const concerning = await hiddenlyConcerning(w, "signing", firm, "2026-12-01");
    const naming = await hiddenlyNaming(w, "meeting", firm, "present", "2026-12-02");
    const open = await event(w, "vote", "2026-12-03", [firm]);
    const page = async (ctx: typeof w.ctx.bo) =>
      ids(
        value(await act(w, eventsFor, { entity: firm, kinds: null, from: null, to: null, after: null, limit: 10 }, ctx))
          .items,
      );
    assert.deepEqual(await page(w.ctx.ann), [concerning.id, naming.id, open.id]);
    assert.deepEqual(await page(w.ctx.bo), [open.id], "Bo sees both events, but neither link to the firm");
    const first = value(
      await act(w, eventsFor, { entity: firm, kinds: null, from: null, to: null, after: null, limit: 1 }, w.ctx.bo),
    );
    assert.deepEqual([ids(first.items), first.next], [[open.id], null], "nothing unseen is paged toward");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a timeline over an entity or an event reads only the links the call may see": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const concerning = await hiddenlyConcerning(w, "signing", firm, "2026-12-01");
    const naming = await hiddenlyNaming(w, "meeting", firm, "present", "2026-12-02");
    const open = await event(w, "vote", "2026-12-03", [firm]);
    const lane = async (over: string, ctx: typeof w.ctx.bo) =>
      ids(value(await act(w, timeline, { over: [over], from: null, to: null, limit: 10 }, ctx)).whatTheyDid);
    assert.deepEqual(await lane(firm, w.ctx.ann), [concerning.id, naming.id, open.id]);
    assert.deepEqual(await lane(firm, w.ctx.bo), [open.id]);
    const about = await hiddenlyConcerning(w, "statement", open.id, "2026-12-04");
    assert.deepEqual(await lane(open.id, w.ctx.ann), [open.id, about.id], "the events said to concern an event");
    assert.deepEqual(await lane(open.id, w.ctx.bo), [open.id], "a concern stated only by a hidden document");
  },

  // canon:aat24v — How far events reach: six rungs
  // canon:vehp3e — Each participant cites the attestation that states it
  "an entity's statements are those naming it in a stating role through an attestation the call may see": async (s) => {
    const w = await world(s);
    const clerk = await entity(w, "person", "Dee Clerk");
    const hidden = await hiddenlyNaming(w, "statement", clerk, "speaker", "2026-12-01");
    const said = await event(w, "statement", "2026-12-02");
    await wrote(w, addParticipant, {
      event: said.id,
      entity: clerk,
      role: "speaker",
      attestation: said.attestations[0]?.id,
      vote: null,
    });
    const statements = async (ctx: typeof w.ctx.bo) =>
      ids(value(await act(w, statementsOf, { entity: clerk, from: null, to: null, limit: 10 }, ctx)).items);
    assert.deepEqual(await statements(w.ctx.ann), [hidden.id, said.id]);
    assert.deepEqual(await statements(w.ctx.bo), [said.id]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a body's meetings are matched against its recurrence only through links the call may see": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, holdRecurrence, {
      body: council,
      rule: "FREQ=MONTHLY;BYDAY=2TU",
      start: "2026-01-13T19:00",
      zone: "America/Los_Angeles",
      from: { profile: "test-harbor/recurrences/body=Harbor%20Council,dtstart=2026-01-13T19%3A00" },
    });
    const met = await hiddenlyConcerning(w, "meeting", council, "2026-11-10");
    const extra = await hiddenlyNaming(w, "meeting", council, "present", "2026-11-20");
    const read = async (ctx: typeof w.ctx.bo) =>
      value(await act(w, expectedMeetings, { body: council, from: "2026-11-01", to: "2026-11-30", sight: "own" }, ctx));
    const ann = await read(w.ctx.ann);
    assert.deepEqual([ann.expected.map((x) => x.meeting), ann.unexpected], [[met.id], [extra.id]]);
    const bo = await read(w.ctx.bo);
    assert.deepEqual([bo.expected.map((x) => x.meeting), bo.unexpected], [[null], []]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:tnxf4b — The removal of cited material is never silent
  "an event whose only attestation stating its link was purged is no longer listed to anyone": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const doc = document(w);
    const fact = await datedFact(w, doc, "2026-11-01");
    const held = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [council],
      within: null,
    });
    await wrote(w, attest, { event: held.id, attestation: testimony("I was in the room.", "2026-11-03") });
    const listed = async () =>
      ids(
        value(await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 10 }))
          .items,
      );
    assert.deepEqual(await listed(), [held.id]);
    await w.purgeBundle(doc);
    assert.deepEqual(await listed(), [], "the event stands on its testimony, but nothing left states the link");
    await fireOnce(w);
    assert.deepEqual(await listed(), [], "nor once its when is rebuilt");
    assert.equal(reaches(w, held.id, council, eventKinds(w.time).concerns), false, "nor walked to");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:vehp3e — Each participant cites the attestation that states it
  "a participation whose only stating document was purged is neither read nor walked": async (s) => {
    const w = await world(s);
    const member = await entity(w, "person", "Cy Member");
    const doc = document(w);
    const fact = await datedFact(w, doc, "2026-11-01");
    const held = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, addParticipant, {
      event: held.id,
      entity: member,
      role: "voted",
      attestation: held.attestations[0]?.id,
      vote: "aye",
    });
    await wrote(w, attest, { event: held.id, attestation: testimony("I was in the room.", "2026-11-03") });
    const voted = eventKinds(w.time).roles.voted;
    assert.equal(reaches(w, member, held.id, voted), true);
    await w.purgeBundle(doc);
    await fireOnce(w);
    const listed = value(
      await act(w, eventsFor, { entity: member, kinds: null, from: null, to: null, after: null, limit: 10 }),
    );
    assert.deepEqual(ids(listed.items), []);
    assert.deepEqual(value(await act(w, readEvent, { event: held.id })).participants, []);
    assert.equal(reaches(w, member, held.id, voted), false, "the exploration withholds it as the read does");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an event is within a larger one only through an attestation the call may see stating it": async (s) => {
    const w = await world(s);
    const big = await event(w, "meeting", "2026-12-01");
    const small = await event(w, "vote", "2026-12-01");
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    await wrote(w, relateEvents, {
      from: small.id,
      to: big.id,
      kind: "within",
      attestation: { datedFact: secret.id, passage: null },
    });
    const lane = async (ctx: typeof w.ctx.bo) =>
      ids(value(await act(w, timeline, { over: [big.id], from: null, to: null, limit: 10 }, ctx)).whatTheyDid);
    const inside = async (ctx: typeof w.ctx.bo) => value(await act(w, readEvent, { event: small.id }, ctx)).within;
    assert.deepEqual((await lane(w.ctx.ann)).sort(), [big.id, small.id].sort());
    assert.equal(await inside(w.ctx.ann), big.id);
    assert.deepEqual(await lane(w.ctx.bo), [big.id], "Bo sees both events, but not that one is within the other");
    assert.equal(await inside(w.ctx.bo), null);
  },
});
