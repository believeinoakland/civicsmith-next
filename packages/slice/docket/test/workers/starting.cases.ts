// Starting the docket: what a second one over the same packages is refused with, and that a handle is only one it made.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { world } from "./support.ts";

export const Cases = casesObject({
  "a second docket over the same packages is refused, and nothing answers for a handle none made": async (
    state,
    env,
  ) => {
    let given: C.DocketStart | null = null;
    const w = await world(state, env, {
      first: (start) => {
        given = start;
      },
    });
    assert.ok(given !== null);
    assert.deepEqual(C.startDocket(given), {
      ok: false,
      code: "registration_refused",
      package: "intake/sources",
      packageCode: "inbox_kind_taken",
    });
    assert.throws(() => C.docketMovedAfter({} as C.Docket, null, 1), TypeError);
    assert.deepEqual(C.docketMovedAfter(w.docket, null, 1), { moved: [], next: null });
  },
});
