// The themes a document stands in, asked by the document.
import assert from "node:assert/strict";
import { fire } from "@civicsmith/kernel-scheduler";
import { askForWork } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareTheme,
  placeInTheme,
  proposeForTheme,
  readTheme,
  THEME_PLACEMENT_WORK,
  themesOf,
  withdrawFromTheme,
} from "../../contract.ts";
import { act, capture, expungeCapture, givesWay, onPage, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:a91wgz — Document
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "a document names each theme it is placed in or proposed for, until the placement is withdrawn": async (state) => {
    const w = await world(state);
    const [document, other] = [capture(w), capture(w)];
    const declared = async (name: string) =>
      value(await act(w, declareTheme, { name, test: "The passage concerns a pier" })).written.id;
    const [let_, sold] = [await declared("Piers let"), await declared("Piers sold")];
    const themes = async (of: string) => value(await act(w, themesOf, { document: of })).themes;
    assert.deepEqual(await themes(document), []);
    for (const page of [1, 2])
      value(await act(w, placeInTheme, { theme: let_, target: onPage(document, page), note: null }));
    const { request } = value(await askForWork(w.work, w.ctx.ann, THEME_PLACEMENT_WORK, { theme: sold }, null));
    const proposal = { theme: sold, target: onPage(document, 3), note: "names a sale" };
    value(await act(w, proposeForTheme, { request, proposal }, w.ctx.assistant));
    assert.deepEqual([await themes(document), await themes(other)], [[let_, sold], []]);
    for (const page of [1, 2])
      value(await act(w, withdrawFromTheme, { theme: let_, target: onPage(document, page), reason: "It names none." }));
    assert.deepEqual(await themes(document), [sold]);
    refusedWith(await act(w, themesOf, { document: "CAP-2026-9999" }), "end_unknown");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "a document names a theme still that something placed of it went from, before its row is taken and after": async (
    state,
  ) => {
    const w = await world(state);
    const [letter, order] = [capture(w, { original: true }), capture(w, { original: true })];
    const declaring = { name: "Piers let", test: "The passage concerns a pier" };
    const theme = value(await act(w, declareTheme, declaring)).written.id;
    value(await act(w, placeInTheme, { theme, target: onPage(letter, 1), note: null }));
    await expungeCapture(w, order, { ground: "court_order", order: "Order 14" });
    w.clock.advance(1000);
    await givesWay(w, letter, order);
    for (let run = 0; run < 2; run += 1) {
      const { members, removed } = value(await act(w, readTheme, { theme, limit: 10 }));
      assert.deepEqual([members.length, removed.map((one) => one.document)], [0, [letter]]);
      assert.deepEqual(value(await act(w, themesOf, { document: letter })).themes, [theme]);
      await fire(w.scheduler);
    }
  },
});
