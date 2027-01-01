// What a member made themselves: nobody issued it, so nobody is asked who did.
import assert from "node:assert/strict";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { PROVENANCE_PACKAGE, recordReceipt } from "@civicsmith/kernel-provenance";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { FEED_ITEMS, readTask } from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const MADE = {
  madeAt: "2020-01-01T12:00:00.000Z" as Instant,
  deviceOrSetting: "my phone's camera",
  attestation: "I took this, and changed nothing in it.",
};
const asked = async (w: FeedWorld) =>
  (await w.ofKind("ann", FEED_ITEMS.authorityUndetermined)).map(({ id }) => id.slice(id.indexOf(":") + 1));

export const Cases = casesObject({
  // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
  // canon:q9dbj2 — A capture whose authority is undetermined creates a task automatically, at the moment of capture, through a queue
  "what a member made asks nobody who issued it, and what they were handed does, also once they say they made the same":
    async (state, env) => {
      const w = world(state, env);
      await bring(w, "Seen from the pier.\n", { arrival: { came: "in_person", custody: "only me", ...MADE } });
      assert.deepEqual(await asked(w), []);

      const where = { custody: "only me" };
      const { document, bytes } = await bring(w, "The lease.\n", {
        arrival: { came: "given", from: "a clerk", where },
      });
      const tasks = await asked(w);
      assert.equal(tasks.length, 1);
      await w.pass(HOUR);
      const ann = await w.as("ann");
      value(
        transact(
          w.holds(PROVENANCE_PACKAGE).store,
          { producedBy: { component: PROVENANCE_PACKAGE.name, version: "1" }, actor: ann.caller },
          (tx) =>
            recordReceipt(provenanceOf(w), tx, ann, sha256(bytes), document, "document", {
              route: "in_person",
              locator: { locator: "in_hand", custody: "only me" },
              ...MADE,
            }),
        ),
      );
      await w.settle();
      assert.deepEqual(await asked(w), tasks);
      assert.deepEqual(
        (await w.done("ann", readTask, { task: tasks[0] ?? "" })).history.map(({ did }) => did),
        ["made", "routed"],
      );
    },
});
