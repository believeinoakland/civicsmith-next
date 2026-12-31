// A question that a project draws on while it stands in the words an AI raised it in: kept from the public till a member
// takes it up.
import assert from "node:assert/strict";
import { surfaceQuestion, takeUpQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { drawOn, thingsSeen, thinkingOf } from "../../contract.ts";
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

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a question in an AI's words is withheld from whoever may not see all that its run had read, until a member takes it up":
    async (state, env) => {
      const w = world(state, env);
      w.here.seesRuns = ({ caller }) => caller !== "bo";
      const { document } = await bring(w, "The minutes of the Port Board.\n");
      const from = { instances: [document], why: "" };
      const { question } = await w.done(AI, surfaceQuestion, { question: "Who told Mrs Vole?", about: [], from });
      const seen = async (who: Who) => thingsSeen(stancesOf(w), await w.as(who), [id(question), id(document)]);
      assert.deepEqual(
        [await seen("ann"), await seen("bo")],
        [
          ["seen", "seen"],
          ["withheld", "seen"],
        ],
      );
      await w.done("ann", takeUpQuestion, { question, words: null, acknowledged: [] });
      assert.deepEqual(await seen("bo"), ["seen", "seen"]);
    },
});
