// How a thing that a project's work names stands to who only reads the project it is limited to, held and gone.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { thingsSeen } from "../../contract.ts";
import { stancesOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  "a paper limited to a project is withheld from who only reads it, held or gone, and the project's own question isn't":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Who told her?", { project: MINE }, "ann");
      const { document } = await bring(w, "The Board approved the lease.\n");
      await limit(w, document, [TIPS]);
      const ann = await w.as("ann");
      const reads = { ...ann, sight: { ...ann.sight, readsOnly: [TIPS, MINE] } };
      const seen = () => [ann, reads].map((ctx) => thingsSeen(stancesOf(w), ctx, [question, document]));
      assert.deepEqual(seen(), [
        ["seen", "seen"],
        ["seen", "withheld"],
      ]);
      await w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "Not ours." });
      await w.settle();
      assert.deepEqual(seen(), [
        ["seen", "gone"],
        ["seen", "withheld"],
      ]);
    },
});
