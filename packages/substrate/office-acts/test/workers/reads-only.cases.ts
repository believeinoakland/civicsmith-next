// Whether what was asked of a limited paper stands for somebody who only reads the project of the run.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForOfficeActs, officeActsWorkStands } from "../../contract.ts";
import { captured, PROJECT_A, used, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "what was asked of a limited paper stands for a run over its project by who joined that, and not by who only reads it":
    async (s) => {
      const w = await world(s);
      const { ann } = w.ctx;
      const { act } = await used(w);
      await wrote(w, askForOfficeActs, { project: PROJECT_A, document: captured(w, true), acts: [act] });
      const held = w.requests[0]?.ask ?? null;
      const reads = { ...ann, sight: { ...ann.sight, readsOnly: [PROJECT_A] } };
      const stands = [ann, reads].map((ctx) => officeActsWorkStands(w.acts, ctx, PROJECT_A, held));
      assert.deepEqual(await Promise.all(stands), [true, false]);
    },
});
