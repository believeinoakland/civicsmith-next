// Who could see a paper that is gone, of which a look tells: whoever had joined its project, and nobody who only read it.
import assert from "node:assert/strict";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { documentSight, State } from "../../src/state.ts";
import { handed, TIPS, world } from "./world.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a paper that is gone counts as seen by who joined its project, and not by who only reads it": async (state, env) => {
    const w = world(state, env);
    w.fill();
    for (const who of ["ann", "bo"]) keepBrowser(w.fetching, await w.as(who));
    const document = await handed(w, "bo", null, "The register, in confidence.", [TIPS]);
    const ground = { ground: "confidential" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
    await w.settle();
    const bo = await w.as("bo");
    const reads = { ...bo, sight: { ...bo.sight, readsOnly: [TIPS] } };
    const seen = [bo, reads, await w.as("dee")].map((ctx) => documentSight(State.of(w.readings), ctx)(document));
    assert.deepEqual(seen, [true, false, false]);
  },
});
