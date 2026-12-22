// Starting bias: its slots, what a second start is refused with, and what the kernel packages hold of it.
import assert from "node:assert/strict";
import { purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Bias,
  type BiasStart,
  biasOpeningText,
  biasSets,
  debtsRaised,
  lensFor,
  type MeasureSource,
  registerMeasure,
  registerTeamDescription,
  registerWorkOrder,
  registerWorkProducts,
  stampLens,
  startBias,
  type TeamDescription,
  type WorkProductSource,
} from "../../contract.ts";
import { act, adoptedSet, finished, fireOnce, inForce, refusedWith, statement, value, world } from "./support.ts";

const DESCRIPTION: TeamDescription = {
  kinds: ["neighborhood"],
  ownKind: null,
  focus: ["the harbor"],
  purpose: "We live here.",
};
const works = {} as WorkProductSource;
const measures = {} as MeasureSource;

export const Cases = casesObject({
  "each slot is filled once, by a name of its form, and none once bias has served a call": async (state) => {
    let bias = {} as Bias;
    const w = await world(state, {
      before: (started) => {
        bias = started;
        assert.deepEqual(
          registerTeamDescription(bias, () => DESCRIPTION),
          { ok: true, value: true },
        );
        refusedWith(
          registerTeamDescription(bias, () => null),
          "slot_closed",
        );
        assert.deepEqual(
          registerWorkOrder(bias, () => null),
          { ok: true, value: true },
        );
        refusedWith(
          registerWorkOrder(bias, () => null),
          "slot_closed",
        );
        for (const kind of ["", "AI run", "ai-run", "_run"]) {
          refusedWith(registerWorkProducts(bias, kind, works), "work_product_kind_malformed", kind);
          refusedWith(registerMeasure(bias, kind, measures), "measure_kind_malformed", kind);
        }
      },
    });
    refusedWith(registerWorkProducts(bias, "ai_run", works), "work_product_kind_taken");
    refusedWith(registerMeasure(bias, "late_stage", measures), "measure_kind_taken");
    lensFor(w.bias, w.ctx.ann, null);
    refusedWith(registerWorkProducts(bias, "finding", works), "slot_closed");
    refusedWith(registerMeasure(bias, "early_stage", measures), "slot_closed");
  },

  // canon:r225dx — The team's self-description may open a new bias set but proposes no statement
  "the team's own account of itself is offered to a member as opening text, and nothing with it": async (state) => {
    const w = await world(state, { before: (bias) => value(registerTeamDescription(bias, () => DESCRIPTION)) });
    assert.deepEqual(value(await act(w, biasOpeningText, {})), { description: DESCRIPTION });
    refusedWith(await act(w, biasOpeningText, {}, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, biasOpeningText, {}, w.ctx.assistant), "class_refused");
    refusedWith(await act(w, biasOpeningText, { of: "us" }), "arguments_malformed");
    assert.deepEqual(value(await act(w, biasSets, { project: null, after: null, limit: 5 })).items, []);
  },

  "with no account of the team, or nobody to read it, none is offered": async (state) => {
    const w = await world(state);
    assert.deepEqual(value(await act(w, biasOpeningText, {})), { description: null });
  },

  "a second start is refused by the kernel package that holds the first": async (state) => {
    let start: BiasStart | null = null;
    await world(state, {
      before: (_bias, given) => {
        start = given;
        const again = startBias(start);
        refusedWith(again, "registration_refused");
        assert.ok(!again.ok && again.kernel === "kernel/record" && again.kernelCode === "edge_kind_taken");
      },
    });
    assert.notEqual(start, null);
  },

  "a purge of one set takes everything held of it, and a purge of all leaves no position that is read wrongly": async (
    state,
  ) => {
    const w = await world(state);
    const [one, two] = [await inForce(w, [statement()]), await adoptedSet(w, [statement()])];
    finished(w, "r1", stampLens(w.bias, w.ctx.scheduler, null));
    const bundle = { form: "bundle", bundle: one.set } as const;
    value(await purge(w.store, "ellery-team" as never, bundle));
    const listed = value(await act(w, biasSets, { project: null, after: null, limit: 5 }));
    assert.deepEqual(
      listed.items.map((held) => held.set),
      [two.set],
    );
    assert.equal(lensFor(w.bias, w.ctx.ann, null).inForce, false);
    await fireOnce(w);
    const { debts, next } = debtsRaised(w.bias, w.ctx.ann, null, 5);
    // The words it was made under are gone, so how the lenses differ is not told.
    assert.deepEqual([debts.length, debts[0]?.difference], [1, null]);
    value(await purge(w.store, "ellery-team" as never, { form: "whole" }));
    assert.deepEqual(debtsRaised(w.bias, w.ctx.ann, next, 5).debts, []);
    w.works.held.length = 0;
    finished(w, "r2", stampLens(w.bias, w.ctx.scheduler, null));
    await inForce(w, [statement()]);
    await fireOnce(w);
    assert.deepEqual(
      debtsRaised(w.bias, w.ctx.ann, next, 5).debts.map((held) => held.product.id),
      ["r2"],
    );
  },
});
