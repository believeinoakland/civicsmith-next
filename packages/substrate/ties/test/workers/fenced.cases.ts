// That a machine proposed a placement at all: told to whoever may see all that its run had read, and to anybody else once
// a member took it up. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { fire } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptThemeProposal,
  declareTheme,
  openThemeProposals,
  proposeForTheme,
  readTheme,
  setAsideThemeProposal,
  TIES_PACKAGE,
  themesOf,
} from "../../contract.ts";
import { act, capture, expungeCapture, givesWay, onPage, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "a hunch is as one never made to whoever something is kept from that its run had read, until a member takes it up":
    async (s) => {
      const w = await world(s);
      const { ann, bo, assistant, onRecord } = w.ctx;
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          by !== assistant.caller || (caller !== bo.caller && caller !== onRecord.caller);
      const declared = await act(w, declareTheme, { name: "Water", test: "It is about water." });
      const theme: string = value(declared).written.id;
      const document = capture(w);
      const target = onPage(document, 1);
      const note = "The letter names the pump.";
      const propose = async (words: string, ctx: CallContext) =>
        value(await act(w, proposeForTheme, { request: null, proposal: { theme, target, note: words } }, ctx)).proposal;
      const asked = { request: null, after: null, limit: 9 };
      /** Every way by which a call may be told of a hunch, by how many it finds. */
      const told = async (ctx: CallContext) => {
        const { hunches, takenOut } = value(await act(w, readTheme, { theme, limit: 9 }, ctx));
        const open = value(await act(w, openThemeProposals, asked, ctx)).items;
        const aside = value(await act(w, openThemeProposals, { ...asked, aside: true }, ctx)).items;
        const { themes } = value(await act(w, themesOf, { document }, ctx));
        const found = value(
          findIn(w.reader, ctx, TIES_PACKAGE.name, {
            ...{ types: null, entities: null, documents: null, fields: [], on: null, order: null, after: null },
            ...{ limit: 9, terms: { op: "term", text: "pump", prefix: false } },
          }),
        ).items;
        return [hunches, open, found, themes, takenOut.placements, aside].map((all) => all.length);
      };
      const NONE = [0, 0, 0, 0, 0, 0];
      const first = await propose(note, assistant);
      assert.deepEqual([await told(ann), await told(bo)], [[1, 1, 1, 1, 0, 0], NONE]);
      const taken = { uptake: "as_proposed" };
      refusedWith(await act(w, acceptThemeProposal, { proposal: first, taken }, bo), "proposal_unknown");
      refusedWith(await act(w, openThemeProposals, { ...asked, after: first }, bo), "position_malformed");
      value(await act(w, setAsideThemeProposal, { proposal: first, reason: null }));
      assert.deepEqual([await told(ann), await told(bo)], [[0, 0, 0, 0, 1, 1], NONE]);

      // A run that isn't told of it is told that it was set aside, and nothing else. It stops no member, to whom it is as
      // one never made.
      const proposal = { theme, target, note: "A pump is named." };
      refusedWith(await act(w, proposeForTheme, { request: null, proposal }, onRecord), "proposal_set_aside");
      const second = await propose("A pump is named.", bo);
      assert.notEqual(second, first);
      assert.deepEqual(await told(bo), [1, 1, 1, 1, 0, 0]);
      value(await act(w, setAsideThemeProposal, { proposal: second, reason: null }, bo));

      value(await act(w, acceptThemeProposal, { proposal: first, taken }));
      const { members } = value(await act(w, readTheme, { theme, limit: 9 }, bo));
      assert.deepEqual(
        members.map((one) => [one.proposal, one.note, one.byHandle]),
        [[first, note, "ann"]],
      );
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:tnxf4b — The removal of cited material is never silent
  "that a rejected hunch went with a letter's file is told to those alone who were told of it, before its row goes and after":
    async (s) => {
      const w = await world(s);
      const { ann, bo, assistant } = w.ctx;
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== bo.caller;
      const [letter, order] = [capture(w, { original: true }), capture(w, { original: true })];
      const declaring = { name: "Water", test: "It is about water." };
      const theme: string = value(await act(w, declareTheme, declaring)).written.id;
      const proposal = { theme, target: onPage(letter, 1), note: "The letter names the pump." };
      const hunch = value(await act(w, proposeForTheme, { request: null, proposal }, assistant)).proposal;
      value(await act(w, setAsideThemeProposal, { proposal: hunch, reason: null }));
      await expungeCapture(w, order, { ground: "court_order", order: "Order 14" });
      w.clock.advance(1000);
      await givesWay(w, letter, order);
      const told = async (ctx: CallContext) => [
        value(await act(w, readTheme, { theme, limit: 9 }, ctx)).removed.map((one) => one.document),
        value(await act(w, themesOf, { document: letter }, ctx)).themes,
      ];
      for (let run = 0; run < 2; run += 1) {
        assert.deepEqual(
          [await told(ann), await told(bo)],
          [
            [[letter], [theme]],
            [[], []],
          ],
        );
        await fire(w.scheduler);
      }
    },
});
