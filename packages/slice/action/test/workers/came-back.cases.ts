// What came back to a records request is a fact, whatever stages the place's law names.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { code, fields, receive, received, send, started, world } from "./world.ts";

export const Cases = casesObject({
  // canon:1j8n2m — A records request and its reply are one round trip
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a reply that brought records is recorded under a law that names no such stage, and only a request takes one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { action } = await started(w, office);
    // The place's law names a denial, and no records brought.
    const reply = await received(w, action, { stage: "production" });
    assert.deepEqual([reply.stage, reply.stageInLaw], ["production", false]);
    assert.equal(code(await send(w, action, { stage: "fee_waiver_request" })), "stage_refused");
    const letter = await started(w, office, { kind: "recognition_letter" });
    const refused = await receive(w, letter.action, { stage: "denial" });
    assert.deepEqual([code(refused), ...fields(refused)], ["stage_refused", "stage"]);
  },
});
