// What the assistant proposes, held apart and labeled until a member adopts it as their own.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptObligationsProposal, proposeToObligations, readObligation } from "../../contract.ts";
import {
  act,
  captured,
  contractClause,
  entity,
  fields,
  looked,
  norm,
  page,
  refusedWith,
  requestId,
  value,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
  "a proposal is held apart until a member adopts it, as proposed, edited or in their own words, labeled the machine's":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const charter = captured(w);
      const proposal = (over: Record<string, unknown> = {}) => ({
        fields: fields(clerk, n, over),
        clause: "Charter § 4: the clerk keeps the minutes",
        from: page(charter, 2),
        why: "the charter says the clerk shall",
      });
      value(await act(w, proposeToObligations, { request: requestId(1), proposal: proposal() }, w.ctx.assistant));
      value(
        await act(
          w,
          proposeToObligations,
          { request: requestId(2), proposal: proposal({ modality: "power" }) },
          w.ctx.assistant,
        ),
      );
      value(await act(w, proposeToObligations, { request: requestId(3), proposal: proposal() }, w.ctx.assistant));
      const asProposed = value(
        await act(w, acceptObligationsProposal, { request: requestId(1), taken: { uptake: "as_proposed" } }),
      ).written.obligation;
      const read = await looked(w, readObligation, { obligation: asProposed, at: "2026-03-01" });
      assert.deepEqual(read.proposedBy, { by: "ai-1", machine: true, why: "the charter says the clerk shall" });
      assert.equal(read.adoption.by, "ann");
      assert.equal(read.adoption.clause, "Charter § 4: the clerk keeps the minutes");
      const edited = value(
        await act(w, acceptObligationsProposal, {
          request: requestId(2),
          taken: {
            uptake: "edited",
            content: { ...proposal({ modality: "power" }), clause: "Charter § 4(b), as I read it" },
          },
        }),
      ).written.obligation;
      const power = await looked(w, readObligation, { obligation: edited, at: "2026-03-01" });
      assert.equal(power.fields.modality, "power");
      assert.equal(power.adoption.clause, "Charter § 4(b), as I read it");
      value(
        await act(w, acceptObligationsProposal, {
          request: requestId(3),
          taken: {
            uptake: "own_words",
            content: proposal({ performance: { act: "keep the minutes", moneyFacts: [], reaches: [] } }),
          },
        }),
      );
      refusedWith(
        await act(w, acceptObligationsProposal, { request: requestId(1), taken: { uptake: "as_proposed" } }),
        "proposal_unknown",
        "already decided",
      );
      refusedWith(
        await act(w, acceptObligationsProposal, { request: requestId(9), taken: { uptake: "as_proposed" } }),
        "proposal_unknown",
      );
    },

  "a proposal is refused where its shape is wrong or what it rests on is not held or not seen": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const hidden = captured(w, true);
    const { contract, clause } = await contractClause(w);
    const propose = (over: Record<string, unknown>, top: Record<string, unknown> = {}, ctx = w.ctx.assistant) =>
      act(
        w,
        proposeToObligations,
        {
          request: requestId(7),
          proposal: { fields: fields(clerk, n, over), clause: "§ 1", from: page(captured(w)), why: "read so", ...top },
        },
        ctx,
      );
    refusedWith(await act(w, proposeToObligations, { request: "x", proposal: {} }), "arguments_malformed");
    refusedWith(await propose({ modality: "permission" }), "arguments_malformed");
    refusedWith(await propose({}, { clause: " " }), "arguments_malformed");
    refusedWith(await propose({ obligor: "ENT-2026-nothing" }), "entity_unknown");
    refusedWith(await propose({ source: { kind: "norm", norm: "STD-x", path: null } }), "norm_unknown");
    refusedWith(
      await propose({ source: { kind: "clause", clause: { ...clause, path: "9" }, contract } }),
      "clause_unknown",
    );
    refusedWith(await propose({}, { from: page(hidden) }, w.ctx.bo), "passage_unknown");
    // What only a member's adoption judges is judged then: a proposal resting on a held source is kept.
    value(
      await propose({
        obligor: await entity(w, "person", "A Person"),
        due: { basis: "rule", rule: "none", office: null },
      }),
    );
    refusedWith(
      await act(w, acceptObligationsProposal, { request: requestId(7), taken: { uptake: "as_proposed" } }),
      "rule_unknown",
    );
    refusedWith(
      await act(
        w,
        acceptObligationsProposal,
        { request: requestId(7), taken: { uptake: "as_proposed" } },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, {
        request: requestId(7),
        taken: { uptake: "edited", content: { clause: "c" } },
      }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, {
        request: requestId(7),
        taken: {
          uptake: "edited",
          content: { fields: fields(clerk, n), clause: " ", from: page(captured(w)), why: "w" },
        },
      }),
      "text_malformed",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, { request: "x", taken: { uptake: "as_proposed" } }),
      "work_request_id_malformed",
    );
    refusedWith(await act(w, acceptObligationsProposal, { request: requestId(7), taken: {} }), "arguments_malformed");
  },
});
