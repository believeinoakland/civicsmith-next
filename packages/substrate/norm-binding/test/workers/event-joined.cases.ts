// An adoption and a proposal that name an event which only some see, once that was joined into one that everybody sees:
// whoever didn't know it is told of neither, and by what is recorded since learns no other id than the one they know.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindingTurnsOn,
  binds,
  proposeToNorms,
  readProposal,
  recordAdoption,
  registerEditionsReader,
  whomItBinds,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  event,
  hiddenEvent,
  norm,
  on,
  page,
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
      const turning = (ctx: CallContext) =>
        value(bindingTurnsOn(w.bindings, ctx, code.id, () => true, [])).map(({ events }) => events);
      assert.deepEqual([turning(ann), turning(bo)], [[[limited]], [[open]]]);
      assert.deepEqual(value(await read(since, ann)).proposal, adopting(limited));
      assert.deepEqual(value(await read(since, bo)).proposal, adopting(open));
    },

  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "two editions adopted from one meeting each still bind, though the meeting was recorded twice and joined between the two and only its month is known":
    async (s) => {
      const w = await world(s, {
        before: (bindings) => {
          value(
            registerEditionsReader(bindings, {
              areEditions: () => true,
              takesWhole: () => true,
              isAmended: () => false,
            }),
          );
        },
      });
      const made = async (kind: string, citation: string, over: object = {}) => {
        const doc = captured(w);
        const period = { start: on("2010-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
        return { doc, its: await norm(w, { kind, citation, period, ...over }, doc) };
      };
      const body = await entity(w);
      const act = await made("ordinance", "Harbour paper 1", { issuer: { entity: body } });
      const [first, second] = [
        await made("standard", "MHS 7", { detail: {} }),
        await made("standard", "MHS 8", { detail: {} }),
      ];
      const month = { value: "2024-03", precision: "edtf", zone: "America/Halifax" } as const;
      const [twice, kept] = [(await event(w, month)).id, (await event(w, month)).id];
      const adopted = (code: string, from: string) =>
        wrote(w, recordAdoption, {
          ...{ norm: code, body: null, act: { norm: act.its.id }, cites: whole(act.doc) },
          ...{ from: { event: from }, takes: { whole: true }, detail: null, reason: "It was adopted." },
        });
      await adopted(first.its.id, twice);
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: kept, absorb: twice, reason: "They are one meeting." });
      w.clock.advance(1000);
      await adopted(second.its.id, kept);
      const read = ({ its }: typeof first) =>
        value(binds(w.bindings, w.ctx.ann, { norm: its.id, path: null, body, date: "2024-06-01" })).answer;
      assert.deepEqual([read(first), read(second)], ["binds", "binds"]);
    },
});
