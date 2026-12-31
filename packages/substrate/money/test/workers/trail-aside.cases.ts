// The proposals of one trail alone, by which its page finds what was set aside of it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { createSet, openMoneyProposals, proposeToMoney, setAsideMoneyProposal } from "../../contract.ts";
import { act, day, document, fact, looked, onPage, refusedWith, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what is proposed for one trail is found by that trail, open or set aside, and no proposed figure with it": async (
    s,
  ) => {
    const w = await world(s);
    const paid = await fact(w, document(w));
    const trailOf = async (label: string) =>
      (
        await wrote(w, createSet, {
          ...{ purpose: "trail", label, concerns: null, focus: null },
          reason: "To follow it.",
        })
      ).set;
    const propose = async (proposal: unknown) =>
      (await looked(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant)).proposal;
    const [paving, lights] = [await trailOf("Paving"), await trailOf("Street lights")];
    const including = (set: string) => propose({ inclusion: { set, fact: paid, reason: "The letter names the job." } });
    const [forPaving, forLights] = [await including(paving), await including(lights)];
    const figure = await propose({
      fact: {
        ...{ figure: "$71", kind: "payment", phase: "actual", stage: "paid", basis: "cash" },
        ...{ period: day("2026-03-01"), standing: { standing: "undetermined", why: "not_read" } },
        passage: onPage(document(w), 3),
      },
    });
    const found = async (aside: boolean, of: string | null) =>
      (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9, aside, of })).items.map(
        ({ id }) => id,
      );
    assert.deepEqual(
      [await found(false, paving), await found(false, null)],
      [[forPaving], [forPaving, forLights, figure]],
    );
    for (const proposal of [forPaving, forLights, figure])
      value(await act(w, setAsideMoneyProposal, { proposal, reason: null }));
    assert.deepEqual(
      [
        await found(true, paving),
        await found(true, lights),
        await found(true, "MSR-2026-9999"),
        await found(false, paving),
      ],
      [[forPaving], [forLights], [], []],
    );
    const wrong = { request: null, after: null, limit: 9, of: 7 };
    refusedWith(await act(w, openMoneyProposals, wrong), "arguments_malformed");
  },
});
