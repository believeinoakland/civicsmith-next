// What `readNorm` answers of a norm, and whom it binds.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readNorm } from "../../contract.ts";
import { act, norm, portion, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:qczjb6 — What members read of a norm
  "readNorm answers the norm with its portions, forces and whom it binds; the assistant reads it too": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    await portion(w, n, "1");
    const read = value(await act(w, readNorm, { norm: n.id }, w.ctx.assistant));
    assert.equal(read.norm.id, n.id);
    assert.deepEqual(
      read.portions.map((one) => one.path),
      ["1"],
    );
    assert.deepEqual(read.forces, []);
    const none = {
      adoptions: [],
      adoptionsRemoved: [],
      impositions: [],
      impositionsRemoved: [],
      reliances: [],
      reliancesRemoved: [],
      outside: [],
      outsideRemoved: [],
      commitmentsRemoved: [],
      benchmarks: [],
    };
    assert.deepEqual(read.whom, { ...none, commitments: { unread: true } });
    refusedWith(await act(w, readNorm, { norm: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, readNorm, { id: n.id }), "arguments_malformed");
  },
});
