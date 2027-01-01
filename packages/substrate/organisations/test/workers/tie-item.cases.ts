// What the item about a member's ties says of whether the project has been told: of one tie, and of several.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareTie, discloseTie } from "../../contract.ts";
import { entity, fireOnce, PROJECT_A, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  // canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
  "an item says whether the project was told of the one tie, or of none, some or all of several, the same to an administrator":
    async (s) => {
      const w = await world(s);
      const firm = await entity(w, "institution", "Paving Co");
      w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: false });
      const said = async (code: string, ties: number, told: number) => {
        for (const ctx of [w.ctx.ann, w.ctx.admin]) {
          const reading = await w.items(ctx);
          assert.deepEqual(reading.answered ? reading.items.map(({ detail }) => detail) : reading.failure, [
            { code, values: { member: "ann", ties, told } },
          ]);
        }
      };
      const declared = async (kind: string, capacity: string | null) => {
        const tie = { entity: firm, kind, capacity, note: "In 2019.", attribution: "project" };
        const { line } = await wrote(w, declareTie, tie);
        w.clock.advance(3_600_000);
        await fireOnce(w);
        return line;
      };
      const tell = (tie: string) => wrote(w, discloseTie, { tie, project: PROJECT_A, attribution: "team" });

      const first = await declared("holds", "employee");
      await said("tie_untold", 1, 0);
      const second = await declared("belongs_to", null);
      await said("ties_untold", 2, 0);
      await tell(first);
      await said("ties_some_told", 2, 1);
      await tell(second);
      await said("ties_told", 2, 2);
    },

  "one tie that the project was told of is said as one": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    w.projects.set(PROJECT_A, { entities: [firm], moneyFacts: [], published: false });
    const tie = { entity: firm, kind: "holds", capacity: "employee", note: "In 2019.", attribution: "project" };
    const { line } = await wrote(w, declareTie, tie);
    await wrote(w, discloseTie, { tie: line, project: PROJECT_A, attribution: "team" });
    await fireOnce(w);
    const reading = await w.items(w.ctx.ann);
    assert.deepEqual(reading.answered ? reading.items.map(({ detail }) => detail) : reading.failure, [
      { code: "tie_told", values: { member: "ann", ties: 1, told: 1 } },
    ]);
  },
});
