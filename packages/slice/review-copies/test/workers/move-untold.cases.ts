// What a copy says of a finding that moved by what its readers may not be told of: nothing, to them and to its owners.
import assert from "node:assert/strict";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { world } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a finding that moved by what its readers may not be told of is named to nobody, and is once it moves otherwise":
    async (state, env) => {
      const w = await world(state, env);
      const question = await w.question("Was it leased?");
      const reword = async (words: string) => {
        const { seen } = await w.readQuestion(question);
        const given = { question, seen, words, reason: "Plainer.", acknowledged: [], drafted: null };
        await w.done("ann", rewordQuestion, given);
        await w.settle();
      };
      const draft = await w.start();
      await w.write(draft, { findings: [{ role: "relied_on", question }] });
      const link = await w.link(draft);
      await w.settle();
      const moved = async () => {
        const { drawn } = (await w.done("stranger", C.openReviewCopy, link)).copy;
        return drawn.drawn ? drawn.moved : drawn.why;
      };
      w.composing.untold.add(String(question));
      await reword("Was the harbor leased?");
      assert.deepEqual([await moved(), await w.items("bo")], [[], []]);
      w.composing.untold.clear();
      await reword("Did they lease the harbor?");
      assert.deepEqual(await moved(), ["f0"]);
      assert.equal((await w.items("bo")).length, 1);
    },
});
