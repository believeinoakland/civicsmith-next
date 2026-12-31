// A question that an AI raised and a member plans for: it stays with the plan, once the AI's words for it go.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { questionOf, surfaceQuestion, WORDS_REMOVED } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { packageName, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { opened, reads, world } from "./world.ts";

const AI: Who = { ai: "ann", over: { kind: "record" } };

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  "a question that an AI raised stays with a plan about it once the AI's words go, though no project draws on it":
    async (state, env) => {
      const w = world(state, env);
      w.here.seesRuns = () => true;
      const { document } = await bring(w, "The Board approved the lease.\n");
      const raised = async (question: string) =>
        (await w.done(AI, surfaceQuestion, { question, about: [], from: { instances: [document], why: "" } })).question;
      const [planned, bare] = [await raised("Was the lease let in private?"), await raised("Who gained by it?")];
      const { plan } = await opened(w, "ann", { project: null, title: "The lease", question: planned });

      const { caller: by } = await w.as("ann");
      const forget = w.forgetterOf(packageName("slice-question-keeping"));
      const went = await forget(
        { by: "RUN-1", from: instantAt(0, "millisecond") },
        { ground: { ground: "unlawful_to_hold" }, by },
      );
      assert.deepEqual(went, { ok: true, value: true });
      const ann = await w.as("ann");
      const words = [planned, bare].map((question) => {
        const read = questionOf(inquiriesOf(w), ann, question);
        return read.ok ? read.value.words : read.code;
      });
      assert.deepEqual(words, [WORDS_REMOVED, "question_unknown"]);
      const [matter] = (await reads(w, plan)).about;
      assert.ok(matter !== undefined && "question" in matter.about && matter.about.question === planned);
    },
});
