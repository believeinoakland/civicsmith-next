// A question that an AI raised and a member links to a reply: it stays with the link, once the AI's words for it go.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { questionOf, surfaceQuestion, WORDS_REMOVED } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { packageName, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { entryOf, linkArisen } from "../../contract.ts";
import { actionsOf, received, started, world } from "./world.ts";

const AI: Who = { ai: "ann", over: { kind: "record" } };

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
  "a question that an AI raised stays with the reply a member links it to once the AI's words go": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.seesRuns = () => true;
    const { document } = await bring(w, "The Board approved the lease.\n");
    const raised = async (question: string) =>
      (await w.done(AI, surfaceQuestion, { question, about: [], from: { instances: [document], why: "" } })).question;
    const [linked, bare] = [await raised("Was the refusal lawful?"), await raised("Who gained by it?")];
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    const { entry } = await received(w, action);
    await w.done("ann", linkArisen, { entry, arisen: { question: linked } });
    // Bo sees the reply, and isn't told that a question arose from it which stands in words that he may not be told.
    w.here.seesRuns = ({ caller }) => caller !== "bo";
    const his = entryOf(actionsOf(w), await w.as("bo"), entry);
    assert.deepEqual(his.ok ? his.value.arisen : his.code, []);

    const { caller: by } = await w.as("ann");
    const forget = w.forgetterOf(packageName("slice-question-keeping"));
    const went = await forget(
      { by: "RUN-1", from: instantAt(0, "millisecond") },
      { ground: { ground: "unlawful_to_hold" }, by },
    );
    assert.deepEqual(went, { ok: true, value: true });
    const ann = await w.as("ann");
    const words = [linked, bare].map((question) => {
      const read = questionOf(inquiriesOf(w), ann, question);
      return read.ok ? read.value.words : read.code;
    });
    assert.deepEqual(words, [WORDS_REMOVED, "question_unknown"]);
    const kept = entryOf(actionsOf(w), ann, entry);
    assert.deepEqual(kept.ok ? kept.value.arisen : kept.code, [{ question: linked }]);
  },
});
