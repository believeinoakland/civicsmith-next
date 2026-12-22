// Starting guides as a release does.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { listGuides, startGuides } from "../../contract.ts";
import { look, refusedWith, world, write } from "./support.ts";

export const Cases = casesObject({
  // canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
  "guides start over the release's library, which is empty until a guide is approved": async (state) => {
    const w = await world(state);
    const own = await write(w, "ann");
    const every = { purpose: null, document: null, action: null, state: null, after: null, limit: 9 };
    const { items } = await look(w, "bo", listGuides, every);
    assert.deepEqual(
      items.map((one) => one.guide),
      [own],
    );
  },

  "a second start, and one with another package's hold on ops, are refused as providing an op is": async (state) => {
    const w = await world(state, { admitNoOne: true });
    refusedWith(startGuides(w.start), "op_name_taken");
    refusedWith(startGuides({ ...w.start, ops: w.user }), "op_not_owned");
  },
});
