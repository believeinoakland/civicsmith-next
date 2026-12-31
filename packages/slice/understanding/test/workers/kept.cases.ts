// A hypothesis that a member holds or proposes on a question an AI raised: the question stays for it, once the AI's words go.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { questionOf, surfaceQuestion, WORDS_REMOVED } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { packageName, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { proposeHypothesis, readHypothesis } from "../../contract.ts";
import { held, row, world } from "./world.ts";

const AI: Who = { ai: "ann", over: { kind: "record" } };

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  "a question that an AI raised stays with a hypothesis that a member holds or proposes on it once the AI's words go":
    async (state, env) => {
      const w = world(state, env);
      w.here.seesRuns = () => true;
      const { document } = await bring(w, "The Board approved the lease.\n");
      const raised = async (question: string) =>
        (await w.done(AI, surfaceQuestion, { question, about: [], from: { instances: [document], why: "" } })).question;
      const [on, offered, bare] = [
        await raised("Who was paid?"),
        await raised("Who paid?"),
        await raised("Who gained by it?"),
      ];
      const hypothesis = await held(w, on);
      const proposal = {
        question: offered,
        project: null,
        kind: "other",
        statement: "The money went to the clerk.",
        joins: null,
        about: [],
        how: "Two payments follow the vote.",
        from: [{ matter: { record: row(w, "payment") }, contributes: "It was paid the day after." }],
      } as const;
      await w.done("ann", proposeHypothesis, { request: null, proposal });

      const { caller: by } = await w.as("ann");
      const forget = w.forgetterOf(packageName("slice-question-keeping"));
      const went = await forget(
        { by: "RUN-1", from: instantAt(0, "millisecond") },
        { ground: { ground: "unlawful_to_hold" }, by },
      );
      assert.deepEqual(went, { ok: true, value: true });
      const bo = await w.as("bo");
      const words = [on, offered, bare].map((question) => {
        const read = questionOf(inquiriesOf(w), bo, question);
        return read.ok ? read.value.words : read.code;
      });
      assert.deepEqual(words, [WORDS_REMOVED, WORDS_REMOVED, "question_unknown"]);
      const { hypothesis: kept } = await w.done("bo", readHypothesis, { hypothesis, after: null, limit: 50 });
      assert.equal(kept.state, "held");
    },
});
