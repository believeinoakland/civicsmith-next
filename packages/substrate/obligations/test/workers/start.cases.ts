// Starting obligations, and a first obligation declared and read.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readObligation } from "../../contract.ts";
import { declared, entity, fields, looked, norm, world } from "./support.ts";

export const Cases = casesObject({
  "an obligation is declared and read": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const id = await declared(w, fields(clerk, n));
    const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
    assert.equal(read.id, id);
  },
});
