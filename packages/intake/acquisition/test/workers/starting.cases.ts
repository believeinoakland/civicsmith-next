import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { isOwed } from "../../src/queue.ts";
import { State } from "../../src/state.ts";
import { came, landed, paragraph, searchedIn, world } from "./world.ts";

export const Cases = casesObject({
  "a document released for use has its first reading owed, and a text landed is searched": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "The Board approved the lease.\n", "text/plain");
    assert.equal(isOwed(State.of(w.acquiring), document, "first"), true);
    landed(w, document, [paragraph(0, "The Board approved the lease.")]);
    assert.deepEqual(searchedIn(w.told, document), ["The Board approved the lease."]);
  },
});
