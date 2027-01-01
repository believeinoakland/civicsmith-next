// An adoption and a proposal that name an event which only some see, once that was joined into one that everybody sees:
// whoever didn't know it is told of neither, and by what is recorded since learns no other id than the one they know.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { proposeToNorms, readProposal, recordAdoption, whomItBinds } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  event,
  hiddenEvent,
  norm,
  refusedWith,
  requestId,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an adoption and a proposal made by an event before it was joined into another are told to whoever knew it, and those made since to all, each by the id they know":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [text, minutes] = [captured(w), captured(w)];
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, text);
      const resolution = await norm(w, { issuer: { entity: await entity(w) } }, minutes);
      const adopted = (from: string) =>
        wrote(w, recordAdoption, {
          ...{ norm: code.id, body: null, act: { norm: resolution.id }, cites: whole(minutes) },
          ...{ from: { event: from }, takes: { whole: true }, detail: null, reason: "It was adopted." },
        });
      const adopting = (vote: string) => ({
        adoption: { norm: code.id, act: { event: vote }, cites: whole(minutes), why: "The minutes say so." },
      });
      const proposed = async (n: number, vote: string) =>
        value(await act(w, proposeToNorms, { request: requestId(n), proposal: adopting(vote) })).proposal;
      const starts = async (ctx: CallContext) =>
        value(await act(w, whomItBinds, { norm: code.id }, ctx)).adoptions.map(({ from }) => from);
      const read = (proposal: string, ctx: CallContext) => act(w, readProposal, { proposal }, ctx);

      const [limited, open] = [(await hiddenEvent(w)).id, (await event(w)).id];
      await adopted(limited);
      const before = await proposed(1, limited);
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: open, absorb: limited, reason: "They are one vote." });
      w.clock.advance(1000);
      assert.deepEqual([await starts(ann), await starts(bo)], [[{ event: limited }], []]);
      assert.deepEqual(value(await read(before, ann)).proposal, adopting(limited));
      refusedWith(await read(before, bo), "proposal_unknown");

      await adopted(limited);
      const since = await proposed(2, limited);
      const its = { event: limited };
      assert.deepEqual([await starts(ann), await starts(bo)], [[its, its], [{ event: open }]]);
      assert.deepEqual(value(await read(since, ann)).proposal, adopting(limited));
      assert.deepEqual(value(await read(since, bo)).proposal, adopting(open));
    },
});
