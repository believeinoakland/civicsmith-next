// What a member decides of a candidate where its two sides stand, and what that makes of the marks beside each side.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DIFFERS, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:034d87 — Duty, in a contradiction
  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  "two claims of the team's that a member says conflict are a duty, marked on both, that nobody can dismiss": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const shown = await w.shown(candidate);
    assert.equal(shown.weight, "duty");
    assert.equal(shown.state, "open");
    assert.deepEqual([shown.a.words, shown.b.words].sort(), [one.claim, other.claim].sort());
    assert.equal(shown.joined, null);
    for (const side of [one.side, other.side])
      assert.deepEqual(await w.marks(side), [{ candidate, mark: "in_tension" }]);
    assert.equal(
      await w.refused("ann", C.dismissLead, { candidate, as: "not_same_matter", words: null }),
      "not_a_lead",
    );
  },
});
void [DIFFERS, TIPS];
