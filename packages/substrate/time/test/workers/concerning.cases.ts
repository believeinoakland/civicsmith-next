// The synchronous read of the events concerning an entity, which the packages above take through the handle: the
// events it takes part in or that concern it, of the kinds asked, in the order of their whens, bounded with the cut
// stated, under the call's sight.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addParticipant, attest, type EventKind, eventsConcerning, holdEvent, mergeEvents } from "../../contract.ts";
import { datedFact, document, entity, event, refusedWith, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  "an entity's events are those it takes part in or that concern it, in the order of their whens, undated last": async (
    s,
  ) => {
    const w = await world(s);
    const cal = await entity(w, "person", "Cal Reyes");
    const spoke: string[] = [];
    for (const date of ["2026-03-03", "2026-01-01", "2026-02-02"]) {
      const held = await event(w, "statement", date);
      await wrote(w, addParticipant, {
        event: held.id,
        entity: cal,
        role: "speaker",
        attestation: held.attestations[0]?.id,
        vote: null,
      });
      spoke.push(held.id);
    }
    const concerning = await event(w, "meeting", "2026-01-15", [cal]);
    const undated = await event(w, "vote", null, [cal]);
    await event(w, "meeting", "2026-01-16");
    const all = value(eventsConcerning(w.time, w.ctx.ann, cal, null, 500));
    assert.deepEqual(
      all.events.map((e) => e.id),
      [spoke[1], concerning.id, spoke[2], spoke[0], undated.id],
    );
    assert.equal(all.truncated, false);
    const two = value(eventsConcerning(w.time, w.ctx.ann, cal, null, 2));
    assert.deepEqual(
      two.events.map((e) => e.id),
      [spoke[1], concerning.id],
    );
    assert.equal(two.truncated, true, "the cut is stated where more are held than the limit lets through");
    const exact = value(eventsConcerning(w.time, w.ctx.ann, cal, null, 5));
    assert.equal(exact.truncated, false, "a limit equal to what is held cuts nothing");
  },

  "only the kinds asked are answered, and an empty list of kinds answers none": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const meeting = await event(w, "meeting", "2026-12-01", [council]);
    const vote = await event(w, "vote", "2026-12-02", [council]);
    await event(w, "signing", "2026-12-03", [council]);
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, council, ["vote", "meeting"], 10)).events.map((e) => e.id),
      [meeting.id, vote.id],
    );
    assert.deepEqual(value(eventsConcerning(w.time, w.ctx.ann, council, ["hearing"], 10)).events, []);
    assert.deepEqual(value(eventsConcerning(w.time, w.ctx.ann, council, [], 10)).events, []);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an event the call may not see is not answered, nor is a participant stated only by a hidden document": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const hidden = document(w, true);
    const secret = await datedFact(w, hidden, "2026-12-01", "signed");
    const unseen = await wrote(w, holdEvent, {
      kind: "signing",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [firm],
      within: null,
    });
    const open = await event(w, "signing", "2026-12-02");
    const named = await wrote(w, attest, { event: open.id, attestation: { datedFact: secret.id, passage: null } });
    const hiddenAttestation = named.attestations.find((a) => "datedFact" in a.by)?.id;
    await wrote(w, addParticipant, {
      event: open.id,
      entity: firm,
      role: "signatory",
      attestation: hiddenAttestation,
      vote: null,
    });
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, firm, null, 10)).events.map((e) => e.id),
      [unseen.id, open.id],
    );
    const bo = value(eventsConcerning(w.time, w.ctx.bo, firm, null, 10));
    assert.deepEqual(bo.events, [], "Bo sees the open signing, but not that the firm took part in it");
    assert.equal(bo.truncated, false, "what the call may not see is never counted toward the cut");
  },

  "a merged event is answered once, as the event it was merged into": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const keep = await event(w, "hearing", "2026-12-01", [council]);
    const absorb = await event(w, "hearing", "2026-12-01", [council]);
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One hearing, two notes." });
    assert.deepEqual(
      value(eventsConcerning(w.time, w.ctx.ann, council, null, 10)).events.map((e) => e.id),
      [keep.id],
    );
  },

  "a malformed limit or list of kinds, a kind not of the list, and an entity the call cannot name are refused": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    for (const limit of [0, 501, 1.5])
      refusedWith(eventsConcerning(w.time, w.ctx.ann, council, null, limit), "arguments_malformed");
    refusedWith(
      eventsConcerning(w.time, w.ctx.ann, council, "meeting" as unknown as EventKind[], 10),
      "arguments_malformed",
    );
    refusedWith(
      eventsConcerning(w.time, w.ctx.ann, council, ["party"] as unknown as EventKind[], 10),
      "vocabulary_unknown",
    );
    refusedWith(eventsConcerning(w.time, w.ctx.ann, 4, null, 10), "entity_unknown");
    refusedWith(eventsConcerning(w.time, w.ctx.ann, "ENT-2026-zzzzzzzzzzzzzzzz", null, 10), "entity_unknown");
  },
});
