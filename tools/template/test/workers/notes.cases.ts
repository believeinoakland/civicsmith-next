import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { note, writeNote } from "../../contract.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  "a member's note on a document is read by whoever is in its project, and unknown to others": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, "The Board approved the lease.\n");
    const written = await w.done("ann", writeNote, { document, project: TIPS, words: "Was it put to a vote?" });
    assert.equal((await w.done("bo", note, written)).words, "Was it put to a vote?");
    assert.equal(await w.refused("dee", note, written), "note_unknown");
  },
});
