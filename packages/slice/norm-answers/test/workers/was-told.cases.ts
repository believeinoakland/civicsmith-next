// What a call had been told of a norm by a time: by what counted then, whatever came to count since.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { wasTold } from "../../contract.ts";
import { begun, contract, laid, laying, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a paper that came to count after a time, and that the call may not see, changes nothing of what it was told by then":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const told = async (that: "asked_nothing" | "not_followed", before: ReturnType<typeof at>) =>
        wasTold(answersOf(w), await w.as("bo"), of, that, before);
      const first = at(w.clock.now());
      assert.equal(await told("asked_nothing", first), false, "nothing was noted");
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await w.pass(1000);
      const then = at(w.clock.now());
      assert.deepEqual([await told("asked_nothing", then), await told("not_followed", then)], [true, true]);

      await w.pass(1000);
      const { document: other } = await bring(w, "Signed anew.\n\nThe total price is £72,000.");
      await laid(w, of, "over_limit", await laying(w, other, "signed_contract", 1, [0]));
      await limit(w, other, [DUES]);
      await w.pass(1000);
      const since = at(w.clock.now());
      assert.equal((await read(w, of, "bo")).reads, null);
      assert.deepEqual([await told("asked_nothing", then), await told("not_followed", then)], [true, true]);
      assert.deepEqual([await told("asked_nothing", since), await told("not_followed", since)], [false, false]);
    },
});
