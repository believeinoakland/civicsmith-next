// What a call had been told of a norm by a time: by what counted then, whatever came to count since.
import assert from "node:assert/strict";
import { mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { wasTold } from "../../contract.ts";
import { begun, contract, eventAlso, eventOn, laid, laying, read } from "./support.ts";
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

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an event joined to another since it was withdrawn, by who sees both in hidden papers, changes nothing of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £72,000.");
    const twin = { ...of, event: await eventOn(w, other, "2026-03-03") };
    await laid(w, twin, "over_limit", await laying(w, other, "signed_contract", 1, [0]));
    const { document: note } = await bring(w, "The award is of 3 March 2026.", { limitedTo: [DUES] });
    await eventAlso(w, of.event, note, "2026-03-03");
    await limit(w, other, [DUES]);
    await w.pass(1000);
    const then = at(w.clock.now());
    await w.done("bo", withdrawEvent, { event: of.event, reason: "It was never signed." });
    const told = async () => wasTold(answersOf(w), await w.as("bo"), of, "asked_nothing", then);
    assert.equal(await told(), true);

    await w.pass(1000);
    await w.done("ann", mergeEvents, { keep: twin.event, absorb: of.event, reason: "They are one signing." });
    assert.equal(await told(), true);
  },
});
