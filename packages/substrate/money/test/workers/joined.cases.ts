// A figure kept by an event that was joined into another: who is told of it, by which id, and by what it is found.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mergeEvents, partEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readFact, standingFactsOn, tieToEvent } from "../../contract.ts";
import { act, document, entity, event, fact, looked, refusedWith, type World, world, wrote } from "./support.ts";
import { paidBy, part, read, tie } from "./ties.ts";

const join = (w: World, keep: string, absorb: string) =>
  wrote(w, mergeEvents, { keep, absorb, reason: "They are one payment." });
/** The facts found by an event's id, and whether the call is told that one was left out. */
const found = (w: World, by: string, ctx: CallContext) => {
  const { facts, unseen } = standingFactsOn(w.money, ctx, { concerning: [by as Id<string>], phase: null, stage: null });
  return [facts.map(({ id }) => id), unseen];
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a figure kept by an event that the reader didn't see tells nothing of it once it is joined into one that they see, whichever is kept":
    async (s) => {
      const w = await world(s);
      for (const isOpenKept of [true, false]) {
        const contract = await entity(w, "contract", isOpenKept ? "Paving contract" : "Bridge contract");
        const open = (await event(w, "payment", "2026-01-01")).id;
        const hidden = await paidBy(w, document(w, true), "2026-03-01");
        const named = await fact(w, document(w), { concerns: [contract, hidden] });
        const tied = await fact(w, document(w), { concerns: [contract] });
        await tie(w, tied, hidden);
        const closed = await fact(w, document(w, true), { concerns: [hidden] });
        const asBo = () => Promise.all([named, tied].map((one) => read(w, one, contract, w.ctx.bo)));
        const before = await asBo();
        const nothing = { concerns: [contract], ties: [], dayWithdrawn: false, days: [null, null] };
        assert.deepEqual(before, [nothing, nothing]);
        const [keep, absorb] = isOpenKept ? [open, hidden] : [hidden, open];
        await join(w, keep, absorb);
        assert.deepEqual(await asBo(), before);
        for (const id of [open, hidden]) {
          assert.deepEqual(found(w, id, w.ctx.bo), [[], false]);
          assert.deepEqual(found(w, id, w.ctx.ann), [[named, tied, closed].sort(), false]);
        }
        const asAnn = await read(w, tied, contract);
        assert.deepEqual([asAnn.concerns, asAnn.ties], [[keep, contract], [[keep, true, "ann"]]]);
        assert.deepEqual((await read(w, named, contract)).concerns, [contract, keep]);

        // Nor does a refusal tell of it; and each has their own tie still once the two are parted.
        const bo = (on: boolean) => act(w, tieToEvent, { fact: tied, event: open, tied: on }, w.ctx.bo);
        refusedWith(await bo(false), "act_standing");
        await tie(w, tied, open, w.ctx.bo);
        const own = await read(w, tied, contract, w.ctx.bo);
        assert.deepEqual([own.concerns, own.ties], [[keep, contract], [[keep, true, "bo"]]]);
        await wrote(w, partEvents, { event: absorb, theirs: [], reason: "They were two." });
        assert.deepEqual((await read(w, tied, contract, w.ctx.bo)).concerns, [open, contract]);
        assert.deepEqual((await read(w, tied, contract)).concerns, [open, hidden, contract]);
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was recorded since the two were joined is told to whoever sees either, by the id that stands, and its end is told to those alone who were told of it":
    async (s) => {
      const w = await world(s);
      const open = (await event(w, "payment", "2026-01-01")).id;
      const hidden = await paidBy(w, document(w, true), "2026-03-01");
      const before = await fact(w, document(w), { concerns: [hidden] });
      w.clock.advance(1000);
      await join(w, open, hidden);
      w.clock.advance(1000);
      const since = await fact(w, document(w), { concerns: [hidden] });
      const asBo = async (one: string) => {
        const { fact: held, ties } = await looked(w, readFact, { fact: one }, w.ctx.bo);
        return [held.concerns, ties.map(({ event, tied, by }) => [event, tied, by])];
      };
      assert.deepEqual(
        [await asBo(before), await asBo(since)],
        [
          [[], []],
          [[open], []],
        ],
      );
      assert.deepEqual(found(w, open, w.ctx.bo), [[since], false]);
      for (const one of [before, since]) await part(w, one, open);
      assert.deepEqual(
        [await asBo(before), await asBo(since)],
        [
          [[], []],
          [[], [[open, false, "ann"]]],
        ],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a figure kept by an event that was joined is found still once the one event is withdrawn, by those alone who were told of it":
    async (s) => {
      const w = await world(s);
      const open = (await event(w, "payment", "2026-01-01")).id;
      const hidden = await paidBy(w, document(w, true), "2026-03-01");
      const own = await fact(w, document(w), { concerns: [open] });
      const named = await fact(w, document(w), { concerns: [hidden] });
      w.clock.advance(1000);
      await join(w, open, hidden);
      const each = () => [w.ctx.ann, w.ctx.bo].map((ctx) => [open, hidden].map((id) => found(w, id, ctx)));
      const both = [[own, named].sort(), false];
      const told = [
        [both, both],
        [
          [[own], false],
          [[own], false],
        ],
      ];
      assert.deepEqual(each(), told);
      await wrote(w, withdrawEvent, { event: open, reason: "It was never paid." });
      assert.deepEqual(each(), told);
    },
});
