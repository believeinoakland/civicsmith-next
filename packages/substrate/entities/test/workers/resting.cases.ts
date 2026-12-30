// What of the registry rests on a document that is about to be limited to some projects.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addIdentifier,
  declareRelation,
  entitiesResting,
  reportWrongResolution,
  resolve,
  testify,
  withdrawIdentifier,
  withdrawRelation,
} from "../../contract.ts";
import { act, doc, entity, onPage, ref, value, type World, world } from "./support.ts";

const DOC = "DOC-2026-0001";
const OTHER = "DOC-2026-0002";
const resting = (w: World, ...documents: string[]) => entitiesResting(w.entities)(documents.map(doc));

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a declared relation and an identifier rest on the document they cite, until they are withdrawn": async (s) => {
    const w = await world(s);
    const [person, body] = [await entity(w, "person", "Pat Lee"), await entity(w, "body", "Port Commission")];
    const relate = async (cites: unknown) =>
      value(await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites }))
        .written.relation;
    const relation = await relate(onPage(DOC, 0));
    await relate(null);
    const numbered = { entity: person, space: "vendor", value: "V-000012" };
    value(await act(w, addIdentifier, { ...numbered, valid: null, basis: onPage(DOC, 1) }));
    assert.deepEqual(resting(w, DOC), [person, relation]);
    assert.deepEqual(resting(w, OTHER, DOC), [person, relation], "each told once");
    assert.deepEqual([resting(w, OTHER), resting(w)], [[], []]);
    value(await act(w, withdrawRelation, { relation, reason: "Not so." }));
    assert.deepEqual(resting(w, DOC), [person]);
    value(await act(w, withdrawIdentifier, { ...numbered, reason: "Misread." }));
    assert.deepEqual(resting(w, DOC), []);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what a document's own references name goes with it, a member's testimony and report of one too": async (s) => {
    const w = await world(s);
    const person = await entity(w, "person", "Pat Lee");
    value(await act(w, resolve, { document: DOC, references: [ref(DOC, "Pat Lee")] }));
    const reference = ref(DOC, "the chair");
    value(await act(w, testify, { document: DOC, reference, entity: person, basis: "I was there" }));
    value(
      await act(w, reportWrongResolution, {
        document: DOC,
        reference: ref(DOC, "Pat Lee"),
        entity: person,
        reason: "Another of the name.",
      }),
    );
    assert.deepEqual(resting(w, DOC), []);
  },
});
