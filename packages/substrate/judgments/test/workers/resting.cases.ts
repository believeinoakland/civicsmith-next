// What of proceedings rests on a document that is about to be limited to some projects.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { correctProceeding, proceedingsResting, registerProceeding } from "../../contract.ts";
import { captured, entity, facetArgs, page, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a proceeding rests on the document its caption now stands in, not on one it was corrected from": async (s) => {
    const w = await world(s);
    const [first, second] = [captured(w), captured(w)];
    const forum = await entity(w, "institution", "Marlow County Court");
    const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
    await wrote(w, registerProceeding, facetArgs(held, forum, { caption: page(first, 0) }));
    const bare = await entity(w, "proceeding", "Port Ellery v. Harbour Trust");
    await wrote(w, registerProceeding, facetArgs(bare, forum, { caption: null }));
    const resting = proceedingsResting(w.judgments);
    assert.deepEqual([resting([first]), resting([second]), resting([])], [[held], [], []]);
    await wrote(w, correctProceeding, facetArgs(held, forum, { caption: page(second, 0), reason: "The other copy." }));
    assert.deepEqual([resting([first]), resting([first, second])], [[], [held]]);
  },
});
