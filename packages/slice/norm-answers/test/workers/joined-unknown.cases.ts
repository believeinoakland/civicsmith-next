// What a call is told before a norm once its event was joined to one of which it knew nothing: nothing of what was done for
// that one, and that something is withheld; and what each of the two has again once they are parted.
import assert from "node:assert/strict";
import { mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { normsHeld } from "../../contract.ts";
import { begun, contract, eventOn, laid, laying, questionOf, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "what was laid for a hidden event is told of an open one that it was joined to only to who knew it, and goes back with it":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const price = (document: string) => laying(w, document, "signed_contract", 1, [0]);
      const { laid: own } = await laid(w, of, "over_limit", await price(paper));
      const { document: note } = await bring(w, "The award is of 3 March 2026.");
      const twin = { ...of, event: await eventOn(w, note, "2026-03-03") };
      const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £49,000.");
      const { laid: theirs } = await laid(w, twin, "over_limit", await price(other));
      await limit(w, note, [DUES]);
      const told = async (who: Who, at = of) => {
        const norm = await read(w, at, who);
        return [norm.withheld, norm.reads === null, questionOf(norm, "over_limit")?.laid.map(({ laid: one }) => one)];
      };
      const isToldToAll = () => normsHeld(answersOf(w), [of], null)[0]?.toldToAll;
      assert.deepEqual([await told("bo"), isToldToAll()], [[false, false, [own]], true]);

      await w.pass(1000);
      await w.done("ann", mergeEvents, { keep: twin.event, absorb: of.event, reason: "They are one signing." });
      await w.pass(1000);
      assert.deepEqual([await told("bo"), isToldToAll()], [[true, true, [own]], false]);
      assert.deepEqual((await told("ann")).slice(1), [false, [own, theirs]]);

      // What bo lays he lays for the event that he knows, and nothing says that the same paper was laid already.
      const { laid: his } = await laid(w, of, "over_limit", await price(other), "bo");
      await w.pass(1000);
      await w.done("ann", partEvents, { event: of.event, theirs: [], reason: "They are two after all." });
      await w.pass(1000);
      assert.deepEqual((await told("bo")).slice(1), [false, [own, his]]);
      assert.deepEqual((await told("ann", twin))[2], [theirs]);
    },
});
