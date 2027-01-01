// For which member the run worked that raised a question. Ann asked for the run, Bo may see it too, and Cy may not.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { heldQuestion, type RaisedFor, registerRaisedFor } from "../../contract.ts";
import { asked, code, SURFACED, wrote } from "./support.ts";
import { TIPS, world } from "./world.ts";

const ANN = "ann" as Actor;

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "at whose request a question was raised is told whoever may see the run while it stands in the AI's words, and nobody after":
    async (state, env) => {
      const w = await world(state, env);
      const [ann, bo, cy] = [await w.as("ann"), await w.as("bo"), await w.as("cy")];
      const [ai, system] = [await w.as("assistant"), await w.as("scheduler")];
      // It would answer the AI and the scheduler too, so that what they aren't told is withheld by this package.
      const reader: RaisedFor = ({ caller }, run) => (run === "RUN-1" && caller !== "cy" ? { member: ANN } : null);
      registerRaisedFor(w.held, reader);
      assert.throws(() => registerRaisedFor(w.held, reader), TypeError);
      const told = (question: Id<string>) =>
        [ann, bo, cy, ai, system].map((ctx) => {
          const { origin } = w.read(ctx, question);
          return origin.from === "machine" ? origin.askedBy : assert.fail("the machine raised it");
        });
      const [seen, nobody] = [
        ["ann", "ann", null, null, null],
        [null, null, null, null, null],
      ];

      const { id: taken } = asked(w, ai, { surfaced: SURFACED });
      assert.deepEqual(told(taken), seen);
      wrote(w, bo, w.read(bo, taken), "set_aside", { state: "deferred" }, { said: { reason: "Later." } });
      assert.deepEqual(told(taken), seen);
      wrote(w, bo, w.read(bo, taken), "taken_up");
      assert.deepEqual([told(taken), w.read(ann, taken).askedBy], [nobody, "bo"]);

      const { id: reworded } = asked(w, ai, { words: "Who gained by it?", surfaced: SURFACED });
      wrote(w, bo, w.read(bo, reworded), "reworded", { words: "Who was paid?" });
      const { state: stands, askedBy } = w.read(ann, reworded);
      assert.deepEqual([told(reworded), stands, askedBy], [nobody, "surfaced", null]);

      // Of a hidden project's question there is nothing for Cy to see, and once there is, nobody has the name.
      const { id: hidden } = asked(w, ai, { words: "Who signed it?", project: TIPS, surfaced: SURFACED });
      assert.equal(code(heldQuestion(w.held, cy, hidden)), "question_unknown");
      const { origin } = w.read(bo, hidden);
      assert.equal(origin.from === "machine" && origin.askedBy, "ann");
      wrote(w, ann, w.read(ann, hidden), "taken_up", { limitedTo: null });
      assert.deepEqual(told(hidden), nobody);
    },
});
