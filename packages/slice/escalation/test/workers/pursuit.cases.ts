import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { breach, open } from "./breaches.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  "a": async (state, env) => {
    const w = world(state, env);
    const one = await breach(w);
    const made = await open(w, one.determination);
    assert.equal(made.stage, "documentation");
    console.log(JSON.stringify(made));
  },
});
