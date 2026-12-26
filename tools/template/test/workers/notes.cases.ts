import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { arm } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { NOTES_PACKAGE, note, writeNote } from "../../contract.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  "a member's note on a document is read by whoever is in its project, and unknown to others": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, "The Board approved the lease.\n");
    const written = await w.done("ann", writeNote, { document, project: TIPS, words: "Was it put to a vote?" });
    assert.equal((await w.done("bo", note, written)).words, "Was it put to a vote?");
    assert.equal(await w.refused("dee", note, written), "note_unknown");
  },

  // canon:gcrkad — A consumer whose wake does not advance and is already past is held
  "notes a litigation hold keeps wait for its end without the alarm firing on, and keep no other waiting": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gone = async (words: string) => {
      const { document } = await bring(w, `${words}\n`);
      await w.done("ann", writeNote, { document, project: null, words });
      await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "It is sealed." });
      return document;
    };
    w.here.hold = await gone("Kept by the hold.");
    await gone("Free to go.");
    await w.settle(5);
    const next = await arm(w.holds(NOTES_PACKAGE).scheduler);
    assert.ok(next !== null && Date.parse(next) > w.clock.now(), "the alarm is set for an instant to come");
    assert.deepEqual([w.keeps(NOTES_PACKAGE, "Kept by").length, w.keeps(NOTES_PACKAGE, "Free to")], [1, []]);
    w.here.hold = false;
    await w.pass(DAY);
    assert.deepEqual(w.keeps(NOTES_PACKAGE, "Kept by"), []);
  },
});
