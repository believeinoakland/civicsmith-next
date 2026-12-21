import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { inForceAt, readNorm } from "../../contract.ts";
import { act, norm, value, world } from "./support.ts";

export const Cases = casesObject({
  "smoke": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    const read = value(await act(w, readNorm, { norm: n.id }));
    assert.equal(read.norm.id, n.id);
    const f = value(await act(w, inForceAt, { norm: n.id, instrument: null, path: null, date: "2026-01-01" }));
    assert.equal(f.answer, "undetermined");
    console.log(JSON.stringify(read));
  },
});
