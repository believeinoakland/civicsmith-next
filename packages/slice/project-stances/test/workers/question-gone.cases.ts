// How a question stands that left the record with the AI's words it was raised in: nobody is told that it was there.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { surfaceQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, packageName, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { openToAll, thingsSeen } from "../../contract.ts";
import { stancesOf, world } from "./world.ts";

const AI: Who = { ai: "ann", over: { kind: "record" } };

export const Cases = casesObject({
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a question that went with an AI's words isn't said to be gone, least of all to whoever wasn't told of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.seesRuns = ({ caller }) => caller !== "bo";
    const { document } = await bring(w, "The minutes of the Port Board.\n");
    const from = { instances: [document], why: "" };
    const { question } = await w.done(AI, surfaceQuestion, { question: "Who told Mrs Vole?", about: [], from });
    const seen = async () => {
      const calls = [await w.as("ann"), await w.as("bo")];
      return calls.flatMap((ctx) => thingsSeen(stancesOf(w), ctx, [id(question)]));
    };
    assert.deepEqual(await seen(), ["seen", "withheld"]);
    const { caller: by } = await w.as("ann");
    const went = await w.forgetterOf(packageName("slice-question-keeping"))(
      { by: "RUN-1", from: instantAt(0, "millisecond") },
      { ground: { ground: "unlawful_to_hold" }, by },
    );
    assert.deepEqual(went, { ok: true, value: true });
    assert.deepEqual(await seen(), ["untold", "untold"]);
    assert.equal(openToAll(stancesOf(w), id(question)), false);
  },
});
