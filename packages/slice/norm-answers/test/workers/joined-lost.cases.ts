// What a member is told before a norm of an act that they see, once another was joined to it of which every paper that they
// saw was removed before: nothing of what was done for that one, as if they had never known it.
import assert from "node:assert/strict";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { begun, contract, eventAlso, eventOn, expunge, laid, laying, questionOf, read } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was laid for an act whose papers went isn't told on the page of one that it was joined to since": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const price = (document: string) => laying(w, document, "signed_contract", 1, [0]);
    const { laid: own } = await laid(w, of, "over_limit", await price(paper));
    const { document: note } = await bring(w, "The award is of 3 March 2026.");
    const twin = { ...of, event: await eventOn(w, note, "2026-03-03") };
    const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £49,000.");
    const { laid: theirs } = await laid(w, twin, "over_limit", await price(other));
    // By this paper, which Bo doesn't see, Ann sees that act still, as joining the two asks.
    const { document: hidden } = await bring(w, "The award of 3 March 2026 was noted.");
    await eventAlso(w, twin.event, hidden, "2026-03-03");
    await limit(w, hidden, [DUES]);
    const told = async (who: Who) => {
      const norm = await read(w, of, who);
      return [norm.withheld, norm.reads === null, questionOf(norm, "over_limit")?.laid.map(({ laid: one }) => one)];
    };
    await w.pass(SECOND);
    await expunge(w, note);
    await w.settle();
    assert.deepEqual(await told("bo"), [false, false, [own]]);

    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: of.event, absorb: twin.event, reason: "They are one signing." });
    await w.pass(SECOND);
    assert.deepEqual(await told("bo"), [true, true, [own]]);
    assert.deepEqual((await told("ann"))[2], [own, theirs]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what is laid once the two are one is told to who lays it, though the one goes by the id of the act whose papers went":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w, contract("£48,000"));
      const price = (document: string) => laying(w, document, "signed_contract", 1, [0]);
      const again = (total: string) => bring(w, `Signed on 3 March 2026 again.\n\nThe total price is ${total}.`);
      const { document: note } = await bring(w, "The award is of 3 March 2026.");
      const twin = { ...of, event: await eventOn(w, note, "2026-03-03") };
      const { laid: theirs } = await laid(w, twin, "over_limit", await price((await again("£49,000")).document));
      const { document: hidden } = await bring(w, "The award of 3 March 2026 was noted.");
      await eventAlso(w, twin.event, hidden, "2026-03-03");
      await limit(w, hidden, [DUES]);
      await w.pass(SECOND);
      await expunge(w, note);
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: twin.event, absorb: of.event, reason: "They are one signing." });
      await w.pass(SECOND);
      const told = async (who: Who) =>
        questionOf(await read(w, twin, who), "over_limit")?.laid.map(({ laid: one }) => one);
      assert.deepEqual([await told("bo"), await told("ann")], [[], [theirs]]);

      const { laid: his } = await laid(w, twin, "over_limit", await price((await again("£47,000")).document), "bo");
      await w.pass(SECOND);
      assert.deepEqual([await told("bo"), await told("ann")], [[his], [theirs, his]]);
    },
});
