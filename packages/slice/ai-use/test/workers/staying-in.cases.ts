// What no longer leaves once an administrator stops the sharing of counts.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { shareCounts, stopSharingCounts } from "../../contract.ts";
import { DAY, world } from "./support.ts";

export const Cases = casesObject({
  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "counts that waited to be sent as sharing was stopped are never sent, nor once it is begun again": async (state) => {
    const w = await world(state);
    await w.account(w.fay, { kind: "own" });
    await w.done(w.fay, shareCounts, {});
    await w.used(w.fay, "fay");
    w.service.receives = false;
    await w.fire(DAY);
    assert.deepEqual(await w.done(await w.signedIn("fay"), stopSharingCounts, {}), { on: false });
    w.service.receives = true;
    await w.fire(DAY);
    assert.deepEqual(w.sent, []);
    assert.deepEqual(await w.done(await w.signedIn("fay"), shareCounts, {}), { on: true });
    await w.fire(DAY);
    assert.deepEqual(w.sent, []);
  },
});
