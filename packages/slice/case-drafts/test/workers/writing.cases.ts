import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DUES, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  "a draft is started": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    const { items } = await w.done("bo", C.drafts, { project: TIPS, after: null, limit: 10 });
    assert.deepEqual(
      items.map((one) => one.draft),
      [draft],
    );
    assert.equal(await w.refused("bo", C.drafts, { project: DUES, after: null, limit: 10 }), "project_unknown");
  },
});
