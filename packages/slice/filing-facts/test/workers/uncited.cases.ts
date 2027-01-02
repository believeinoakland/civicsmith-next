// What the check of a sentence says of one that cites nothing: that nothing bears it out, and the figure, the day or the
// name in it that something would have to hold.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { checked, sightOnNone } from "../../contract.ts";
import { factsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a sentence of fact that cites nothing is told with the figure it gives, and one that gives none without": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const sight = sightOnNone(factsOf(w), await w.as("ann"));
    const asked = [
      { words: "The board paid $90,000 for it.", as: "fact", cites: [] },
      { words: "Please reopen the matter.", as: "fact", cites: [] },
      { words: "It is unfair that the board paid $90,000 for it.", as: "opinion", cites: [] },
    ] as const;
    const [figure, none, opinion] = await checked(sight, asked, "en");
    assert.deepEqual(
      figure?.faults.map(({ code }) => code),
      ["sentence_unsupported"],
    );
    assert.match(figure?.faults[0]?.said ?? "", /90,000/);
    assert.deepEqual(none?.faults, [{ code: "sentence_unsupported", said: null }]);
    // What an opinion gives is told too; whether a letter's page says so is the letter's to judge.
    assert.deepEqual(
      opinion?.faults.map(({ code }) => code),
      ["sentence_fact_not_cited"],
    );
  },
});
