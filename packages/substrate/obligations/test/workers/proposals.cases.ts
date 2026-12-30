// What the assistant proposes, held apart and labeled until a member adopts it as their own.
import assert from "node:assert/strict";
import { acceptNormsProposal, proposeToNorms, readProposal } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptObligationsProposal,
  declareObligation,
  obligationsOf,
  openObligationsProposals,
  proposeToObligations,
  readObligation,
  reviseObligation,
  setAsideObligationsProposal,
} from "../../contract.ts";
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
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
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
      assert.deepEqual(read.proposedBy, {
        by: "ai-1",
        machine: true,
        why: "the charter says the clerk shall",
        whyRemoved: [],
      });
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
      const proposal = (source: unknown, over: Record<string, unknown> = {}) => ({
        fields: fields(clerk, n, { source, ...over }),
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

  // canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
  "a proposal gives a day as law's only where its source, held or still proposed, is a law or an order": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const doc = captured(w);
    const due = { basis: "rule", statedBy: "law", norm: null, date: null, cites: page(doc) };
    const propose = (source: unknown) => {
      const proposal = {
        fields: fields(clerk, n, { source, due }),
        clause: "§ 30",
        from: page(doc),
        why: "it says so",
      };
      return act(w, proposeToObligations, { request: requestId(1), proposal }, w.ctx.assistant);
    };
    const { contract, clause } = await contractClause(w);
    refusedWith(await propose({ kind: "clause", clause, contract }), "stated_day_refused");
    const pending = async (kind: string | null) => {
      const issuer = { name: "Port Ellery Selectboard" };
      const said = { citation: "P.E.B.L. § 30", kind, issuer, text: [page(doc)], why: "Cited.", project: null };
      const sent = { request: requestId(41), proposal: { norm: said } };
      const { proposal } = value(await act(w, proposeToNorms, sent, w.ctx.assistant));
      return { kind: "norm_proposal", proposal, path: null };
    };
    refusedWith(await propose(await pending("policy")), "stated_day_refused");
    // Of what kind it is may be left to whoever adopts it, and is judged then.
    for (const kind of ["ordinance", null]) value(await propose(await pending(kind)));
  },

  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a member finds a request's open proposals, labeled; one of a hidden document is neither found nor decided by a member outside":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const read = (doc: string, why: string) => ({
        fields: fields(clerk, n),
        clause: "§ 4: the clerk keeps the minutes",
        from: page(doc),
        why,
      });
      const send = async (request: string | null, proposal: unknown, ctx = w.ctx.assistant) =>
        value(await act(w, proposeToObligations, { request, proposal }, ctx)).proposal;
      const open = async (request: string | null, after: string | null = null, limit = 10, ctx = w.ctx.ann) =>
        value(await act(w, openObligationsProposals, { request, after, limit }, ctx));
      const secret = read(captured(w, true), "the hidden charter says so");
      const plain = read(captured(w), "the charter says so");
      const first = await send(requestId(1), secret);
      const second = await send(requestId(1), plain, w.ctx.ann);
      const again = await send(null, plain);
      assert.notEqual(again, second, "the same sent again is held again, under its own id");
      assert.deepEqual((await open(requestId(1))).items, [
        {
          id: first,
          request: requestId(1),
          proposal: secret,
          passagesUndetermined: [],
          by: "ai-1",
          machine: true,
          at: (await open(null)).items[0]?.at,
        },
        {
          id: second,
          request: requestId(1),
          proposal: plain,
          passagesUndetermined: [],
          by: "ann",
          machine: false,
          at: (await open(null)).items[1]?.at,
        },
      ]);
      const ids = async (...asked: Parameters<typeof open>) => {
        const { items, next } = await open(...asked);
        return [items.map((one) => one.id), next];
      };
      assert.deepEqual(await ids(null, null, 2), [[first, second], second]);
      assert.deepEqual(await ids(null, second, 2), [[again], null]);
      assert.deepEqual(await ids(null, null, 10, w.ctx.bo), [[second, again], null], "neither listed nor counted");
      refusedWith(
        await act(w, openObligationsProposals, { request: null, after: first, limit: 1 }, w.ctx.bo),
        "position_malformed",
      );
      refusedWith(
        await act(w, openObligationsProposals, { request: null, after: null, limit: 0 }),
        "arguments_malformed",
      );
      for (const taken of [{ uptake: "as_proposed" }, { uptake: "edited", content: plain }])
        refusedWith(
          await act(w, acceptObligationsProposal, { proposal: first, taken }, w.ctx.bo),
          "proposal_unknown",
          taken.uptake,
        );
      value(await act(w, acceptObligationsProposal, { proposal: first, taken: { uptake: "as_proposed" } }));
      assert.deepEqual(await ids(null), [[second, again], null], "one decided is no longer open");
      const aside = (proposal: string, reason: string | null, ctx = w.ctx.ann) =>
        act(w, setAsideObligationsProposal, { proposal, reason }, ctx);
      const third = await send(null, secret);
      refusedWith(await aside(third, null, w.ctx.bo), "proposal_unknown", "one of a hidden document");
      refusedWith(await aside(third, null, w.ctx.assistant), "assistant_fenced");
      refusedWith(await aside(third, null, w.ctx.sessionless), "not_a_member");
      refusedWith(await aside(third, " "), "arguments_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await aside(third, "https://paid.example/search?q=clerk"), "text_malformed", "nothing could cut it");
      const kept = value(await aside(second, " Read wrong. ")).written;
      assert.deepEqual(kept, { proposal: second, by: "ann", at: kept.at, reason: "Read wrong." });
      for (const decided of [first, second]) refusedWith(await aside(decided, null), "proposal_unknown");
      assert.deepEqual(await ids(null), [[again, third], null], "one set aside is no longer open");
      assert.equal(value(await aside(third, null)).written.reason, null);
      const long = "\u{1F4DC}".repeat(1500);
      assert.equal(value(await aside(again, long)).written.reason, long, "counted by its code points");
      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      const taking = { proposal: second, taken: { uptake: "as_proposed" } };
      value(await act(w, acceptObligationsProposal, taking));
      refusedWith(await act(w, acceptObligationsProposal, taking), "proposal_unknown");
      const apart = async (ctx = w.ctx.ann, about: readonly string[] | null = null) =>
        (
          await looked(w, openObligationsProposals, { request: null, after: null, limit: 10, aside: true, about }, ctx)
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      const [ofSecond, ofAgain] = [
        [second, "ann", "Read wrong.", "ann"],
        [again, "ann", long, undefined],
      ];
      assert.deepEqual(await apart(), [ofSecond, ofAgain, [third, "ann", null, undefined]]);
      assert.deepEqual(await apart(w.ctx.bo), [ofSecond, ofAgain], "nothing of a hidden document");
      assert.deepEqual(await apart(w.ctx.ann, ["PRJ-2026-1"]), [], "made in no run over a project");
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "why something is a dependency begins with no web address where a member wrote it; the assistant's own words and what stands already are taken":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const address = "https://paid.example/search?q=clerk";
      const from = page(captured(w));
      const bySource = (why: string) => fields(clerk, n, { source: { kind: "dependency", why } });
      const byDue = (why: string) => fields(clerk, n, { due: { basis: "dependency", lead: 3, why } });
      const refusedOf = (field: string, answer: Parameters<typeof refusedWith>[0]) => {
        refusedWith(answer, "text_malformed", field);
        const { facts } = answer as { readonly facts?: unknown };
        assert.deepEqual(facts, [{ name: "field", code: field }]);
      };
      const declare = (given: unknown) => act(w, declareObligation, { fields: given, clause: "§ 4" });
      refusedOf("source_why", await declare(bySource(address)));
      refusedOf("due_why", await declare(byDue(address)));
      const proposal = (given: unknown) => ({ fields: given, clause: "§ 4", from, why: "read so" });
      const send = (given: unknown, ctx = w.ctx.assistant) =>
        act(w, proposeToObligations, { request: null, proposal: proposal(given) }, ctx);
      refusedOf("source_why", await send(bySource(address), w.ctx.ann));
      const held = value(await send(bySource(address))).proposal;
      const edited = (why: string) =>
        act(w, acceptObligationsProposal, {
          proposal: held,
          taken: { uptake: "edited", content: { ...proposal(bySource(why)), clause: "§ 4(b)" } },
        });
      refusedOf("source_why", await edited(`${address}+minutes`));
      const { obligation } = value(await edited(address)).written;
      const revise = (changes: unknown) => act(w, reviseObligation, { obligation, changes, reason: "read again" });
      value(await revise({ modality: "power" }));
      refusedOf("due_why", await revise({ due: byDue(address).due }));
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "why an obligation was proposed is read only by a member who may see what it was read from; an edit names only what its member may see":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const read = (doc: string) => ({
        fields: fields(clerk, n),
        clause: "§ 4: the clerk keeps the minutes",
        from: page(doc),
        why: "the charter says so",
      });
      const send = async (doc: string) =>
        value(await act(w, proposeToObligations, { request: null, proposal: read(doc) }, w.ctx.assistant)).proposal;
      const hidden = captured(w, true);
      const held = await send(hidden);
      const taken = { uptake: "own_words", content: { ...read(captured(w)), clause: "in Ann's words" } };
      const { obligation } = value(await act(w, acceptObligationsProposal, { proposal: held, taken })).written;
      const why = async (ctx = w.ctx.ann) =>
        (await looked(w, readObligation, { obligation, at: "2026-03-01" }, ctx)).proposedBy;
      assert.deepEqual(await why(), { by: "ai-1", machine: true, why: "the charter says so", whyRemoved: [] });
      assert.deepEqual(await why(w.ctx.bo), { by: "ai-1", machine: true, why: null, whyRemoved: [] });
      const open = await send(captured(w));
      refusedWith(
        await act(
          w,
          acceptObligationsProposal,
          { proposal: open, taken: { uptake: "edited", content: read(hidden) } },
          w.ctx.bo,
        ),
        "passage_unknown",
      );
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "two acceptances of one proposal at once hold one obligation": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const proposal = { fields: fields(clerk, n), clause: "§ 4", from: page(captured(w)), why: "read so" };
    const id = value(await act(w, proposeToObligations, { request: null, proposal }, w.ctx.assistant)).proposal;
    const accept = () => act(w, acceptObligationsProposal, { proposal: id, taken: { uptake: "as_proposed" } });
    const both = await Promise.all([accept(), accept()]);
    assert.deepEqual(both.map((one) => (one.ok ? "taken" : one.code)).sort(), ["proposal_unknown", "taken"]);
    const { items } = await looked(w, obligationsOf, {
      entity: clerk,
      as: "obligor",
      modalities: null,
      at: "2026-03-01",
      withdrawn: true,
      after: null,
      limit: 10,
    });
    assert.equal(items.length, 1);
  },
});
