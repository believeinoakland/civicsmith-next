// What is told of a determination whose edition was withdrawn, and that so rests on the newest by itself.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { placed } from "@civicsmith/world/editions";
import { begun, determined, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  "one that moved by itself to the newest edition is told of a newer one only where that has the finding otherwise":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, found, edition } = await begun(w);
      const id = await determined(w, { ...of, norms: [its] });
      await found.publish({ of: edition.case });
      const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
      await placed(w, edition, withdrawal, null);
      const told = async () => {
        const { standing, stirred, rests } = await seenBy(w, id);
        return [standing.is, stirred, rests.map((one) => (one.from === "published" ? one.at.edition : one.from))];
      };
      assert.deepEqual(await told(), ["live", [], [2]]);
      await found.publish({ of: edition.case });
      assert.deepEqual(await told(), ["live", [], [3]]);
      await found.publish({ of: edition.case }, "It was put to a vote after all");
      assert.deepEqual(await told(), ["live", ["newer_edition_otherwise"], [3]]);
    },
});
