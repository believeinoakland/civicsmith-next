// What bias answers in a copy put back: every set and debt as they stood, and a feed read again from its start.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  BIAS_PACKAGE,
  biasDebts,
  biasRebuild,
  debtsRaised,
  readBiasSet,
  reviseBiasSet,
  stampLens,
} from "../../contract.ts";
import {
  act,
  content,
  finished,
  fireOnce,
  inForce,
  nth,
  statement,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const BY = BIAS_PACKAGE.name;
/** Fires until neither consumer has work. */
async function settleAll(w: World): Promise<void> {
  for (let n = 1; n < 50; n++) if ((await fireOnce(w)).ran.length === 0) return;
  assert.fail("the consumers come to rest");
}

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:5tpk7x — Bias debt is tracked per work product and shown wherever the work is consulted
  "a copy put back lists its debts, reads a feed from its start by a position of the old one, and raises none twice":
    async (state) => {
      const old = await world(state);
      const set = await inForce(old, [statement()]);
      const under = stampLens(old.bias, old.ctx.scheduler, null);
      for (const id of ["r1", "r2", "r3"]) finished(old, id, under);
      const next = content([statement({ id: nth(1), text: "Other words." })]);
      await wrote(
        old,
        reviseBiasSet,
        { set: set.set, from: 1, content: next, standsAt: "adopted", reason: "Clearer." },
        old.ctx.ada,
      );
      await settleAll(old);
      const list = async (w: World) =>
        value(await act(w, biasDebts, { project: null, open: true, after: null, limit: 9 })).items;
      const [debts, stands] = [await list(old), value(await act(old, readBiasSet, { set: set.set }))];
      assert.equal(debts.length, 3);
      const kept = debtsRaised(old.bias, old.ctx.ann, null, 2).next;
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = await world(state);
      w.works.held.push(...old.works.held);
      putBack(kernelStore, w.store, BY, copy);
      rebuilt(biasRebuild(w.bias));
      assert.deepEqual(
        differing(state, copy).filter((table) => table.includes("slice-bias")),
        ["pass", "cursor", "position_key"].map((table) => `meaning/slice-bias/${table}`),
        "how far a pass had come is read again, and the key is another",
      );
      assert.deepEqual(await list(w), debts);
      assert.deepEqual(value(await act(w, readBiasSet, { set: set.set })), stands);
      const raised = debtsRaised(w.bias, w.ctx.ann, kept, 9);
      assert.equal(raised.debts.length, 3, "no debt is passed over");
      assert.deepEqual(debtsRaised(w.bias, w.ctx.ann, raised.next, 9).debts, []);
      await settleAll(w);
      assert.deepEqual(await list(w), debts);
    },

  // canon:5tpk7x — Bias debt is tracked per work product and shown wherever the work is consulted
  "debts whose only set was purged before the copy was taken are listed and read page by page in the copy put back":
    async (state) => {
      const old = await world(state);
      const { set } = await inForce(old, [statement()]);
      const under = stampLens(old.bias, old.ctx.scheduler, null);
      for (const id of ["r1", "r2"]) finished(old, id, under);
      value(await purge(old.store, "ellery-team" as never, { form: "bundle", bundle: set }));
      await settleAll(old);
      const first = async (w: World) =>
        value(await act(w, biasDebts, { project: null, open: true, after: null, limit: 1 }));
      const { items } = await first(old);
      const copy = takeCopy(kernelStore, state, old.store, BY);
      assert.deepEqual(
        ["bias_set", "debt"].map((table) => copy.held[`meaning/slice-bias/${table}`]?.length),
        [0, 2],
      );

      await state.storage.deleteAll();
      const w = await world(state);
      w.works.held.push(...old.works.held);
      putBack(kernelStore, w.store, BY, copy);
      rebuilt(biasRebuild(w.bias));
      const page = await first(w);
      assert.deepEqual(page.items, items);
      const rest = value(await act(w, biasDebts, { project: null, open: true, after: page.next, limit: 9 }));
      assert.equal(rest.items.length, 1);
      assert.equal(debtsRaised(w.bias, w.ctx.ann, null, 9).debts.length, 2);
    },

  "a copy that holds no set is given no key": async (state) => {
    const w = await world(state);
    rebuilt(biasRebuild(w.bias));
    const rows = state.storage.sql.exec("SELECT * FROM meaning__slice_bias__position_key").toArray();
    assert.deepEqual(rows, []);
  },
});
