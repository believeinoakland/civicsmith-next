// Events: holding one from its first attestation, attesting it further, its governing attestation and when, where,
// status, participants, merges and splits, relations and aliases, every act's refusals, and the cascade a moved date or
// a corrected participant sets off.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  aliasAct,
  attest,
  chooseGoverning,
  correctParticipant,
  eventForAct,
  holdEvent,
  mergeEvents,
  readEvent,
  relateEvents,
  setStatus,
  setWhere,
  splitEvent,
  withdrawEventRelation,
} from "../../contract.ts";
import {
  act,
  cascadesFed,
  datedFact,
  document,
  entity,
  event,
  finding,
  flagged,
  onPage,
  refusedWith,
  testimony,
  value,
  world,
  wrote,
} from "./support.ts";

const hold = (attestation: unknown, extra: Record<string, unknown> = {}) => ({
  kind: "meeting",
  status: "scheduled",
  attestation,
  where: null,
  concerns: [],
  within: null,
  ...extra,
});

export const Cases = casesObject({
  // canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
  // canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  "an event held from a dated fact takes its when from the fact, cites it, and is the member's act": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const council = await entity(w, "body", "Harbor Council");
    const fact = await datedFact(w, doc, "2026-12-01T19:00");
    const answer = value(
      await act(w, holdEvent, hold({ datedFact: fact.id, passage: onPage(doc, 2) }, { concerns: [council] })),
    );
    assert.equal(answer.by, "ann");
    const held = answer.written;
    assert.match(held.id, /^EVT-2026-[a-z0-9]{16}$/);
    assert.deepEqual(held.when, { value: "2026-12-01T19:00", precision: "minute", zone: "America/Los_Angeles" });
    assert.deepEqual(held.concerns, [council]);
    assert.equal(held.attestations.length, 1);
    assert.deepEqual(held.attestations[0]?.by, { datedFact: fact.id, passage: onPage(doc, 2) });
    assert.equal(held.attestations[0]?.governs, true);
    assert.deepEqual(held.attestations[0]?.grade, { scale: "capture", letter: "B" });
    assert.deepEqual(value(await act(w, readEvent, { event: held.id })), held);
  },

  // canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
  "further records attest the same event, none held twice; the first dated one governs until a member chooses": async (
    s,
  ) => {
    const w = await world(s);
    const held = await event(w, "hearing", "2026-12-01");
    const doc = document(w);
    const fact = await datedFact(w, doc, "2026-12-02", "hearing");
    const once = await wrote(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: null } });
    const twice = await wrote(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: null } });
    assert.equal(once.attestations.length, 2);
    assert.deepEqual(twice, once, "the same record attests once");
    assert.equal(once.when?.value, "2026-12-01", "the first dated attestation governs");
    const undated = await wrote(w, attest, { event: held.id, attestation: testimony("A neighbour told me.") });
    assert.equal(undated.attestations.length, 3);
    assert.equal(undated.when?.value, "2026-12-01");
  },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  // canon:tnxf4b — The removal of cited material is never silent
  "choosing another governing attestation moves the when, flags each direct dependent and answers what it could not reach":
    async (s) => {
      const w = await world(s);
      const held = await event(w, "meeting", "2026-12-01");
      const doc = document(w);
      const fact = await datedFact(w, doc, "2026-12-03");
      const attested = await wrote(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: null } });
      const second = attested.attestations[1]?.id ?? "";
      const citer = finding(w, [held.id]);
      const unrelated = finding(w, []);
      const elsewhere = document(w, false, [held.id]);
      const chosen = await wrote(w, chooseGoverning, {
        event: held.id,
        attestation: second,
        reason: "The minutes are dated.",
      });
      assert.equal(chosen.event.when?.value, "2026-12-03");
      assert.equal(chosen.event.attestations[1]?.governs, true);
      assert.deepEqual(chosen.cascade, {
        flagged: [citer],
        named: [elsewhere],
        unreached: [{ fact: held.id, why: "other_scope" }],
      });
      assert.deepEqual(flagged(w), [citer]);
      assert.ok(!flagged(w).includes(unrelated));
      const again = await wrote(w, chooseGoverning, { event: held.id, attestation: second, reason: "Once more." });
      assert.deepEqual(
        again.cascade,
        { flagged: [], named: [], unreached: [] },
        "a choice that moves nothing cascades nothing",
      );
      assert.deepEqual(cascadesFed(w), [["date_moved", held.id]], "the record's feed carries it to other scopes");
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an act that changes the date an event gives, by its status or a first day, for all or for some, sets off one cascade":
    async (s) => {
      const w = await world(s);
      const held = await event(w, "meeting", "2026-12-01");
      const citer = finding(w, [held.id]);
      const reached = { flagged: [citer], named: [], unreached: [{ fact: held.id, why: "other_scope" }] };
      const nothing = { flagged: [], named: [], unreached: [] };
      const state = async (id: string, status: string, attestation: unknown = testimony("Posted.")) =>
        (await wrote(w, setStatus, { event: id, status, attestation })).cascade;
      const secret = await datedFact(w, document(w, true), "2026-12-02");
      const hidden = { datedFact: secret.id, passage: null };
      for (const [status, told, attestation] of [
        ["postponed", reached],
        ["canceled", nothing, testimony("Then called off.")],
        ["scheduled", reached],
        ["moved_online", nothing],
        ["canceled", reached, hidden],
        ["canceled", reached],
        ["postponed", nothing],
      ] as const)
        assert.deepEqual(await state(held.id, status, attestation), told, status);

      const undated = await wrote(w, holdEvent, hold(testimony("Somebody said so.")));
      const on = finding(w, [undated.id]);
      const attested = async (attestation: unknown) =>
        (await wrote(w, attest, { event: undated.id, attestation })).cascade.flagged;
      assert.deepEqual(await attested(testimony("So did another.")), []);
      assert.deepEqual(await attested(hidden), [on], "a first day, for whoever sees the document");
      assert.deepEqual(await attested(testimony("I was there.", "2026-12-04")), [on], "and one for everybody else");
      assert.deepEqual(await attested(testimony("I was there too.", "2026-12-05")), []);

      const absorb = await event(w, "meeting", "2026-12-06");
      await state(absorb.id, "canceled");
      const merged = await wrote(w, mergeEvents, { keep: undated.id, absorb: absorb.id, reason: "They are one." });
      assert.deepEqual(merged.cascade.unreached, [{ fact: absorb.id, why: "other_scope" }]);
      assert.deepEqual(
        cascadesFed(w),
        [held, held, held, held, undated, undated, absorb, absorb].map(({ id }) => ["date_moved", id]),
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "a date that moves by an attestation hidden from the caller sets off the cascade, and the caller is told nothing of it":
    async (s) => {
      const w = await world(s);
      const held = await event(w, "meeting", "2026-12-01");
      const citer = finding(w, [held.id]);
      const secret = await datedFact(w, document(w, true), "2026-12-02");
      const canceled = { datedFact: secret.id, passage: null };
      await wrote(w, setStatus, { event: held.id, status: "canceled", attestation: canceled });
      const again = { event: held.id, status: "scheduled", attestation: testimony("It is on.") };
      const { cascade } = await wrote(w, setStatus, again, w.ctx.bo);
      assert.deepEqual(cascade, { flagged: [], named: [], unreached: [] });
      assert.equal(cascadesFed(w).length, 2, "and for whoever read it canceled it moved");
      assert.deepEqual(flagged(w), [citer]);
    },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "what cites an event absorbed into another is flagged where that one's date moves": async (s) => {
    const w = await world(s);
    const [first, keep, absorb] = [await event(w), await event(w), await event(w)];
    const reason = "They are one.";
    await wrote(w, mergeEvents, { keep: absorb.id, absorb: first.id, reason });
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason });
    assert.deepEqual(cascadesFed(w), []);
    const citers = [keep, first, absorb].map(({ id }) => finding(w, [id]));
    const attestation = testimony("Called off.");
    const { cascade } = await wrote(w, setStatus, { event: keep.id, status: "canceled", attestation });
    const ids = [keep.id, ...[first.id, absorb.id].sort()];
    assert.deepEqual(cascade.flagged, [...citers].sort());
    assert.deepEqual(
      cascade.unreached,
      ids.map((fact) => ({ fact, why: "other_scope" })),
    );
    assert.deepEqual(
      cascadesFed(w),
      ids.map((id) => ["date_moved", id]),
    );
  },

  "choosing refuses a member's absence, an unknown event, an attestation not the event's or undated, and a blank reason":
    async (s) => {
      const w = await world(s);
      const held = await event(w);
      const undated = await wrote(w, attest, { event: held.id, attestation: testimony("Heard of it.") });
      const att = undated.attestations[1]?.id;
      refusedWith(await act(w, chooseGoverning, { event: held.id, attestation: att }), "arguments_malformed");
      refusedWith(
        await act(w, chooseGoverning, { event: held.id, attestation: att, reason: "x" }, w.ctx.sessionless),
        "not_a_member",
      );
      refusedWith(
        await act(w, chooseGoverning, { event: "EVT-2026-zzzzzzzzzzzzzzzz", attestation: att, reason: "x" }),
        "event_unknown",
      );
      refusedWith(await act(w, chooseGoverning, { event: held.id, attestation: att, reason: "x" }), "part_unknown");
      refusedWith(
        await act(w, chooseGoverning, { event: held.id, attestation: "att-99", reason: "x" }),
        "part_unknown",
      );
      refusedWith(
        await act(w, chooseGoverning, { event: held.id, attestation: held.attestations[0]?.id, reason: " " }),
        "text_malformed",
      );
    },

  // canon:8mm5c3 — An event's kind is one of a closed list
  // canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
  "holding refuses in order: arguments, a member, the kind or status, the attestation, where, concerns, within, a hypothesis":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const hidden = document(w, true);
      refusedWith(await act(w, holdEvent, { kind: "meeting" }), "arguments_malformed");
      refusedWith(await act(w, holdEvent, hold(testimony("x")), w.ctx.sessionless), "not_a_member");
      refusedWith(await act(w, holdEvent, hold(testimony("x"), { kind: "gathering" })), "vocabulary_unknown");
      refusedWith(await act(w, holdEvent, hold(testimony("x"), { status: "cancelled" })), "vocabulary_unknown");
      refusedWith(await act(w, holdEvent, hold({ datedFact: "f0", passage: null })), "part_unknown");
      const fact = await datedFact(w, hidden, "2026-12-01");
      refusedWith(
        await act(w, holdEvent, hold({ datedFact: fact.id, passage: null }), w.ctx.bo),
        "passage_unknown",
        "a dated fact of a document bo may not see",
      );
      refusedWith(
        await act(w, holdEvent, hold({ datedFact: fact.id, passage: onPage(hidden, 1) }), w.ctx.bo),
        "passage_unknown",
      );
      refusedWith(await act(w, holdEvent, hold(testimony(" "))), "text_malformed");
      refusedWith(await act(w, holdEvent, hold(testimony("x", "2026-02-31"))), "date_malformed");
      refusedWith(await act(w, holdEvent, hold({ passage: onPage(doc, 1) })), "arguments_malformed");
      refusedWith(
        await act(w, holdEvent, hold(testimony("x"), { where: { entity: "ENT-2026-9999" } })),
        "entity_unknown",
      );
      refusedWith(await act(w, holdEvent, hold(testimony("x"), { concerns: ["ENT-2026-9999"] })), "entity_unknown");
      refusedWith(
        await act(w, holdEvent, hold(testimony("x"), { concerns: ["EVT-2026-zzzzzzzzzzzzzzzz"] })),
        "event_unknown",
      );
      refusedWith(
        await act(w, holdEvent, hold(testimony("x"), { within: "EVT-2026-zzzzzzzzzzzzzzzz" })),
        "event_unknown",
      );
      const theory = await entity(w, "person", "Pat Lee");
      w.hypotheses.add(theory);
      const cited = await act(w, holdEvent, hold(testimony("x"), { concerns: [theory] }));
      assert.deepEqual(cited.ok ? null : { code: cited.code, items: cited.items }, {
        code: "hypothesis_cited",
        items: [theory],
      });
      const canceled = await wrote(w, holdEvent, hold(testimony("Posted notice."), { status: "canceled" }));
      assert.equal(canceled.status, "canceled");
    },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "until the hypothesis test is registered, every act writing a world fact is refused": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    refusedWith(await act(w, holdEvent, hold(testimony("x"))), "hypotheses_unreadable");
  },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "where and status are recorded with the attestation stating them, a named one of the event's or a further one":
    async (s) => {
      const w = await world(s);
      const held = await event(w);
      const chamber = await entity(w, "body", "Council Chamber");
      const placed = await wrote(w, setWhere, {
        event: held.id,
        where: { entity: chamber },
        attestation: held.attestations[0]?.id,
      });
      assert.deepEqual(placed.where, { entity: chamber });
      assert.equal(placed.attestations.length, 1);
      const stated = await wrote(w, setWhere, {
        event: held.id,
        where: { stated: "the old library" },
        attestation: testimony("The notice says so."),
      });
      assert.deepEqual(stated.where, { stated: "the old library" });
      assert.equal(stated.attestations.length, 2);
      const cleared = await wrote(w, setWhere, { event: held.id, where: null, attestation: held.attestations[0]?.id });
      assert.equal(cleared.where, null);
      refusedWith(await act(w, setWhere, { event: held.id, where: null, attestation: "att-404" }), "part_unknown");
      refusedWith(
        await act(w, setWhere, { event: held.id, where: { stated: "" }, attestation: "att-1" }),
        "text_malformed",
      );
      refusedWith(
        await act(w, setWhere, { event: held.id, where: { entity: "ENT-2026-9999" }, attestation: "att-1" }),
        "entity_unknown",
      );
      const canceled = await wrote(w, setStatus, {
        event: held.id,
        status: "canceled",
        attestation: testimony("Posted."),
      });
      assert.equal(canceled.status, "canceled");
      refusedWith(
        await act(w, setStatus, { event: held.id, status: "gone", attestation: testimony("x") }),
        "vocabulary_unknown",
      );
      refusedWith(
        await act(w, setStatus, {
          event: "EVT-2026-zzzzzzzzzzzzzzzz",
          status: "canceled",
          attestation: testimony("x"),
        }),
        "event_unknown",
      );
      refusedWith(
        await act(w, setStatus, { event: held.id, status: "canceled", attestation: testimony("x") }, w.ctx.sessionless),
        "not_a_member",
      );
      refusedWith(
        await act(w, setStatus, { event: held.id, status: "canceled", attestation: { datedFact: "f", passage: null } }),
        "part_unknown",
      );
    },

  // canon:369ryw — A participant is an entity with a role, as a document states it, never text
  // canon:vehp3e — Each participant cites the attestation that states it
  // canon:xp1dra — There is no payer or payee role
  "a participant is an entity in a role citing the event's attestation, with a vote's value where stated": async (
    s,
  ) => {
    const w = await world(s);
    const held = await event(w, "vote");
    const member = await entity(w, "person", "Sam Ortiz");
    const att = held.attestations[0]?.id;
    const added = await wrote(w, addParticipant, {
      event: held.id,
      entity: member,
      role: "voted",
      attestation: att,
      vote: "aye",
    });
    assert.deepEqual(
      { entity: added.entity, role: added.role, attestation: added.attestation, vote: added.vote },
      { entity: member, role: "voted", attestation: att, vote: "aye" },
    );
    const again = await wrote(w, addParticipant, {
      event: held.id,
      entity: member,
      role: "voted",
      attestation: att,
      vote: "aye",
    });
    assert.equal(again.id, added.id, "the same participant is held once");
    assert.deepEqual(value(await act(w, readEvent, { event: held.id })).participants, [added]);
    refusedWith(
      await act(w, addParticipant, { event: held.id, entity: member, role: "payer", attestation: att, vote: null }),
      "vocabulary_unknown",
    );
    refusedWith(
      await act(w, addParticipant, {
        event: held.id,
        entity: "ENT-2026-9999",
        role: "voted",
        attestation: att,
        vote: null,
      }),
      "entity_unknown",
    );
    refusedWith(
      await act(w, addParticipant, {
        event: held.id,
        entity: member,
        role: "voted",
        attestation: "att-404",
        vote: null,
      }),
      "part_unknown",
    );
    refusedWith(
      await act(w, addParticipant, {
        event: "EVT-2026-zzzzzzzzzzzzzzzz",
        entity: member,
        role: "voted",
        attestation: att,
        vote: null,
      }),
      "event_unknown",
    );
    refusedWith(
      await act(
        w,
        addParticipant,
        { event: held.id, entity: member, role: "voted", attestation: att, vote: null },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
    refusedWith(
      await act(w, addParticipant, { event: held.id, entity: member, role: "voted", vote: null }),
      "arguments_malformed",
    );
  },

  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  // canon:aj9ta0 — Every edge's target resolves
  "a participant is corrected forward, the corrected one kept replaced, and its event's dependents flagged": async (
    s,
  ) => {
    const w = await world(s);
    const held = await event(w, "statement");
    const wrong = await entity(w, "person", "Pat Lee");
    const right = await entity(w, "person", "Patricia Lee");
    const part = await wrote(w, addParticipant, {
      event: held.id,
      entity: wrong,
      role: "speaker",
      attestation: held.attestations[0]?.id,
      vote: null,
    });
    assert.match(part.id, /^PAR-2026-/, "a participant is a row kind a finding may cite");
    const citer = finding(w, [held.id]);
    const onPart = finding(w, [part.id]);
    const unchanged = await wrote(w, correctParticipant, {
      participant: part.id,
      entity: wrong,
      reason: "Checked again.",
    });
    assert.deepEqual(
      unchanged,
      { participant: part, cascade: { flagged: [], named: [], unreached: [] } },
      "a correction to the entity already named changes nothing and flags nothing",
    );
    assert.deepEqual(cascadesFed(w), [], "nor is it fed on");
    const corrected = await wrote(w, correctParticipant, {
      participant: part.id,
      entity: right,
      reason: "Two people of one name.",
    });
    assert.equal(corrected.participant.entity, right);
    assert.equal(corrected.participant.role, "speaker");
    assert.notEqual(corrected.participant.id, part.id);
    assert.deepEqual(corrected.cascade, {
      flagged: [citer, onPart].sort(),
      named: [],
      unreached: [{ fact: part.id, why: "other_scope" }],
    });
    assert.deepEqual(
      cascadesFed(w),
      [
        ["participant_corrected", part.id],
        ["participant_corrected", held.id],
      ],
      "the feed names the participant corrected, and its event",
    );
    assert.deepEqual(value(await act(w, readEvent, { event: held.id })).participants, [corrected.participant]);
    refusedWith(
      await act(w, correctParticipant, { participant: part.id, entity: right, reason: "x" }),
      "part_unknown",
      "corrected already",
    );
    refusedWith(
      await act(w, correctParticipant, { participant: corrected.participant.id, entity: "ENT-2026-9999", reason: "x" }),
      "entity_unknown",
    );
    refusedWith(
      await act(w, correctParticipant, { participant: corrected.participant.id, entity: wrong, reason: "" }),
      "text_malformed",
    );
    refusedWith(
      await act(
        w,
        correctParticipant,
        { participant: corrected.participant.id, entity: wrong, reason: "x" },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
  },

  "merging moves the absorbed event's records to the kept one, leaves its id an alias, and cascades a moved date":
    async (s) => {
      const w = await world(s);
      const keep = await event(w, "hearing", "2026-12-01");
      const absorb = await event(w, "hearing", "2026-12-05");
      const person = await entity(w, "person", "Sam Ortiz");
      await wrote(w, addParticipant, {
        event: absorb.id,
        entity: person,
        role: "speaker",
        attestation: absorb.attestations[0]?.id,
        vote: null,
      });
      const onAbsorbed = finding(w, [absorb.id]);
      const merged = await wrote(w, mergeEvents, {
        keep: keep.id,
        absorb: absorb.id,
        reason: "One hearing, two notes.",
      });
      assert.equal(merged.event.attestations.length, 2);
      assert.equal(merged.event.participants.length, 1);
      assert.deepEqual(merged.event.aliases, [absorb.id]);
      assert.equal(merged.event.when?.value, "2026-12-01", "the kept event's governing attestation stays governing");
      assert.deepEqual(merged.cascade, {
        flagged: [onAbsorbed],
        named: [],
        // The absorbed one's day is another now, and the kept one is read with Sam.
        unreached: [absorb.id, keep.id].map((fact) => ({ fact, why: "other_scope" })),
      });
      assert.deepEqual(
        value(await act(w, readEvent, { event: absorb.id })).id,
        keep.id,
        "the absorbed id reads its kept event",
      );
      refusedWith(await act(w, mergeEvents, { keep: keep.id, absorb: keep.id, reason: "x" }), "arguments_malformed");
      refusedWith(
        await act(w, mergeEvents, { keep: keep.id, absorb: "EVT-2026-zzzzzzzzzzzzzzzz", reason: "x" }),
        "event_unknown",
      );
      refusedWith(
        await act(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "x" }, w.ctx.sessionless),
        "not_a_member",
      );
      const other = await event(w);
      refusedWith(await act(w, mergeEvents, { keep: keep.id, absorb: other.id, reason: "" }), "text_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      const address = "https://db.example.com/?q=jane doe";
      refusedWith(await act(w, mergeEvents, { keep: keep.id, absorb: other.id, reason: address }), "text_malformed");
    },

  "splitting moves the named attestations and the participants on them to a new event, rebuilding both whens": async (
    s,
  ) => {
    const w = await world(s);
    const held = await event(w, "meeting", "2026-12-01");
    const two = await wrote(w, attest, { event: held.id, attestation: testimony("Another meeting.", "2026-12-08") });
    const moving = two.attestations[1]?.id ?? "";
    const person = await entity(w, "person", "Sam Ortiz");
    await wrote(w, addParticipant, {
      event: held.id,
      entity: person,
      role: "present",
      attestation: moving,
      vote: null,
    });
    const split = await wrote(w, splitEvent, { event: held.id, attestations: [moving], reason: "Two meetings." });
    assert.equal(split.kept.attestations.length, 1);
    assert.equal(split.split.attestations[0]?.id, moving);
    assert.equal(split.split.when?.value, "2026-12-08");
    assert.equal(split.split.participants.length, 1);
    assert.equal(split.kept.participants.length, 0);
    const unreached = [{ fact: held.id, why: "other_scope" }];
    assert.deepEqual(
      split.cascade,
      { flagged: [], named: [], unreached },
      "no day moved, and Sam is read there no more",
    );
    refusedWith(
      await act(w, splitEvent, { event: held.id, attestations: [held.attestations[0]?.id], reason: "x" }),
      "split_empty",
    );
    refusedWith(await act(w, splitEvent, { event: held.id, attestations: ["att-404"], reason: "x" }), "part_unknown");
    refusedWith(await act(w, splitEvent, { event: held.id, attestations: [], reason: "x" }), "arguments_malformed");
    refusedWith(
      await act(w, splitEvent, { event: "EVT-2026-zzzzzzzzzzzzzzzz", attestations: ["a"], reason: "x" }),
      "event_unknown",
    );
    refusedWith(
      await act(w, splitEvent, { event: held.id, attestations: ["a"], reason: "x" }, w.ctx.sessionless),
      "not_a_member",
    );
  },

  // canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
  // canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
  // canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
  // canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
  "two events are related by a cited kind, with the assertion's grade and its ends' beside it; precedes only where dates leave the order open":
    async (s) => {
      const w = await world(s);
      const vote = await event(w, "vote", "2026-12-01");
      const award = await event(w, "award", "2026-12-10");
      const related = await wrote(w, relateEvents, {
        from: vote.id,
        to: award.id,
        kind: "authorizes",
        attestation: testimony("The resolution says so."),
      });
      assert.deepEqual(
        { kind: related.kind, from: related.from, to: related.to, assertion: related.assertion },
        {
          kind: "authorizes",
          from: vote.id,
          to: award.id,
          assertion: { scale: "testimony", letter: "D", author: "ann" },
        },
      );
      assert.deepEqual(related.ends.weaker, { scale: "testimony", letter: "D", author: "ann" });
      refusedWith(
        await act(w, relateEvents, { from: vote.id, to: award.id, kind: "related", attestation: testimony("x") }),
        "vocabulary_unknown",
      );
      refusedWith(
        await act(w, relateEvents, { from: vote.id, to: award.id, kind: "precedes", attestation: testimony("x") }),
        "order_settled",
      );
      const undated = await event(w, "statement", null);
      const precedes = await wrote(w, relateEvents, {
        from: undated.id,
        to: award.id,
        kind: "precedes",
        attestation: testimony("The letter came first."),
      });
      assert.equal(precedes.kind, "precedes");
      refusedWith(
        await act(w, relateEvents, {
          from: vote.id,
          to: "EVT-2026-zzzzzzzzzzzzzzzz",
          kind: "answers",
          attestation: testimony("x"),
        }),
        "event_unknown",
      );
      refusedWith(
        await act(w, relateEvents, {
          from: vote.id,
          to: award.id,
          kind: "answers",
          attestation: { datedFact: "f", passage: null },
        }),
        "part_unknown",
      );
      refusedWith(
        await act(w, relateEvents, { from: vote.id, to: award.id, kind: "answers", attestation: testimony("") }),
        "text_malformed",
      );
      refusedWith(
        await act(w, relateEvents, {
          from: vote.id,
          to: award.id,
          kind: "answers",
          attestation: testimony("x", "2026-13-01"),
        }),
        "date_malformed",
      );
      refusedWith(
        await act(
          w,
          relateEvents,
          { from: vote.id, to: award.id, kind: "answers", attestation: testimony("x") },
          w.ctx.sessionless,
        ),
        "not_a_member",
      );
      w.hypotheses.add(award.id);
      refusedWith(
        await act(w, relateEvents, { from: vote.id, to: award.id, kind: "answers", attestation: testimony("x") }),
        "hypothesis_cited",
      );
      const withdrawn = await wrote(w, withdrawEventRelation, { relation: related.id, reason: "Misread." });
      assert.deepEqual(withdrawn, { relation: related.id });
      refusedWith(await act(w, withdrawEventRelation, { relation: related.id, reason: "Again." }), "part_unknown");
      refusedWith(await act(w, withdrawEventRelation, { relation: precedes.id, reason: "" }), "text_malformed");
      refusedWith(
        await act(w, withdrawEventRelation, { relation: precedes.id, reason: "x" }, w.ctx.sessionless),
        "not_a_member",
      );
    },

  "a within relation never makes an event lie within itself": async (s) => {
    const w = await world(s);
    const meeting = await event(w, "meeting");
    const item = await event(w, "vote");
    await wrote(w, relateEvents, {
      from: item.id,
      to: meeting.id,
      kind: "within",
      attestation: testimony("Agenda item 4."),
    });
    assert.equal(value(await act(w, readEvent, { event: item.id })).within, meeting.id);
    refusedWith(
      await act(w, relateEvents, { from: meeting.id, to: item.id, kind: "within", attestation: testimony("x") }),
      "arguments_malformed",
    );
  },

  // canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
  "a relation already standing on the same attestation is answered, not held twice": async (s) => {
    const w = await world(s);
    const a = await event(w, "statement", "2026-12-01");
    const b = await event(w, "statement", "2026-12-02");
    const given = { from: b.id, to: a.id, kind: "answers", attestation: testimony("The reply names the letter.") };
    const first = await wrote(w, relateEvents, given);
    assert.deepEqual(await wrote(w, relateEvents, given), first, "the same relation on the same attestation");
    const other = await wrote(w, relateEvents, { ...given, attestation: testimony("The clerk's log says so.") });
    assert.notEqual(other.id, first.id, "another attestation is another relation");
  },

  // canon:ca7gvc — The act a determination judges is an event
  "an old act's identifier becomes an alias of one event, and is read back to it": async (s) => {
    const w = await world(s);
    const held = await event(w, "discretion");
    const aliased = await wrote(w, aliasAct, { act: "ACT-2025-0042", event: held.id, reason: "It is so." });
    assert.deepEqual(aliased.aliases, ["ACT-2025-0042"]);
    assert.deepEqual(value(await act(w, eventForAct, { act: "ACT-2025-0042" })), { event: held.id });
    assert.deepEqual(value(await act(w, eventForAct, { act: "ACT-2025-0043" })), { event: null });
    assert.deepEqual(
      await wrote(w, aliasAct, { act: "ACT-2025-0042", event: held.id, reason: "It is so." }),
      aliased,
      "given again",
    );
    const other = await event(w);
    refusedWith(await act(w, aliasAct, { act: "ACT-2025-0042", event: other.id, reason: "It is so." }), "act_aliased");
    refusedWith(await act(w, aliasAct, { act: "ACT 1", event: other.id, reason: "It is so." }), "arguments_malformed");
    refusedWith(
      await act(w, aliasAct, { act: "ACT-1", event: "EVT-2026-zzzzzzzzzzzzzzzz", reason: "It is so." }),
      "event_unknown",
    );
    refusedWith(
      await act(w, aliasAct, { act: "ACT-1", event: other.id, reason: "It is so." }, w.ctx.sessionless),
      "not_a_member",
    );
  },

  "attesting refuses an unknown event, a member's absence, a passage unseen or of an event, and a hypothesis": async (
    s,
  ) => {
    const w = await world(s);
    const held = await event(w);
    const hidden = document(w, true);
    refusedWith(
      await act(w, attest, { event: "EVT-2026-zzzzzzzzzzzzzzzz", attestation: testimony("x") }),
      "event_unknown",
    );
    refusedWith(
      await act(w, attest, { event: held.id, attestation: testimony("x") }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(await act(w, attest, { event: held.id }), "arguments_malformed");
    const fact = await datedFact(w, hidden, "2026-12-01");
    refusedWith(
      await act(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: null } }, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await act(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: onPage(held.id, 1) } }),
      "passage_unknown",
    );
    w.hypotheses.add(hidden);
    refusedWith(
      await act(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: onPage(hidden, 3) } }),
      "hypothesis_cited",
    );
  },
});
