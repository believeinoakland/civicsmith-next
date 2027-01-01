// What is wanted of a draft once a document that its finding cites was removed for good.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { composed, drafted, finding, wants } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "of a document removed for good the finding is to be cited again, and nobody is sent to another owner": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "The Board approved the lease.");
    const question = await finding(w, [document]);
    const draft = await drafted(w, [question], [document]);
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    });
    await w.settle();
    const made = await composed(w, draft);
    const again = made.wants.filter((one) => one.want === "cited_again");
    assert.deepEqual(
      again.map(({ finding: of, leg }) => [of, leg]),
      [[question, 0]],
    );
    assert.ok(!wants(made).includes("in_your_sight"));
  },
});
