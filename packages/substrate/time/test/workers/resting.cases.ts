// Limiting a document afterward: what of time's rests on it outside the projects it is to be limited to, and how an
// event or a participant would then stand.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  aliasAct,
  attest,
  declareProgression,
  dischargeStage,
  eventsOutside,
  eventsResting,
  holdEvent,
  mergeEvents,
  placeInStage,
  relateEvents,
  splitEvent,
  withdrawEventRelation,
} from "../../contract.ts";
import {
  datedFact,
  document,
  entity,
  event,
  finding,
  onPage,
  PROJECT_A,
  testimony,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const limited = (...documents: string[]) => ({
  documents: documents as unknown as Id<string>[],
  within: [PROJECT_A],
  projects: [PROJECT_A],
});

/** What time says rests on the documents from outside project A, in the order of the ids. */
function resting(w: World, ...documents: string[]): readonly string[] | null {
  const asked = limited(...documents);
  const told = eventsResting(w.time)(asked.documents, asked.within, asked.projects);
  return told === null ? null : [...new Set<string>(told)].sort();
}

/** An event held from a dated fact of the document, naming what is given. */
async function eventIn(w: World, doc: string, names: { concerns?: readonly string[]; within?: string } = {}) {
  const fact = await datedFact(w, doc, "2026-11-01");
  return wrote(w, holdEvent, {
    kind: "meeting",
    status: "scheduled",
    attestation: { datedFact: fact.id, passage: null },
    where: null,
    concerns: names.concerns ?? [],
    within: names.within ?? null,
  });
}

/** An event a member attests, naming what is given. */
const witnessed = (w: World, names: { concerns?: readonly string[]; within?: string }) =>
  wrote(w, holdEvent, {
    kind: "vote",
    status: "scheduled",
    attestation: testimony("I was there.", "2026-11-02"),
    where: null,
    concerns: names.concerns ?? [],
    within: names.within ?? null,
  });

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an event and a participant that go with the document rest on it only by what cites them outside the projects":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const kept = await eventIn(w, doc);
      const other = await eventIn(w, doc);
      const part = await wrote(w, addParticipant, {
        event: kept.id,
        entity: await entity(w, "person", "Sam Ortiz"),
        role: "present",
        attestation: kept.attestations[0]?.id,
        vote: null,
      });
      finding(w, [kept.id, part.id], true);
      assert.deepEqual(resting(w, doc), []);
      const citesEvent = finding(w, [other.id]);
      const citesPart = finding(w, [part.id]);
      // The absorbed event's id still answers, and so does what cites it.
      await wrote(w, mergeEvents, { keep: kept.id, absorb: other.id, reason: "One and the same." });
      assert.deepEqual(resting(w, doc), [citesEvent, citesPart].sort());
      assert.deepEqual(resting(w, document(w)), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an event another attestation keeps seen rests on the document, by its own attestation or one a split left elsewhere":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const fact = await datedFact(w, doc, "2026-11-01");
      const held = await event(w, "meeting", "2026-11-01");
      const attested = await wrote(w, attest, { event: held.id, attestation: { datedFact: fact.id, passage: null } });
      assert.deepEqual(resting(w, doc), [held.id]);

      // The document's own words state what this one is about; apart from them, it is attested by a member alone.
      const about = await eventIn(w, doc, { concerns: [await entity(w, "body", "Harbor Commission")] });
      const witness = await wrote(w, attest, { event: about.id, attestation: testimony("I heard it.", "2026-11-01") });
      const own = witness.attestations.find((one) => "testimony" in one.by)?.id;
      const { split } = await wrote(w, splitEvent, { event: about.id, attestations: [own], reason: "Two meetings." });
      assert.deepEqual(resting(w, doc), [attested.id, split.id].sort());
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what names an event seen by the document alone rests on it, until the relation is withdrawn": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const goes = await eventIn(w, doc);
    const concerning = await witnessed(w, { concerns: [goes.id] });
    const inside = await witnessed(w, { within: goes.id });
    const stays = await event(w);
    const relation = await wrote(w, relateEvents, {
      from: stays.id,
      to: goes.id,
      kind: "amends",
      attestation: testimony("The clerk said so."),
    });
    assert.deepEqual(resting(w, doc), [concerning.id, inside.id, relation.id].sort());
    await wrote(w, withdrawEventRelation, { relation: relation.id, reason: "The clerk was mistaken." });
    assert.deepEqual(resting(w, doc), [concerning.id, inside.id].sort());
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what a member placed in a stage, gave for skipping one or stated a definition by rests on the document": async (
    s,
  ) => {
    const w = await world(s);
    const [placed, attesting, excuse, charter] = [document(w), document(w), document(w), document(w)];
    const stage = (key: string, after: readonly string[]) => ({
      key,
      name: key,
      after,
      holds: "any",
      timing: null,
      required: "unless_exception",
    });
    await wrote(w, declareProgression, {
      key: "meetings",
      name: "Meetings",
      follows: ["body"],
      stages: [stage("meeting", []), stage("minutes", ["meeting"])],
      basis: { statement: "The charter says so.", cites: onPage(charter, 1) },
      revises: null,
    });
    const [first, second, third] = [
      await entity(w, "body", "Harbor Commission"),
      await entity(w, "body", "Planning Board"),
      await entity(w, "body", "Library Board"),
    ];
    const meeting = await eventIn(w, attesting);
    const reason = "It belongs there.";
    await wrote(w, placeInStage, { progression: "meetings", entity: first, stage: "minutes", item: placed, reason });
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: second,
      stage: "meeting",
      item: meeting.id,
      reason,
    });
    for (const [entity, given] of [
      [third, whole(excuse)],
      [first, excuse],
    ])
      await wrote(w, dischargeStage, { progression: "meetings", entity, stage: "minutes", document: given, reason });
    assert.deepEqual(resting(w, placed), [first]);
    assert.deepEqual(resting(w, attesting), [second]);
    assert.deepEqual(resting(w, excuse), [first, third].sort());
    assert.deepEqual(resting(w, charter), ["meetings"]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "how an event or a participant stands is told by any id it answers to": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [document(w), document(w, true)];
    const goes = await eventIn(w, doc);
    const part = await wrote(w, addParticipant, {
      event: goes.id,
      entity: await entity(w, "person", "Sam Ortiz"),
      role: "present",
      attestation: goes.attestations[0]?.id,
      vote: null,
    });
    const absorbed = await eventIn(w, doc);
    await wrote(w, mergeEvents, { keep: goes.id, absorb: absorbed.id, reason: "One and the same." });
    await wrote(w, aliasAct, { act: "ACT-2024-0007", event: goes.id, reason: "The old id." });
    const naming = await witnessed(w, { concerns: [goes.id] });
    const apart = await event(w);
    const unseen = await eventIn(w, hidden);
    const stands = eventsOutside(w.time, limited(doc));
    const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
    assert.deepEqual(of(goes.id, absorbed.id, "ACT-2024-0007", part.id), ["goes", "goes", "goes", "goes"]);
    assert.deepEqual(of(naming.id, apart.id, unseen.id, "EVT-2026-9999"), ["loses", "apart", "hidden", "apart"]);
  },
});
