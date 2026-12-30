// A question that a project draws on while it stands in the words an AI raised it in: kept from the public till a member
// takes it up.
import assert from "node:assert/strict";
import { surfaceQuestion, takeUpQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { drawOn, thinkingOf } from "../../contract.ts";
import { on } from "./support.ts";
import { aboveOf, stancesOf, world } from "./world.ts";

const AI: Who = { ai: "ann", over: { kind: "record" } };

export const Cases = casesObject({
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "a question that a project draws on is opened to the public only once its words are a member's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.seesRuns = () => true;
    const { document } = await bring(w, "The minutes of the Port Board.\n");
    const from = { instances: [document], why: "Vole told the clerk." };
    const { question } = await w.done(AI, surfaceQuestion, { question: "Who told Mrs Vole?", about: [], from });
    await w.done("ann", drawOn, on(question));
    aboveOf(w).opened.set(TIPS, "public");
    const opened = () => thinkingOf(stancesOf(w), TIPS, [], null, 50).items;
    assert.deepEqual(opened(), [{ withheld: "limited_material" }]);
    await w.done("ann", takeUpQuestion, { question, words: null, acknowledged: [] });
    const [first] = opened();
    assert.equal(first !== undefined && "words" in first ? first.words : null, "Who told Mrs Vole?");
  },
});
