// Limiting a document afterward: which norms rest on it outside the projects it is to be limited to.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  normsResting,
  recordForce,
  recordKnownThrough,
  roleKinds,
  withdrawFact,
  writeRelation,
} from "../../contract.ts";
import {
  attestedEvent,
  captured,
  event,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  released,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** What the core says rests on the document from outside Ann's project, in the order of the ids. */
function resting(w: World, doc: string): readonly string[] | null {
  const told = normsResting(w.norms)([doc as Id<string>], [PROJECT_A], [PROJECT_A]);
  return told === null ? null : [...new Set<string>(told)].sort();
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a norm seen outside the projects rests on a document its text, a bound or its detail names": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const enacted = await attestedEvent(w, doc);
    const byText = await norm(w, {}, doc);
    const byBound = await norm(w, { period: { start: UNSTATED, end: on("2030-01-01", page(doc, 0)) } });
    const byEvent = await norm(w, { period: { start: { stated: true, event: enacted.id }, end: UNSTATED } });
    const byDetail = await norm(w, { kind: "policy", citation: "HSO 4/21", detail: { lone: page(doc, 1) } });
    const byItsEvent = await norm(w, { kind: "policy", citation: "HSO 4/22", detail: { when: enacted.id } });
    await norm(w);
    assert.deepEqual(resting(w, doc), [byText, byBound, byEvent, byDetail, byItsEvent].map((one) => one.id).sort());
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a norm rests on a document by a fact recorded of it, by its row or its detail, until the fact is withdrawn": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const text = captured(w);
    const reason = "The clerk's page says so.";
    const known = await norm(w, {}, text);
    const through = await wrote(w, recordKnownThrough, {
      norm: known.id,
      through: "2026-12-01",
      source: whole(doc),
      reason,
    });
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, text);
    await portion(w, policy, "3");
    const force = await wrote(w, recordForce, {
      norm: policy.id,
      path: "3",
      force: "requires",
      cites: whole(text),
      detail: { list: [page(doc, 1)] },
      reason,
    });
    assert.deepEqual(resting(w, doc), [known.id, policy.id].sort());
    await wrote(w, withdrawFact, { fact: through.id, reason: "Read wrongly." });
    assert.deepEqual(resting(w, doc), [policy.id]);
    await wrote(w, withdrawFact, { fact: force.id, reason: "Read wrongly." });
    assert.deepEqual(resting(w, doc), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a policy kept to the projects leaves nothing behind, and one released to the team does": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    await norm(w, { kind: "policy", citation: "HSO 4/20", restrictedTo: [PROJECT_A] }, doc);
    assert.deepEqual(resting(w, doc), []);
    const open = await released(w, whole(doc));
    assert.deepEqual(resting(w, doc), [open.id]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a fact nobody outside the projects sees, for an event it names, leaves nothing behind": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const text = captured(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, text);
    const law = await norm(w);
    const carriesOut = async (event: string) =>
      value(
        await writeRelation(w.layers.policies, w.ctx.ann, {
          kind: roleKinds(w.norms).implements as never,
          from: { norm: policy.id, path: null },
          to: { norm: law.id, path: null },
          cites: whole(text),
          effective: { event: event as never },
          detail: { lone: whole(doc) } as never,
          reason: "It says so.",
          proposal: null,
        }),
      );
    await carriesOut((await hiddenEvent(w)).id);
    assert.deepEqual(resting(w, doc), []);
    await carriesOut((await event(w)).id);
    assert.deepEqual(resting(w, doc), [policy.id]);
  },
});
