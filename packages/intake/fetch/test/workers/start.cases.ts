// Starting fetch, and what its ops take from outside.
import assert from "node:assert/strict";
import { registry } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import { fallbackFigures, startFetch } from "../../contract.ts";
import { type CallerName, refusedWith, world } from "./support.ts";

export const Cases = casesObject({
  "it registers no consumer, and is refused where its ops cannot be provided": async (state) => {
    const w = await world(state);
    assert.deepEqual(registry(w.scheduler), []);
    refusedWith(startFetch(w.start), "op_name_taken");
    assert.throws(() => fallbackFigures({} as never), TypeError);
  },

  "an op takes its arguments by their types and nothing more or less": async (state) => {
    const w = await world(state);
    for (const [who, op, args] of [
      ["ann", "host_paces", { host: "x" }],
      ["ann", "host_paces", null],
      ["operator", "set_host_appetite", { host: "records.example.gov" }],
      ["operator", "set_host_appetite", { host: "records.example.gov", perMinute: "12" }],
      ["operator", "set_host_appetite", { host: 7, perMinute: 12 }],
    ] as const satisfies readonly (readonly [CallerName, string, unknown])[])
      assert.equal(await w.atDoor(who, op, args), "arguments_malformed", `${op} ${JSON.stringify(args)}`);
    const args = { host: "records.example.gov", perMinute: null };
    assert.equal(await w.atDoor("operator", "set_host_appetite", args), "accepted");
  },
});
