// Whether what was chosen for a run over a project stands for somebody who only reads that project.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { analysisWorkStands, askForAnalysis } from "../../contract.ts";
import { captured, PROJECT_A, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "what was chosen of a limited paper stands for a run over its project by who joined that, and not by who only reads it":
    async (s) => {
      const w = await world(s);
      const { ann } = w.ctx;
      const chosen = { tables: [], documents: [captured(w, true)], facts: [], calculations: [] };
      const ask = { recipe: { question: "What was spent on the ports?", ...chosen } };
      await wrote(w, askForAnalysis, { project: PROJECT_A, ask });
      const held = w.requests.at(-1)?.ask;
      const reads = { ...ann, sight: { ...ann.sight, readsOnly: [PROJECT_A] } };
      const stands = [ann, reads].map((ctx) => analysisWorkStands(w.proposals, ctx, PROJECT_A, held));
      assert.deepEqual(await Promise.all(stands), [true, false]);
    },
});
