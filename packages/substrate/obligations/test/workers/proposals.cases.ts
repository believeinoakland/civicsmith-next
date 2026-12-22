// What the assistant proposes, held apart and labeled until a member adopts it as their own.
import assert from "node:assert/strict";
import { acceptNormsProposal, proposeToNorms, readProposal } from "@civicsmith/substrate-norms";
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
  UNHELD_PROPOSAL,
  value,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:3c03sk — Proposal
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
      // The three answer one request, or none: each is held under its own id, and none replaces another.
      const propose = async (request: string | null, given: unknown) =>
        value(await act(w, proposeToObligations, { request, proposal: given }, w.ctx.assistant)).proposal;
      const first = await propose(requestId(1), proposal());
      const second = await propose(requestId(1), proposal({ modality: "power" }));
      const third = await propose(null, proposal());
      assert.equal(new Set([first, second, third]).size, 3);
      const asProposed = value(
        await act(w, acceptObligationsProposal, { proposal: first, taken: { uptake: "as_proposed" } }),
      ).written.obligation;
      const read = await looked(w, readObligation, { obligation: asProposed, at: "2026-03-01" });
      assert.deepEqual(read.proposedBy, { by: "ai-1", machine: true, why: "the charter says the clerk shall" });
      assert.equal(read.adoption.by, "ann");
      assert.equal(read.adoption.clause, "Charter § 4: the clerk keeps the minutes");
      const edited = value(
        await act(w, acceptObligationsProposal, {
          proposal: second,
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
          proposal: third,
          taken: {
            uptake: "own_words",
            content: proposal({ performance: { act: "keep the minutes", moneyFacts: [], reaches: [] } }),
          },
        }),
      );
      refusedWith(
        await act(w, acceptObligationsProposal, { proposal: first, taken: { uptake: "as_proposed" } }),
        "proposal_unknown",
        "already decided",
      );
      refusedWith(
        await act(w, acceptObligationsProposal, { proposal: UNHELD_PROPOSAL, taken: { uptake: "as_proposed" } }),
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
    const held = value(
      await propose({
        obligor: await entity(w, "office", "Harbour Master"),
        due: { basis: "rule", rule: "none", office: null },
      }),
    ).proposal;
    refusedWith(
      await act(w, acceptObligationsProposal, { proposal: held, taken: { uptake: "as_proposed" } }),
      "rule_unknown",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, { proposal: held, taken: { uptake: "as_proposed" } }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, {
        proposal: held,
        taken: { uptake: "edited", content: { clause: "c" } },
      }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, {
        proposal: held,
        taken: {
          uptake: "edited",
          content: { fields: fields(clerk, n), clause: " ", from: page(captured(w)), why: "w" },
        },
      }),
      "text_malformed",
    );
    refusedWith(
      await act(w, acceptObligationsProposal, { proposal: "x", taken: { uptake: "as_proposed" } }),
      "arguments_malformed",
    );
    refusedWith(await act(w, acceptObligationsProposal, { proposal: held, taken: {} }), "arguments_malformed");
  },
  // canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  "a proposal resting on a norm still proposed is held as a proposal, and taken up only as the norm it was adopted as":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const proposedNorm = {
        norm: {
          citation: "P.E.B.L. § 30",
          kind: "ordinance",
          issuer: { name: "Port Ellery Selectboard" },
          text: [page(doc)],
          why: "The minutes cite it.",
          project: null,
        },
      };
      const proposed = value(
        await act(w, proposeToNorms, { request: requestId(41), proposal: proposedNorm }, w.ctx.assistant),
      ).proposal;
      const proposal = (source: unknown) => ({
        fields: fields(clerk, n, { source }),
        clause: "§ 30: the clerk files the return",
        from: page(doc),
        why: "the bylaw proposed says so",
      });
      const pending = { kind: "norm_proposal", proposal: proposed, path: null };
      const held = value(
        await act(w, proposeToObligations, { request: requestId(1), proposal: proposal(pending) }, w.ctx.assistant),
      ).proposal;
      const take = () => act(w, acceptObligationsProposal, { proposal: held, taken: { uptake: "as_proposed" } });
      refusedWith(await take(), "norm_unknown", "its source is still a proposal");
      value(
        await act(w, acceptNormsProposal, {
          proposal: proposed,
          taken: { uptake: "as_proposed" },
          declaration: null,
          reason: "We hold them to it.",
        }),
      );
      const adopted = value(await act(w, readProposal, { proposal: proposed })).adoptedAs;
      const made = value(await take()).written.obligation;
      const read = await looked(w, readObligation, { obligation: made, at: "2026-03-01" });
      assert.deepEqual(read.fields.source, { kind: "norm", norm: adopted, path: null });
      const propose = (source: unknown) =>
        act(w, proposeToObligations, { request: requestId(2), proposal: proposal(source) }, w.ctx.assistant);
      refusedWith(await propose({ ...pending, proposal: UNHELD_PROPOSAL }), "norm_unknown");
      refusedWith(await propose({ ...pending, colour: 1 }), "arguments_malformed");
    },
});
