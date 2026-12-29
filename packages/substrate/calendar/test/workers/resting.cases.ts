// Limiting a document afterward: what a member placed, excused or based a definition on that rests on it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, dischargeStage, placeInStage, stagesResting, takeOutOfStage } from "../../contract.ts";
import { datedFact, document, entity, onPage, PROJECT_A, type World, whole, world, wrote } from "./support.ts";

const limited = (...documents: string[]) => ({
  documents: documents as unknown as Id<string>[],
  within: [PROJECT_A],
  projects: [PROJECT_A],
});

/** What calendar says rests on the documents from outside project A, in the order of the ids. */
function resting(w: World, ...documents: string[]): readonly string[] | null {
  const asked = limited(...documents);
  const told = stagesResting(w.calendar)(asked.documents, asked.within, asked.projects);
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

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
    await wrote(w, takeOutOfStage, { progression: "meetings", entity: first, stage: "minutes", item: placed, reason });
    assert.deepEqual(resting(w, placed), [], "one taken out again rests there no more");
    assert.deepEqual(resting(w, attesting), [second]);
    assert.deepEqual(resting(w, excuse), [first, third].sort());
    assert.deepEqual(resting(w, charter), ["meetings"]);
  },
});
