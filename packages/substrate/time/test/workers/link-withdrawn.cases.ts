// A link between events is withdrawn by whoever sees it, and to nobody else is there one.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holdEvent, relateEvents, relationsOfEvents, TIME_PACKAGE, withdrawEventRelation } from "../../contract.ts";
import { act, datedFact, document, event, refusedWith, testimony, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a link that the caller can't see, by its letter or by either of its events, is answered as one never held, and stands":
    async (s) => {
      const w = await world(s);
      const [vote, signing] = [(await event(w)).id, (await event(w)).id];
      const letter = { datedFact: (await datedFact(w, document(w, true), "2026-12-03")).id, passage: null };
      const own = { kind: "vote", status: "scheduled", where: null, concerns: [], within: null };
      const hidden = (await wrote(w, holdEvent, { ...own, attestation: letter })).id;
      const word = testimony("It let the mayor sign.");
      const relate = async (from: string, to: string, attestation: unknown) =>
        (await wrote(w, relateEvents, { from, to, kind: "authorizes", attestation })).id;
      const links = [
        await relate(vote, signing, letter),
        await relate(hidden, signing, word),
        await relate(vote, hidden, word),
      ];
      const reason = "I misread it.";
      const withdraw = (relation: string, why = reason) =>
        act(w, withdrawEventRelation, { relation, reason: why }, w.ctx.bo);
      const never = await withdraw("no such link");
      refusedWith(never, "part_unknown");
      for (const link of links) {
        assert.deepEqual(await withdraw(link), never);
        refusedWith(await withdraw(link, ""), "part_unknown");
      }
      const standing = async () =>
        value(await act(w, relationsOfEvents, { events: [vote, signing] })).map(({ id }) => id);
      assert.deepEqual(await standing(), links);

      // Explore tells of none either: not from the event that Bo sees, and not by the id of the one that they don't.
      const walked = (node: string, ctx: CallContext) => {
        const ask = { node: node as Id<string>, kinds: null, at: null, after: null, limit: 10 };
        return value(neighbours(w.reader, ctx, TIME_PACKAGE.name, ask)).items.map(({ id }) => id);
      };
      for (const node of [vote, signing, hidden]) assert.deepEqual(walked(node, w.ctx.bo), []);
      assert.deepEqual(walked(signing, w.ctx.ann).sort(), links.slice(0, 2).sort());

      const open = await relate(vote, signing, word);
      await wrote(w, withdrawEventRelation, { relation: open, reason }, w.ctx.bo);
      for (const relation of links) await wrote(w, withdrawEventRelation, { relation, reason });
      assert.deepEqual(await standing(), []);
      refusedWith(await act(w, withdrawEventRelation, { relation: open, reason }), "part_unknown");
    },
});
