// A cover shared with the other projects: read by them, and by nobody who reads beside it whose answer it is.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { concluded, DUES, PAGE, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  "a cover shared is told to whoever can't read who shared it, and no row keeps it": async (state, env) => {
    const w = await world(state, env);
    w.here.covers.set("cy", "Heron");
    const { candidate } = await concluded(w);
    await w.done("bo", C.askToResolve, { project: TIPS, candidate, words: null });
    await w.done("cy", C.askToResolve, { project: DUES, candidate, words: null });
    const share = { cover: true, reach: null };
    await w.done("cy", C.respondToConflict, { project: DUES, candidate, text: "So did we.", share });
    const read = async (who: "ann" | "bo" | "cy", project: typeof TIPS) => {
      const [one] = (await w.done(who, C.conflictResponses, { project, candidate, ...PAGE })).items;
      return [one?.by, one?.cover];
    };
    assert.deepEqual(await read("cy", DUES), ["cy", { name: "Heron" }]);
    assert.deepEqual(await read("bo", TIPS), [null, { name: "Heron" }]);
    // ann takes part in both, and reads in the one who wrote what she reads in the other.
    assert.deepEqual(await read("ann", DUES), ["cy", { name: null }]);
    assert.deepEqual(await read("ann", TIPS), [null, { name: null }]);
    assert.deepEqual(w.keeps("Heron"), []);
    w.here.covers.clear();
    assert.deepEqual(await read("bo", TIPS), [null, { name: null }], "as where a copy was put back without the covers");
  },
});
