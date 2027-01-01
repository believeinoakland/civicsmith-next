// A proceeding entered twice: withdrawn for the one that stands, listed no more, and standing again once corrected.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  correctProceeding,
  proceedingPutRight,
  proceedings,
  readProceeding,
  registerProceeding,
  withdrawProceeding,
} from "../../contract.ts";
import { act, entity, facetArgs, refusedWith, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
  "a proceeding entered twice is listed once, reads as before, and stands again once corrected": async (s) => {
    const w = await world(s);
    const forum = await entity(w, "institution", "Marlow County Court");
    const [kept, twice, never] = [
      await entity(w, "proceeding", "Harbour Trust v. Port Ellery"),
      await entity(w, "proceeding", "Harbour Trust v. Ellery"),
      await entity(w, "proceeding", "Another"),
    ];
    for (const one of [kept, twice]) await wrote(w, registerProceeding, facetArgs(one, forum));
    const listed = async () => {
      const page = await act(w, proceedings, { forum: null, kind: null, after: null, limit: 10 });
      return value(page).items.map((one) => one.proceeding);
    };
    const before = value(await act(w, readProceeding, { proceeding: twice, at: null }));
    const asked = { proceeding: twice, stands: kept, reason: "It was entered twice." };
    refusedWith(await act(w, withdrawProceeding, { ...asked, stands: twice }), "arguments_malformed");
    refusedWith(await act(w, withdrawProceeding, { ...asked, stands: never }), "proceeding_absent");
    refusedWith(await act(w, withdrawProceeding, { ...asked, reason: " " }), "text_malformed");
    const { withdrawn, also } = await wrote(w, withdrawProceeding, asked);
    assert.deepEqual([withdrawn?.stands, withdrawn?.by, withdrawn?.reason, also], [kept, "ann", asked.reason, []]);
    assert.deepEqual(await listed(), [kept]);
    assert.deepEqual(value(await act(w, readProceeding, { proceeding: twice, at: null })), before);
    const told = async (proceeding: string) => value(await act(w, proceedingPutRight, { proceeding }));
    assert.deepEqual(await told(kept), { withdrawn: null, also: [twice] });
    refusedWith(await act(w, withdrawProceeding, asked), "proceeding_withdrawn");
    const back = { ...asked, proceeding: kept, stands: twice };
    refusedWith(await act(w, withdrawProceeding, back), "proceeding_withdrawn");

    await wrote(w, correctProceeding, { ...facetArgs(twice, forum), reason: "They are two suits." });
    assert.deepEqual(await listed(), [kept, twice]);
    assert.deepEqual(
      [await told(kept), await told(twice)],
      [1, 2].map(() => ({ withdrawn: null, also: [] })),
    );
  },
});
