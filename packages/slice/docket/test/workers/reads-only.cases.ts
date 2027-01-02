// Who could see a paper that is gone: whoever had joined its project, and nobody who only read it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { seesDocument } from "../../src/held.ts";
import { State } from "../../src/state.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a paper that is gone counts as seen by who joined its project, and not by who only reads it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(w.letter());
    await w.limit(document, [TIPS]);
    const ground = { ground: "confidential" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
    await w.settle();
    const bo = await w.as("bo");
    const reads = { ...bo, sight: { ...bo.sight, readsOnly: [TIPS] } };
    const seen = [bo, reads, await w.as("dee")].map((ctx) => seesDocument(State.of(w.docket), ctx, document));
    assert.deepEqual(seen, [true, false, false]);
  },
});
