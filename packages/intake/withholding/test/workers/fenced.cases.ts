// That the assistant flagged a place at all: told to whoever may see all that its run had read. To anybody else the place is
// as one that nobody flagged, until a member deals with it. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { flagForRedaction, limitedDocuments, passOverCandidates, type Removal, redactionsOf } from "../../contract.ts";
import { actor, TIPS, type Who, world } from "./world.ts";

const on = (page: number, reason: string): Removal => ({ place: { at: "page", page }, class: "other", reason });

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "a place the assistant flagged is as one never flagged to whoever something is kept from that its run had read":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan.", { limitedTo: [TIPS] });
      // Something is kept from bo that the first run had read, and nothing that the other had.
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          caller !== actor("bo") || by !== actor("assistant");
      const flag = async (who: Who, ...removals: readonly Removal[]) =>
        (await w.done(who, flagForRedaction, { document, removals })).flagged;
      const told = async (who: Who) =>
        (await w.done(who, redactionsOf, { document })).candidates.map(({ candidate, reason }) => [candidate, reason]);
      const passOver = async (who: Who, ...candidates: readonly number[]) =>
        (await w.done(who, passOverCandidates, { document, candidates })).passed;
      const opens = async (who: Who) => {
        const { items } = await w.done(who, limitedDocuments, { document, mine: false, after: null, limit: 9 });
        return items.map(({ tells }) => tells.includes("reasons"));
      };

      assert.equal(await flag("assistant", on(0, "It may be private."), on(1, "It may name her.")), 2);
      const both = [
        [1, "It may be private."],
        [2, "It may name her."],
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [both, []]);
      // Nor is he told that a reason would be seen with the document, or that there was anything to pass over.
      assert.deepEqual([await opens("ann"), await opens("bo")], [[true], [false]]);
      assert.equal(await passOver("bo", 1), 0);

      // What he finds himself stands for him; whoever may see both is told of the place once.
      assert.equal(await flag("bo", on(0, "It names her.")), 1);
      const his = [[3, "It names her."]];
      assert.deepEqual([await told("ann"), await told("bo")], [both, his]);

      // The flag that he isn't told of stops neither another run nor a member who is, so that he learns what they found.
      assert.equal(await flag("another_run", on(1, "A name.")), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [both, [...his, [4, "A name."]]]);
      assert.equal(await flag("ann", on(1, "It names him.")), 1);
      assert.equal(await flag("bo", on(1, "A name.")), 0);
      assert.equal(await flag("assistant", on(1, "")), 0);

      // What a member did with a place is done with each flag on it, and no machine brings it up again.
      assert.equal(await passOver("bo", 3), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [both.slice(1), [[4, "A name."]]]);
      assert.equal(await flag("assistant", on(0, "")), 0);
    },
});
