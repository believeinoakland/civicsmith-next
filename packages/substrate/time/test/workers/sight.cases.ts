// Sight in the acts and the derived reads: an event the call may not see is unknown to every act, which writes
// nothing; an attestation it may not see is no part of the event to it; and the order of two events and an instance's
// stages are read from the dates the call may see.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, judge } from "@civicsmith/kernel-record";
import { run, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  aliasAct,
  attest,
  chooseGoverning,
  correctParticipant,
  declareProgression,
  eventForAct,
  expectedMeetings,
  holdEvent,
  holdRecurrence,
  instancesFor,
  mergeEvents,
  placeInStage,
  readEvent,
  readInstance,
  relateEvents,
  sequence,
  setStatus,
  setWhere,
  splitEvent,
  TIME_PACKAGE,
  timeline,
  withdrawEventRelation,
  withdrawRecurrence,
} from "../../contract.ts";
import { PLACEMENT, RECURRENCE, RELATION } from "../../src/tables.ts";
import {
  act,
  datedFact,
  document,
  documentText,
  entity,
  event,
  onPage,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  writing,
  wrote,
} from "./support.ts";

/** An event Ann holds from two dated facts of a document restricted to her project, which Bo may not see. */
async function hiddenEvent(w: World) {
  const hidden = document(w, true);
  const first = await datedFact(w, hidden, "2026-11-01", "meeting", "B", 1);
  const second = await datedFact(w, hidden, "2026-11-03", "meeting", "B", 2);
  const held = await wrote(w, holdEvent, {
    kind: "meeting",
    status: "scheduled",
    attestation: { datedFact: first.id, passage: null },
    where: null,
    concerns: [],
    within: null,
  });
  return wrote(w, attest, { event: held.id, attestation: { datedFact: second.id, passage: null } });
}

/** Meetings, each followed by its minutes within ten days. */
const MEETINGS = {
  key: "meetings",
  name: "Meetings",
  follows: ["body"],
  stages: [
    { key: "meeting", name: "meeting", after: [], holds: "one", timing: null, required: "always" },
    {
      key: "minutes",
      name: "minutes",
      after: ["meeting"],
      holds: "any",
      timing: { due: "after", amount: 10, unit: "days" },
      required: "always",
    },
  ],
  basis: null,
  revises: null,
} as const;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "the larger event an event was held within is shown only to a call that may see the attestation stating it": async (
    s,
  ) => {
    const w = await world(s);
    const session = await event(w, "meeting", "2026-11-01");
    const first = await datedFact(w, document(w, true), "2026-11-01", "meeting", "B", 1);
    const vote = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: { datedFact: first.id, passage: null },
      where: null,
      concerns: [],
      within: session.id,
    });
    await wrote(w, attest, { event: vote.id, attestation: testimony("I was there.", "2026-11-01") });
    const larger = async (ctx: CallContext) => value(await act(w, readEvent, { event: vote.id }, ctx)).within;
    assert.deepEqual([await larger(w.ctx.ann), await larger(w.ctx.bo)], [session.id, null]);
    const around = async (ctx: CallContext) =>
      value(await act(w, timeline, { over: [session.id], from: null, to: null, limit: 10 }, ctx)).whatTheyDid.map(
        (one) => one.id as string,
      );
    assert.deepEqual([...(await around(w.ctx.ann))].sort(), [session.id, vote.id].sort());
    assert.deepEqual(await around(w.ctx.bo), [session.id]);
    // A relation Bo may see states it to him too.
    const link = { from: vote.id, to: session.id, kind: "within", attestation: testimony("The clerk said so.") };
    await wrote(w, relateEvents, link);
    assert.equal(await larger(w.ctx.bo), session.id);
    // Found to be one event, it lies in none: never in itself.
    const merged = await wrote(w, mergeEvents, { keep: vote.id, absorb: session.id, reason: "One and the same." });
    assert.equal(merged.event.within, null);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "every act on an event the call may not see is refused as unknown, and writes nothing": async (s) => {
    const w = await world(s);
    const held = await hiddenEvent(w);
    const other = await event(w, "vote", "2026-11-02");
    const person = await entity(w, "person", "Sam Ortiz");
    const before = value(await act(w, readEvent, { event: held.id }));
    const second = before.attestations[1]?.id;
    const bo = w.ctx.bo;
    refusedWith(
      await act(w, chooseGoverning, { event: held.id, attestation: second, reason: "The later notice." }, bo),
      "event_unknown",
    );
    refusedWith(await act(w, attest, { event: held.id, attestation: testimony("I heard.") }, bo), "event_unknown");
    refusedWith(
      await act(w, setWhere, { event: held.id, where: { stated: "City Hall" }, attestation: testimony("x") }, bo),
      "event_unknown",
    );
    refusedWith(
      await act(w, setStatus, { event: held.id, status: "canceled", attestation: testimony("x") }, bo),
      "event_unknown",
    );
    refusedWith(
      await act(
        w,
        addParticipant,
        { event: held.id, entity: person, role: "present", attestation: second, vote: null },
        bo,
      ),
      "event_unknown",
    );
    refusedWith(
      await act(w, mergeEvents, { keep: other.id, absorb: held.id, reason: "One meeting." }, bo),
      "event_unknown",
    );
    refusedWith(
      await act(w, splitEvent, { event: held.id, attestations: [second], reason: "Two meetings." }, bo),
      "event_unknown",
    );
    refusedWith(
      await act(w, relateEvents, { from: other.id, to: held.id, kind: "answers", attestation: testimony("x") }, bo),
      "event_unknown",
    );
    refusedWith(await act(w, aliasAct, { act: "ACT-1", event: held.id, reason: "It is so." }, bo), "event_unknown");
    await wrote(w, aliasAct, { act: "ACT-2", event: held.id, reason: "It is so." });
    assert.deepEqual(value(await act(w, eventForAct, { act: "ACT-2" }, bo)), { event: null }, "nor through an alias");
    assert.deepEqual(value(await act(w, eventForAct, { act: "ACT-2" })), { event: held.id });
    refusedWith(
      await act(
        w,
        holdEvent,
        {
          kind: "vote",
          status: "scheduled",
          attestation: testimony("x"),
          where: null,
          concerns: [held.id],
          within: null,
        },
        bo,
      ),
      "event_unknown",
    );
    const part = await wrote(w, addParticipant, {
      event: held.id,
      entity: person,
      role: "present",
      attestation: second,
      vote: null,
    });
    const someone = await entity(w, "person", "Sam Ortega");
    refusedWith(
      await act(w, correctParticipant, { participant: part.id, entity: someone, reason: "Another Sam." }, bo),
      "part_unknown",
    );
    const after = value(await act(w, readEvent, { event: held.id }));
    assert.deepEqual(after, { ...before, participants: [part], aliases: ["ACT-2"] }, "nothing Bo tried was written");
    assert.deepEqual(after.when, { value: "2026-11-01", precision: "day", zone: "America/Los_Angeles" });
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:aj9ta0 — Every edge's target resolves
  "an event or participant seen only through a document the call may not see is not held to it, nor citable": async (
    s,
  ) => {
    const w = await world(s);
    const held = await hiddenEvent(w);
    const person = await entity(w, "person", "Sam Ortiz");
    const part = await wrote(w, addParticipant, {
      event: held.id,
      entity: person,
      role: "present",
      attestation: held.attestations[0]?.id,
      vote: null,
    });
    const citing = (ctx: CallContext, target: string) =>
      value(
        judge(w.findings.hold, ctx, {
          target: { create: "finding" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [
            {
              held: "inline",
              path: "bundle.md",
              text: documentText("finding", [{ kind: "cites", target, status: "confirmed", note: "rests on it" }]),
              sha256: null,
            },
          ],
          resolves: [],
        }),
      ).map((found) => found.code);
    for (const id of [held.id, part.id] as Id<string>[]) {
      assert.equal(value(heldAndVisible(w.findings.hold, w.ctx.ann, id)).held, "row");
      refusedWith(heldAndVisible(w.findings.hold, w.ctx.bo, id), "id_unknown");
      assert.deepEqual(citing(w.ctx.ann, id), []);
      assert.deepEqual(citing(w.ctx.bo, id), ["edge_target_unresolved"]);
    }
    const open = await event(w, "vote", "2026-11-02");
    assert.equal(value(heldAndVisible(w.findings.hold, w.ctx.bo, open.id)).held, "row", "a public document's event");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "splitting off every attestation of an event the call sees is refused as empty, whatever it may not see stays":
    async (s) => {
      const w = await world(s);
      const held = await hiddenEvent(w);
      const told = await wrote(w, attest, { event: held.id, attestation: testimony("I was there.", "2026-11-05") });
      const own = told.attestations[2]?.id;
      await wrote(w, chooseGoverning, { event: held.id, attestation: own, reason: "Ann was in the room." });
      const before = value(await act(w, readEvent, { event: held.id }));
      refusedWith(
        await act(w, splitEvent, { event: held.id, attestations: [own], reason: "Two meetings." }, w.ctx.bo),
        "split_empty",
        "Bo would keep an event he sees through nothing, and is not told that anything stays",
      );
      assert.deepEqual(value(await act(w, readEvent, { event: held.id })), before, "nothing is written");
      const split = await wrote(w, splitEvent, { event: held.id, attestations: [own], reason: "Two meetings." });
      assert.equal(split.split.when?.value, "2026-11-05", "Ann, who sees what stays, may split it off");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an attestation the call may not see is no part of the event to it, and its date orders nothing": async (s) => {
    const w = await world(s);
    const held = await hiddenEvent(w);
    const hiddenAttestation = held.attestations[1]?.id;
    const seenToo = await wrote(w, attest, { event: held.id, attestation: testimony("I was there.", "2026-11-05") });
    const own = seenToo.attestations[2]?.id;
    const later = await event(w, "vote", "2026-11-20");
    const bo = w.ctx.bo;
    const asBo = value(await act(w, readEvent, { event: held.id }, bo));
    assert.deepEqual(
      [asBo.when, asBo.attestations.map((one) => one.id)],
      [null, [own]],
      "Bo sees the testimony, and no when: the governing attestation is hidden from him",
    );
    refusedWith(
      await act(w, chooseGoverning, { event: held.id, attestation: hiddenAttestation, reason: "x" }, bo),
      "part_unknown",
    );
    refusedWith(
      await act(w, splitEvent, { event: held.id, attestations: [hiddenAttestation], reason: "x" }, bo),
      "part_unknown",
    );
    refusedWith(
      await act(w, setWhere, { event: held.id, where: { stated: "Hall" }, attestation: hiddenAttestation }, bo),
      "part_unknown",
    );
    assert.deepEqual(value(await act(w, sequence, { a: held.id, b: later.id })), {
      order: "before",
      by: "dates",
      precedes: null,
    });
    assert.deepEqual(
      value(await act(w, sequence, { a: held.id, b: later.id }, bo)),
      { order: "undetermined", by: null, precedes: null },
      "a hidden date orders nothing for Bo",
    );
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
  "an instance's stages are read from the items and dates the call may see": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, declareProgression, MEETINGS);
    const held = await hiddenEvent(w);
    refusedWith(
      await act(
        w,
        placeInStage,
        { progression: "meetings", entity: council, stage: "meeting", item: held.id, reason: "It is so." },
        w.ctx.bo,
      ),
      "event_unknown",
    );
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: held.id,
      reason: "It is so.",
    });
    const asAnn = value(await act(w, readInstance, { progression: "meetings", entity: council }));
    assert.deepEqual(
      asAnn.stages.map((one) => [one.stage, one.state, one.placed]),
      [
        ["meeting", "present", [held.id]],
        ["minutes", "overdue", []],
      ],
    );
    assert.equal(asAnn.grade?.letter, "B");
    const asBo = value(await act(w, readInstance, { progression: "meetings", entity: council }, w.ctx.bo));
    assert.deepEqual(
      [asBo.stages.map((one) => [one.stage, one.state, one.placed, one.due]), asBo.grade],
      [
        [
          ["meeting", "not_yet_due", [], null],
          ["minutes", "not_yet_due", [], null],
        ],
        null,
      ],
      "an item Bo may not see is not placed to him, and no date or grade of it reaches him",
    );
  },
  // canon:dcw5xt — An id carries no count and is never issued again
  "an attestation, a relation, a recurrence and a placement are named by ids that tell nothing of those made before":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "City Council");
      await wrote(w, declareProgression, MEETINGS);
      const [meeting, other] = [await event(w, "meeting", "2026-11-02"), await event(w, "vote")];
      const related = await wrote(w, relateEvents, {
        from: other.id,
        to: meeting.id,
        kind: "within",
        attestation: testimony("It was taken there."),
      });
      const recurring = await wrote(w, holdRecurrence, {
        body: council,
        rule: "FREQ=WEEKLY;BYDAY=TH",
        start: "2026-01-08",
        zone: "America/Los_Angeles",
        from: { observed: onPage(document(w), 1) },
      });
      for (const id of [meeting.attestations[0]?.id, related.attestation, related.id, recurring.id])
        assert.match(String(id), /^[A-Z]{3}-2026-[a-z0-9]{16}$/);
      await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: meeting.id,
        reason: "It is so.",
      });
      const hops = value(
        neighbours(w.reader, w.ctx.ann, TIME_PACKAGE.name, {
          node: council as Id<string>,
          kinds: null,
          at: null,
          after: null,
          limit: 10,
        }),
      );
      assert.deepEqual(
        hops.items.map((one) => one.id),
        [`${meeting.id}>${council}:meetings:meeting`],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an instance in which only what the call may not see is placed is as one nothing was placed in": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const secret = await hiddenEvent(w);
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: secret.id,
      reason: "It is so.",
    });
    const page = async (ctx?: CallContext) =>
      value(await act(w, instancesFor, { over: [council], after: null, limit: 10 }, ctx));
    assert.equal((await page()).items.length, 1);
    assert.deepEqual(await page(w.ctx.bo), { items: [], next: null });
  },

  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a relation and a recurrence held under ids of the earlier form are read and withdrawn by them": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    const [vote, meeting] = [await event(w, "vote", "2026-11-02"), await event(w, "meeting", "2026-11-02")];
    const related = await wrote(w, relateEvents, {
      from: vote.id,
      to: meeting.id,
      kind: "within",
      attestation: testimony("It was taken there."),
    });
    const recurring = await wrote(w, holdRecurrence, {
      body: council,
      rule: "FREQ=WEEKLY;BYDAY=TH",
      start: "2026-01-08",
      zone: "America/Los_Angeles",
      from: { observed: onPage(document(w), 1) },
    });
    writing(s, (tx) => {
      value(run(tx, sql`UPDATE ${RELATION} SET id = ${"rel-7"} WHERE id = ${related.id}`));
      value(run(tx, sql`UPDATE ${RECURRENCE} SET id = ${"rec-7"} WHERE id = ${recurring.id}`));
    });
    const within = async () => value(await act(w, readEvent, { event: vote.id })).within;
    const asked = { body: council, from: "2026-11-01", to: "2026-11-30", sight: "own" };
    const recurrences = async () => value(await act(w, expectedMeetings, asked)).recurrences;
    assert.deepEqual([await within(), await recurrences()], [meeting.id, ["rec-7"]]);
    const reason = "Held in error.";
    assert.deepEqual(await wrote(w, withdrawEventRelation, { relation: "rel-7", reason }), { relation: "rel-7" });
    assert.deepEqual(await wrote(w, withdrawRecurrence, { recurrence: "rec-7", reason }), { recurrence: "rec-7" });
    assert.deepEqual([await within(), await recurrences()], [null, []]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an instance is answered once, a page at a time, where one entity's id goes on from another's": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const meeting = await event(w, "meeting", "2026-11-02");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    const longer = `${council}0`;
    writing(s, (tx) =>
      value(
        run(
          tx,
          sql`INSERT INTO ${PLACEMENT} (progression, entity, stage, item, author, made_at) SELECT progression, ${longer}, stage, item, author, made_at FROM ${PLACEMENT}`,
        ),
      ),
    );
    const page = async (after: string | null, limit: number) =>
      value(await act(w, instancesFor, { over: [council, longer], after, limit }));
    const whole = (await page(null, 10)).items.map((one) => one.entity);
    assert.deepEqual(whole, [council, longer]);
    const first = await page(null, 1);
    const second = await page(first.next, 1);
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.entity),
      whole,
    );
    assert.equal(second.next, null);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a document the call may not see is not placed to it, and its id does not reach it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const held = await event(w, "meeting", "2026-11-02");
    const minutes = document(w, true);
    const instance = { progression: "meetings", entity: council };
    await wrote(w, placeInStage, { ...instance, stage: "meeting", item: held.id, reason: "It is so." });
    await wrote(w, placeInStage, { ...instance, stage: "minutes", item: minutes, reason: "It is so." });
    const minutesTo = async (ctx?: CallContext) => {
      const stage = value(await act(w, readInstance, instance, ctx)).stages.find((one) => one.stage === "minutes");
      return [stage?.state, stage?.placed];
    };
    assert.deepEqual(await minutesTo(), ["present", [minutes]]);
    assert.deepEqual(await minutesTo(w.ctx.bo), ["overdue", []], "Bo reads what he would were it never placed");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a status and a where read as the latest the call may see states them, through a merge and a split": async (s) => {
    const w = await world(s);
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    const hidden = { datedFact: secret.id, passage: null };
    const [keep, absorb] = [await event(w), await event(w)];
    const read = async (id: string, ctx = w.ctx.ann) => {
      const { status, where } = value(await act(w, readEvent, { event: id }, ctx));
      return [status, where];
    };
    const pier = { stated: "Pier shed" };
    await wrote(w, setWhere, { event: keep.id, where: pier, attestation: testimony("The notice says so.") });
    await wrote(w, setStatus, { event: keep.id, status: "canceled", attestation: hidden });
    await wrote(w, setWhere, { event: keep.id, where: null, attestation: hidden });
    await wrote(w, setStatus, { event: absorb.id, status: "postponed", attestation: testimony("Posted.") });
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One meeting." });
    assert.deepEqual(await read(keep.id), ["canceled", null], "the kept event's own stand");
    assert.deepEqual(await read(keep.id, w.ctx.bo), ["scheduled", pier]);
    const { split } = await wrote(w, splitEvent, {
      event: keep.id,
      attestations: [absorb.attestations[0]?.id],
      reason: "Two meetings.",
    });
    assert.deepEqual(
      [await read(split.id), await read(split.id, w.ctx.bo)],
      [
        ["canceled", null],
        ["scheduled", pier],
      ],
    );
  },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an event merged into one held within none brings the larger event it was within, with the attestation stating it":
    async (s) => {
      const w = await world(s);
      const [session, other] = [await event(w), await event(w)];
      const secret = await datedFact(w, document(w, true), "2026-12-01");
      const within = (larger: string, attestation: unknown) =>
        wrote(w, holdEvent, {
          kind: "vote",
          status: "scheduled",
          attestation,
          where: null,
          concerns: [],
          within: larger,
        });
      const hidden = await within(session.id, { datedFact: secret.id, passage: null });
      const keep = await event(w, "vote");
      const merged = await wrote(w, mergeEvents, { keep: keep.id, absorb: hidden.id, reason: "One vote, two notes." });
      assert.equal(merged.event.within, session.id);
      assert.equal(value(await act(w, readEvent, { event: keep.id }, w.ctx.bo)).within, null);
      const elsewhere = await within(other.id, testimony("I was there."));
      const again = await wrote(w, mergeEvents, { keep: keep.id, absorb: elsewhere.id, reason: "The same vote." });
      assert.equal(again.event.within, session.id, "the kept event's own stands");
      // A session found to be the vote it holds lies in none.
      const inner = await within(keep.id, testimony("It was part of it."));
      const outer = await event(w);
      await wrote(w, mergeEvents, { keep: outer.id, absorb: keep.id, reason: "One and the same." });
      const last = await wrote(w, mergeEvents, { keep: session.id, absorb: outer.id, reason: "One and the same." });
      assert.equal(last.event.within, null);
      assert.equal(value(await act(w, readEvent, { event: inner.id })).within, session.id);
    },
});
