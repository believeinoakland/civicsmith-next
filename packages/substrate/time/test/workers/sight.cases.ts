// Sight in the acts and the derived reads: an event the call may not see is unknown to every act, which writes
// nothing; an attestation it may not see is no part of the event to it; and the order of two events is read from
// the dates the call may see.
import assert from "node:assert/strict";
import type { Id, Instant, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  cascadesSetOff,
  deleteBundle,
  heldAndVisible,
  judge,
  readBundle,
  releaseRestriction,
} from "@civicsmith/kernel-record";
import { run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  aliasAct,
  attest,
  chooseGoverning,
  correctParticipant,
  eventDateHeld,
  eventDetails,
  eventForAct,
  eventMovesGone,
  eventMovesSeen,
  eventsOfDays,
  holdEvent,
  mergeEvents,
  readEvent,
  relateEvents,
  sequence,
  setStatus,
  setWhere,
  splitEvent,
  timeline,
  withdrawEventRelation,
} from "../../contract.ts";
import { RELATION } from "../../src/tables.ts";
import {
  act,
  datedFact,
  document,
  documentText,
  entity,
  event,
  expungeDocument,
  fireOnce,
  otherProject,
  PROJECT_A,
  pkg,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  writing,
  wrote,
} from "./support.ts";

const NOTHING_MORE = { where: null, concerns: [], within: null };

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
    // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
    const [hiddenOne] = vote.attestations.map(({ id }) => id);
    assert.deepEqual(eventDetails(w.time, w.ctx.ann, vote.id), {
      concerns: [],
      within: [{ what: session.id, by: [hiddenOne] }],
    });
    assert.deepEqual(eventDetails(w.time, w.ctx.bo, vote.id), { concerns: [], within: [] });
    const day = { from: "2026-11-01", to: "2026-11-01" };
    const votes = (ctx: CallContext, on = day) => {
      const found = value(eventsOfDays(w.time, ctx, ["vote"], on, 10));
      return found.events.map(({ id }) => id);
    };
    assert.deepEqual([votes(w.ctx.bo), votes(w.ctx.bo, { from: "2026-11-02", to: "2026-11-09" })], [[vote.id], []]);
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
    const later = await event(w, "vote", "2026-11-03");
    const bo = w.ctx.bo;
    const asBo = value(await act(w, readEvent, { event: held.id }, bo));
    assert.deepEqual(
      [asBo.when, asBo.attestations.map((one) => one.id)],
      [{ value: "2026-11-05", precision: "day", zone: "America/Los_Angeles" }, [own]],
      "Bo sees the testimony and its day, as though nothing else attested the event",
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
      { order: "after", by: "dates", precedes: null },
      "Bo's order rests on the testimony's day",
    );
  },

  // canon:dcw5xt — An id carries no count and is never issued again
  "an attestation and a relation are named by ids that tell nothing of those made before": async (s) => {
    const w = await world(s);
    const [meeting, other] = [await event(w, "meeting", "2026-11-02"), await event(w, "vote")];
    const related = await wrote(w, relateEvents, {
      from: other.id,
      to: meeting.id,
      kind: "within",
      attestation: testimony("It was taken there."),
    });
    for (const id of [meeting.attestations[0]?.id, related.attestation, related.id])
      assert.match(String(id), /^[A-Z]{3}-2026-[a-z0-9]{16}$/);
  },

  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a relation held under an id of the earlier form is read and withdrawn by it": async (s) => {
    const w = await world(s);
    const [vote, meeting] = [await event(w, "vote", "2026-11-02"), await event(w, "meeting", "2026-11-02")];
    const related = await wrote(w, relateEvents, {
      from: vote.id,
      to: meeting.id,
      kind: "within",
      attestation: testimony("It was taken there."),
    });
    writing(s, (tx) => {
      value(run(tx, sql`UPDATE ${RELATION} SET id = ${"rel-7"} WHERE id = ${related.id}`));
    });
    const within = async () => value(await act(w, readEvent, { event: vote.id })).within;
    assert.equal(await within(), meeting.id);
    const reason = "Held in error.";
    assert.deepEqual(await wrote(w, withdrawEventRelation, { relation: "rel-7", reason }), { relation: "rel-7" });
    assert.equal(await within(), null);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "an event says by which attestation its kind is read, as the call may see it": async (s) => {
    const w = await world(s);
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    const absorb = await event(w, "hearing");
    const keep = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One meeting." });
    const read = async (ctx = w.ctx.ann) => {
      const { kind, kindBy } = value(await act(w, readEvent, { event: keep.id }, ctx));
      return [kind, kindBy];
    };
    assert.deepEqual(await read(), ["vote", keep.attestations[0]?.id]);
    assert.deepEqual(await read(w.ctx.bo), ["hearing", absorb.attestations[0]?.id]);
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
    const third = await wrote(w, attest, { event: keep.id, attestation: testimony("I heard.") });
    const { split } = await wrote(w, splitEvent, {
      event: keep.id,
      attestations: [third.attestations.at(-1)?.id],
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
      // A session found to be the vote it holds lies never in itself, but where the vote was also said to lie.
      const inner = await within(keep.id, testimony("It was part of it."));
      const outer = await event(w);
      await wrote(w, mergeEvents, { keep: outer.id, absorb: keep.id, reason: "One and the same." });
      const last = await wrote(w, mergeEvents, { keep: session.id, absorb: outer.id, reason: "One and the same." });
      assert.equal(last.event.within, other.id);
      assert.equal(value(await act(w, readEvent, { event: inner.id })).within, session.id);
    },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a limited document that would have an event lie within itself takes nothing from whoever may not see it": async (
    s,
  ) => {
    const w = await world(s);
    const [day, absorb] = [await event(w), await event(w)];
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    const hidden = { datedFact: secret.id, passage: null };
    const inside = (from: string, to: string, attestation: unknown, ctx = w.ctx.ann) =>
      act(w, relateEvents, { from, to, kind: "within", attestation }, ctx);
    value(await inside(day.id, absorb.id, hidden));
    const keep = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: testimony("I was there."),
      where: null,
      concerns: [],
      within: day.id,
    });
    const larger = async (id: string) => {
      const read = async (ctx: CallContext) => value(await act(w, readEvent, { event: id }, ctx)).within;
      return [await read(w.ctx.ann), await read(w.ctx.bo)];
    };
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One vote." }, w.ctx.bo);
    assert.deepEqual(
      [await larger(keep.id), await larger(day.id)],
      [
        [null, day.id],
        [keep.id, null],
      ],
    );
    const other = await event(w);
    value(await inside(other.id, keep.id, hidden));
    refusedWith(await inside(keep.id, other.id, testimony("It was there.")), "arguments_malformed");
    value(await inside(keep.id, other.id, testimony("It was there."), w.ctx.bo));
    assert.deepEqual(
      [await larger(keep.id), await larger(other.id)],
      [
        [null, day.id],
        [keep.id, null],
      ],
    );
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "the when an event gives is told where no call asks, by a limited document too, and none once put off or canceled":
    async (s) => {
      const w = await world(s);
      const fact = await datedFact(w, document(w, true), "2026-12-01");
      const { id } = await wrote(w, holdEvent, {
        kind: "meeting",
        status: "scheduled",
        attestation: { datedFact: fact.id, passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      assert.equal(eventDateHeld(w.time, id)?.value, "2026-12-01");
      for (const status of ["postponed", "canceled"]) {
        await wrote(w, setStatus, { event: id, status, attestation: testimony("The notice says so.") });
        assert.equal(eventDateHeld(w.time, id), null, status);
      }
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an event dated by nothing but a document deleted from the record gives no date where no call asks": async (s) => {
    const w = await world(s);
    const bundle = document(w) as Id<string>;
    const attestation = { datedFact: (await datedFact(w, bundle, "2026-12-01")).id, passage: null };
    const meeting = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    const { id } = await wrote(w, holdEvent, { ...meeting, attestation });
    assert.equal(eventDateHeld(w.time, id)?.value, "2026-12-01");
    const base = value(readBundle(w.docs.hold, w.ctx.admin, bundle)).version;
    const producedBy = { component: pkg("slice-docs"), version: "1.0.0" };
    value(
      transact(w.docs.store, { producedBy, actor: w.ctx.admin.caller }, (tx) =>
        deleteBundle(w.docs.hold, tx, w.ctx.admin, { bundle, base, reason: "It was filed in error." }),
      ),
    );
    assert.equal(eventDateHeld(w.time, id), null);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "whoever a moved date or a corrected participant concerns is told of it later, as things stand then, and nobody else":
    async (s) => {
      const w = await world(s);
      const [papers, gone, purged] = [document(w, true), document(w, true), document(w)];
      const [said3, said5] = [testimony("I was there.", "2026-12-03"), testimony("So was I.", "2026-12-05")];
      const cited = async (from: string, day: string) => ({
        ...{ datedFact: (await datedFact(w, from, `2026-12-0${day}`)).id, passage: null },
      });
      const meeting = async (attestation: unknown) =>
        (await wrote(w, holdEvent, { kind: "meeting", status: "scheduled", attestation, ...NOTHING_MORE })).id;
      /** Attests the event, or finds the attestation named, and has it govern. */
      const govern = async (event: string, by: unknown) => {
        w.clock.advance(1000);
        const last =
          typeof by === "string" ? by : (await wrote(w, attest, { event, attestation: by })).attestations.at(-1)?.id;
        w.clock.advance(1000);
        await wrote(w, chooseGoverning, { event, attestation: last, reason: "It is the later notice." });
      };
      const changesOf = (source: string) =>
        value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100))
          .cascades.filter((one) => one.event.source === source)
          .map(({ event, at }) => ({ ...event, at }));
      /** Who is told of each cascade over the source, in the order set off: Ann, Bo, both or neither. */
      const told = (source: string) => {
        const changes = changesOf(source);
        const [ann, bo] = [w.ctx.ann, w.ctx.bo].map((ctx) => eventMovesSeen(w.time, ctx, changes));
        return changes.map((_, i) => `${ann?.[i] === "seen" ? "Ann " : ""}${bo?.[i] === "seen" ? "Bo" : ""}`.trim());
      };

      const openly = await meeting(said3);
      const first = value(await act(w, readEvent, { event: openly })).attestations[0]?.id;
      await govern(openly, said5);
      await govern(openly, first);
      assert.deepEqual(told(openly), ["Ann Bo", "Ann Bo"], "it moved and came back by open words");

      const hidden = await meeting(said3);
      await govern(hidden, await cited(papers, "5"));
      await govern(hidden, testimony("The clerk told me.", "2026-12-03"));
      assert.deepEqual(told(hidden), ["Ann", "Ann"], "Bo read the third throughout");

      const between = await meeting(said5);
      await govern(between, await cited(papers, "3"));
      await govern(between, said3);
      // Whether somebody who sees the papers now saw them then isn't known, so what moved by open words alone is told.
      assert.deepEqual(told(between), ["Ann", "Ann Bo"], "Bo read the fifth and then the third, both by open words");

      const lost = await meeting(await cited(gone, "3"));
      w.clock.advance(1000);
      await wrote(w, attest, { event: lost, attestation: said5 });
      const forgotten = await meeting(said3);
      await govern(forgotten, await cited(purged, "5"));
      assert.deepEqual([told(lost), told(forgotten)], [[""], ["Ann Bo"]], "to Bo the first was unknown");

      const part = await wrote(w, addParticipant, {
        ...{ event: hidden, entity: await entity(w, "person", "Sam Ortiz"), role: "present", vote: null },
        attestation: value(await act(w, readEvent, { event: hidden })).attestations[1]?.id,
      });
      const someone = await entity(w, "person", "Sam Ortega");
      w.clock.advance(1000);
      await wrote(w, correctParticipant, { participant: part.id, entity: someone, reason: "Another Sam." });
      assert.deepEqual([told(part.id), told(hidden)], [["Ann"], ["Ann", "Ann", "Ann"]]);

      w.clock.advance(1000);
      await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
      await w.purgeBundle(purged);
      await fireOnce(w);
      assert.deepEqual(told(lost), ["", "Ann"], "an expunged document is told of to whoever could see it");
      assert.deepEqual(told(forgotten), ["", ""], "and a purged one to nobody");
      const by = (source: string) => eventMovesGone(w.time, changesOf(source));
      assert.deepEqual(
        [by(openly), by(lost), by(forgotten)],
        [
          [[], []],
          [[], [gone]],
          [[], [purged]],
        ],
      );

      const acts = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: w.ctx.admin.caller };
      const release = { bundle: papers as Id<string>, reason: "It may be read now." };
      value(transact(w.docs.store, acts, (tx) => releaseRestriction(w.docs.hold, tx, w.ctx.admin, release)));
      assert.deepEqual([told(part.id), told(hidden)], [["Ann Bo"], ["Ann Bo", "Ann Bo", "Ann Bo"]]);
      assert.deepEqual(told(between), ["Ann Bo", "Ann Bo"], "what Bo was told of is told him still");

      const never = { source: openly, at: "2026-01-01T00:00:00.000Z" as Instant };
      assert.deepEqual(eventMovesSeen(w.time, w.ctx.ann, [never]), ["withheld"]);
    },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "a new day of an event put off many times, by documents most of which are limited each otherwise, is told of": async (
    s,
  ) => {
    const w = await world(s);
    const stated = async (isLimited: boolean, day: string) => {
      const limited = isLimited && [PROJECT_A, otherProject(Number(day.slice(-2)))];
      return { datedFact: (await datedFact(w, document(w, limited), day)).id, passage: null };
    };
    const { id } = await wrote(w, holdEvent, {
      ...{ kind: "meeting", status: "scheduled", attestation: await stated(false, "2026-12-01"), ...NOTHING_MORE },
    });
    const put = async (status: string, isLimited: boolean, day: string) =>
      (await wrote(w, setStatus, { event: id, status, attestation: await stated(isLimited, day) })).attestations.at(-1)
        ?.id;
    for (let day = 2; day < 26; day += 1)
      await put("postponed", day % 6 !== 0, `2026-12-${String(day).padStart(2, "0")}`);
    const attestation = await put("rescheduled", false, "2026-12-28");
    w.clock.advance(1000);
    await wrote(w, chooseGoverning, { event: id, attestation, reason: "It is the new day." });
    const fed = value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100)).cascades;
    const last = fed.at(-1);
    assert.ok(last !== undefined);
    const change = { source: last.event.source, at: last.at };
    assert.deepEqual(
      [w.ctx.ann, w.ctx.bo].map((ctx) => eventMovesSeen(w.time, ctx, [change])),
      [["seen"], ["seen"]],
    );
  },
});
