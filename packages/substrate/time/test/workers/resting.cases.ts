// What of time rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  attest,
  declareProgression,
  dischargeStage,
  type Event,
  eventsOutside,
  eventsResting,
  holdEvent,
  mergeEvents,
  placeInStage,
  relateEvents,
  setStatus,
  withdrawEventRelation,
} from "../../contract.ts";
import {
  datedFact,
  document,
  entity,
  event,
  finding,
  PROJECT_A,
  testimony,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const PROJECT_B = "PRJ-2026-0002" as Id<string>;

/** What rests on documents about to be limited to project A. */
const resting = (w: World, ...documents: readonly string[]) =>
  eventsResting(w.time)(documents as readonly Id<string>[], [PROJECT_A], [PROJECT_A, PROJECT_B])?.toSorted();

const attestedBy = async (w: World, on: string) => ({
  datedFact: (await datedFact(w, on, "2026-11-01")).id,
  passage: null,
});

/** A meeting that a document alone states. */
const heldFrom = async (w: World, on: string, given: object = {}): Promise<Event> =>
  wrote(w, holdEvent, {
    kind: "meeting",
    status: "scheduled",
    attestation: await attestedBy(w, on),
    where: null,
    concerns: [],
    within: null,
    ...given,
  } as never);

const STAGES = {
  name: "Meetings",
  follows: ["body"],
  stages: [
    { key: "meeting", name: "meeting", after: [], holds: "any", timing: null, required: "always" },
    { key: "minutes", name: "minutes", after: ["meeting"], holds: "any", timing: null, required: "always" },
  ],
  revises: null,
} as const;

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an event a document alone states goes with it, and rests only on what cites it from outside": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const held = await heldFrom(w, doc);
    const clerk = await entity(w, "person", "Dana Ruiz");
    const part = await wrote(w, addParticipant, {
      event: held.id,
      entity: clerk,
      role: "present",
      attestation: held.attestations[0]?.id,
    } as never);
    assert.deepEqual(resting(w, doc), []);
    const asked = { documents: [doc as Id<string>], within: [PROJECT_A], projects: [PROJECT_A] };
    const stands = eventsOutside(w.time, asked);
    assert.deepEqual(
      [held.id, part.id].map((one) => stands(one as string as Id<string>)),
      ["goes", "goes"],
    );
    finding(w, [held.id], true);
    assert.deepEqual(resting(w, doc), [], "a finding of the project itself");
    const outside = finding(w, [held.id]);
    const named = finding(w, [part.id]);
    assert.deepEqual(resting(w, doc), [outside, named].toSorted());
    assert.deepEqual(resting(w, document(w)), []);
    const kept = await heldFrom(w, document(w, true));
    finding(w, [kept.id]);
    assert.deepEqual(resting(w, document(w)), [], "nothing is told of what is limited already");
  },

  // canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
  "an event something else attests as well rests on the document, by whatever part the document states": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const byBoth = await heldFrom(w, doc);
    await wrote(w, attest, { event: byBoth.id, attestation: testimony("I was there.") });
    const [open, limited] = [document(w), document(w, true)];
    const inConfidence = await heldFrom(w, doc);
    await wrote(w, attest, { event: inConfidence.id, attestation: await attestedBy(w, limited) });
    const status = await event(w);
    await wrote(w, setStatus, { event: status.id, status: "canceled", attestation: await attestedBy(w, doc) } as never);
    assert.deepEqual(resting(w, doc), [byBoth.id, status.id].toSorted(), "not one only its projects see already");
    assert.deepEqual(resting(w, open), []);
    const stands = eventsOutside(w.time, { documents: [doc as Id<string>], within: [PROJECT_A], projects: [] });
    const of = async (on: string) => stands((await heldFrom(w, on)).id);
    assert.deepEqual(
      [stands(byBoth.id), stands(inConfidence.id), await of(doc), await of(open), await of(limited)],
      ["loses", "goes", "goes", "apart", "hidden"],
    );
    assert.equal(stands("EVT-2026-none" as Id<string>), "apart");
  },

  "what names an event that goes with a document rests on it where something else states it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const [gone, apart] = [await heldFrom(w, doc), await event(w)];
    const relate = async (kind: string, attestation: object) =>
      (await wrote(w, relateEvents, { from: apart.id, to: gone.id, kind, attestation } as never)).id as string;
    await relate("answers", await attestedBy(w, doc));
    assert.deepEqual(resting(w, doc), [], "one the document itself states goes with it");
    const said = await relate("answers", testimony("The clerk said so."));
    assert.deepEqual(resting(w, doc), [said]);
    await wrote(w, withdrawEventRelation, { relation: said, reason: "He had not." } as never);
    assert.deepEqual(resting(w, doc), []);
    const vote = await event(w, "vote", "2026-11-01", [gone.id]);
    assert.deepEqual(resting(w, doc), [vote.id]);
    // Found to be one with an event that others attest, it stays with that one.
    await wrote(w, mergeEvents, { keep: apart.id, absorb: gone.id, reason: "One and the same." });
    assert.deepEqual(resting(w, doc), [apart.id, gone.id].toSorted());
  },

  "what a member placed in a stage, gave for skipping one or defined one by rests on the document": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const basis = { statement: "The open meetings act.", cites: whole(document(w)) };
    const law = document(w);
    await wrote(w, declareProgression, { key: "meetings", ...STAGES, basis } as never);
    assert.deepEqual(resting(w, law), []);
    await wrote(w, declareProgression, { key: "hearings", ...STAGES, basis: { ...basis, cites: whole(law) } } as never);
    assert.deepEqual(resting(w, law), ["hearings"]);
    const at = { progression: "meetings", entity: council } as const;
    const [placed, waiver, doc] = [document(w), document(w), document(w)];
    await wrote(w, placeInStage, { ...at, stage: "minutes", item: placed, reason: "It is so." } as never);
    await wrote(w, dischargeStage, {
      ...at,
      stage: "minutes",
      document: whole(waiver),
      reason: "None were due.",
    } as never);
    const held = await heldFrom(w, doc);
    await wrote(w, placeInStage, { ...at, stage: "meeting", item: held.id, reason: "It is so." } as never);
    for (const one of [placed, waiver, doc]) assert.deepEqual(resting(w, one), [council]);
  },
});
