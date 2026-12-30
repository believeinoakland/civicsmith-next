// A limit of a duty that a paper states anew, which not every member may see.
import assert from "node:assert/strict";
import { sayWhetherSame } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE } from "@civicsmith/world";
import { overTheLimit } from "./over-the-limit.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "the papers behind an occurrence can't be told to a member who may not see another state of its limit": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { limit, larger, amount, behind } = await overTheLimit(w);
    const both = [limit.document, larger.document].sort();
    assert.deepEqual([await behind("ann"), await behind("bo")], [both, both]);

    const corrected = await amount("$55,000", [], { limitedTo: [MINE] });
    const facts = [limit.fact, corrected.fact];
    await w.done("ann", sayWhetherSame, { facts, same: true, reason: "The ordinance's one limit, corrected." });
    assert.deepEqual([await behind("ann"), await behind("bo")], [[...both, corrected.document].sort(), null]);
  },
});
