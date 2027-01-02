// That the assistant flagged a place at all: told to whoever may see all that its run had read. To anybody else the place is
// as one that nobody flagged, until a member deals with it. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { flagForRedaction, limitedDocuments, passOverCandidates, type Removal, redactionsOf } from "../../contract.ts";
import { TIPS, type Who, world } from "./world.ts";

const on = (page: number, reason: string): Removal => ({ place: { at: "page", page }, class: "other", reason });

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "a place the assistant flagged is as one never flagged to whoever something is kept from that its run had read":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan.", { limitedTo: [TIPS] });
      const blind = new Set<Who>(["bo"]);
      w.reads.seen =
        ({ caller }) =>
        () =>
          ![...blind].some((who) => who === (caller as string));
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
      assert.deepEqual([await told("ann"), await told("bo")], [both, [[3, "It names her."]]]);

      // A run that isn't told of a place flags it anew, and is not stopped by what nobody covering it was shown.
      blind.add("assistant");
      assert.equal(await flag("assistant", on(1, "A name.")), 1);
      assert.deepEqual(await told("ann"), both);

      // What a member did with a place is done with each flag on it, and no machine brings it up again.
      assert.equal(await passOver("bo", 3), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [both.slice(1), []]);
      assert.equal(await flag("assistant", on(0, "")), 0);
    },
});
