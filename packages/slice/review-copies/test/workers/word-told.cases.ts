// Which word of a draft is in nothing it cites, as each reader of its copy is told it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { LEAVES, says, TIPS, world } from "./support.ts";

const nowhere = {
  ...{ finding: null, leg: null, material: null, calculation: null, determination: null, outcome: null },
  ...{ axis: null, exclusion: null, contradiction: null, part: null, sentence: null, hour: null },
} as const;

export const Cases = casesObject({
  // canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "the word that nothing cited has is told of a sentence to members alone, and of an outcome to no reader of a copy":
    async (state, env) => {
      const w = await world(state, env);
      const sentence = { ...nowhere, check: "sentence_fact_not_cited", part: "account", sentence: 0 } as const;
      const outcome = { ...nowhere, check: "sentence_fact_not_cited", outcome: 0 } as const;
      w.composing.missing = [
        { ...sentence, said: "Banks", told: "readers" },
        { ...outcome, said: "Banks", told: "readers" },
      ];
      const draft = await w.start();
      const told = { is: "by_title", title: "the clerk" } as const;
      const people = [{ key: null, name: "Tom Banks", told, basis: "act", beside: null, cites: [] }];
      await w.write(draft, { people, account: [says("The lease was signed by Banks.", { as: "fact" })] });
      for (const who of ["ann", "bo"] as const)
        assert.deepEqual(
          (await w.copy(draft, who)).copy.missing,
          { judged: "whole", missing: [{ ...sentence, said: "Banks" }, outcome], more: false },
          who,
        );
      const outside = (await w.done("stranger", C.openReviewCopy, await w.link(draft))).copy;
      assert.deepEqual(outside.missing, { judged: "whole", missing: [sentence, outcome], more: false });
      assert.equal(JSON.stringify(outside).includes("Banks"), false);
      // The file says what a reader outside is told, whoever saves it.
      const saved = await w.done("ann", C.exportReviewCopy, { project: TIPS, draft, credit: null, told: LEAVES });
      assert.deepEqual(saved.file.copy.missing, outside.missing);
      assert.equal(saved.text.includes("Banks"), false);
    },
});
