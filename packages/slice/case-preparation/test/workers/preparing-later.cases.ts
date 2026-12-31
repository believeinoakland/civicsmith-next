// A case checked, and prepared a while later: time that goes by, between the two and while each is worked out, moves nothing.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINUTE, SECOND, TIPS } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { check, pause, ready } from "./support.ts";
import { slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:343836 — A write over a stale base is never silently applied
  // canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
  "an owner prepares later what they were shown, where nothing but the time has moved": async (state, env) => {
    const w = world(state, env);
    const { draft } = await ready(w);
    // Each time that the case is composed takes a while.
    const slots = slotsOf(w);
    const read = Object.getOwnPropertyDescriptor(slots, "outward");
    Object.defineProperty(slots, "outward", {
      configurable: true,
      get: () => {
        w.clock.advance(SECOND);
        return read?.value;
      },
    });
    const { over, ready: isReady } = await check(w, draft);
    assert.equal(isReady, true);
    await pause();
    w.clock.advance(MINUTE);
    assert.equal((await check(w, draft)).over, over);
    await pause();
    w.clock.advance(MINUTE);
    const act = { project: TIPS, draft, opens: "closed", noUndeclaredTie: true, over: over as string } as const;
    assert.deepEqual((await w.done("ann", C.prepareCase, act)).state, { is: "held" });
  },
});
