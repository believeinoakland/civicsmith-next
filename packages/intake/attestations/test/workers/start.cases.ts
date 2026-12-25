// Starting this package, and what its ops take from outside.
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { registry } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ATTESTATIONS_PACKAGE, startAttestations, teamKeys } from "../../contract.ts";
import { type CallerName, refusedWith, SIGNING_KEY, value, world } from "./support.ts";

export const Cases = casesObject({
  "it registers its consumer, and is refused where its ops or its consumer cannot be registered": async (state) => {
    const w = await world(state);
    assert.deepEqual(
      registry(w.scheduler)
        .filter(({ owner }) => owner === ATTESTATIONS_PACKAGE.name)
        .map(({ name, scope }) => [String(name), scope]),
      [["attest-captures", "corpus"]],
    );
    const ops = value(bindOpsPackage(createOps(w.clock), ATTESTATIONS_PACKAGE));
    refusedWith(startAttestations({ ...w.start, ops }), "consumer_unregistered", { schedulerCode: "registry_closed" });
    refusedWith(startAttestations({ ...w.start, ops }), "op_name_taken");
    assert.throws(() => teamKeys({} as never), TypeError);
  },

  "a handle shows nothing of the signing key": async (state) => {
    const w = await world(state, { signingKey: SIGNING_KEY });
    const shown = inspect(w.attesting, { showHidden: true, depth: 1 });
    assert.ok(!shown.includes(SIGNING_KEY));
  },

  "an op takes its arguments by their types and nothing more or less": async (state) => {
    const w = await world(state);
    for (const [who, op, args] of [
      ["ann", "archive_saving", { on: true }],
      ["adm", "set_archive_saving", { on: "no" }],
      ["ann", "request_timestamp", { capture: 7 }],
      ["ann", "request_archive_save", {}],
      ["ann", "capture_attestations", { capture: "x", document: "y" }],
    ] as const satisfies readonly (readonly [CallerName, string, unknown])[])
      assert.equal(await w.atDoor(who, op, args), "arguments_malformed", `${op} ${JSON.stringify(args)}`);
    assert.equal(await w.atDoor("adm", "set_archive_saving", { on: true }), "accepted");
  },
});
