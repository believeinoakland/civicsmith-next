// Trails and attributions, a fund's type, and what the assistant proposes.

import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  actInSet,
  createSet,
  factsFromPassage,
  fundTypeOf,
  openMoneyProposals,
  proposeToMoney,
  readFact,
  readSet,
  setAsideMoneyProposal,
  setFundType,
  setsOf,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  fact,
  failUptakes,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  requestId,
  value,
  world,
  wrote,
  ZONE,
} from "./support.ts";

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is told to those who see that project alone": async (s) => {
    const w = await world(s);
    const a = await fact(w, document(w));
    const trail = { purpose: "trail", label: "Paving", concerns: null, focus: null, reason: "To follow it." };
    const { set } = await wrote(w, createSet, trail);
    const sent = { request: null, proposal: { inclusion: { set, fact: a, reason: "What we look into names it." } } };
    const { proposal } = await looked(w, proposeToMoney, sent, w.ctx.inRun);
    const told = async (ctx: CallContext) => [
      (await looked(w, readSet, { set, at: null }, ctx)).proposed.length,
      (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9 }, ctx)).items.length,
    ];
    assert.deepEqual(
      [await told(w.ctx.ann), await told(w.ctx.bo)],
      [
        [1, 1],
        [0, 0],
      ],
    );
    const taken = { proposal, taken: { uptake: "as_proposed" }, reason: "It names the same work." };
    refusedWith(await act(w, acceptMoneyProposal, taken, w.ctx.bo), "proposal_unknown");
    refusedWith(await act(w, setAsideMoneyProposal, { proposal, reason: null }, w.ctx.bo), "proposal_unknown");
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    value(await act(w, setAsideMoneyProposal, { proposal, reason: null }));
    const over = w.ctx.inRun.run?.context;
    const about = over?.kind === "project" ? [over.item] : [];
    const apart = async (ctx: CallContext) =>
      (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9, aside: true, about }, ctx)).items;
    assert.deepEqual([(await apart(w.ctx.ann)).map(({ id }) => id), await apart(w.ctx.bo)], [[proposal], []]);
    refusedWith(await act(w, acceptMoneyProposal, taken, w.ctx.bo), "proposal_unknown");
    value(await act(w, acceptMoneyProposal, taken));
  },

  // canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
  // canon:te25x3 — An attribution concerns exactly one contract
  // canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
  "a trail may focus on a project the member sees; an attribution concerns one contract": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const city = await entity(w, "body", "Town of Harbor");
    const trail = await wrote(w, createSet, {
      purpose: "trail",
      label: "Paving money",
      concerns: null,
      focus: PROJECT_A,
      reason: "To follow it.",
    });
    assert.match(trail.set, /^MSR-2026-\d{4}$/);
    const attribution = await wrote(w, createSet, {
      purpose: "attribution",
      label: "Paving payments",
      concerns: contract,
      focus: null,
      reason: "To follow it.",
    });
    const read = await looked(w, readSet, { set: attribution.set, at: null });
    assert.deepEqual(
      [read.purpose, read.label, read.concerns, read.focus, read.by, read.reason],
      ["attribution", "Paving payments", contract, null, "ann", "To follow it."],
    );
    refusedWith(
      await act(w, createSet, {
        purpose: "attribution",
        label: "x",
        concerns: city,
        focus: null,
        reason: "To follow it.",
      }),
      "not_a_contract",
    );
    refusedWith(
      await act(w, createSet, {
        purpose: "attribution",
        label: "x",
        concerns: null,
        focus: null,
        reason: "To follow it.",
      }),
      "not_a_contract",
    );
    refusedWith(
      await act(w, createSet, {
        purpose: "attribution",
        label: "x",
        concerns: "ENT-2026-9999",
        focus: null,
        reason: "To follow it.",
      }),
      "entity_unknown",
    );
    refusedWith(
      await act(w, createSet, {
        purpose: "trail",
        label: "x",
        concerns: contract,
        focus: null,
        reason: "To follow it.",
      }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, createSet, {
        purpose: "trail",
        label: "x",
        concerns: null,
        focus: PROJECT_B,
        reason: "To follow it.",
      }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, createSet, { purpose: "ledger", label: "x", concerns: null, focus: null, reason: "To follow it." }),
      "vocabulary_unknown",
    );
    refusedWith(
      await act(w, createSet, { purpose: "trail", label: " ", concerns: null, focus: null, reason: "To follow it." }),
      "text_malformed",
    );
    refusedWith(
      await act(
        w,
        createSet,
        { purpose: "trail", label: "x", concerns: null, focus: null, reason: "To follow it." },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
    assert.equal((await looked(w, readSet, { set: trail.set, at: null })).focus, PROJECT_A);
    assert.equal((await looked(w, readSet, { set: trail.set, at: null }, w.ctx.bo)).focus, null);
  },

  // canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
  // canon:b93jzv — Where no identifier joins a payment to a contract, a member may attribute it, and the read says so
  "each inclusion and exclusion is a member's act with a reason; the latest governs, every act kept and read as of a moment":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const hidden = document(w, true);
      const a = await fact(w, doc);
      const b = await fact(w, hidden);
      const { set } = await wrote(w, createSet, {
        purpose: "trail",
        label: "Paving money",
        concerns: null,
        focus: null,
        reason: "To follow it.",
      });
      const first = await wrote(w, actInSet, { set, fact: a, act: "include", reason: "the same vendor" });
      assert.deepEqual([first.fact, first.act, first.reason, first.by], [a, "include", "the same vendor", "ann"]);
      refusedWith(await act(w, actInSet, { set, fact: a, act: "include", reason: "again" }), "act_standing");
      w.clock.advance(1000);
      const moment = new Date(w.clock.now() - 1).toISOString();
      await wrote(w, actInSet, { set, fact: a, act: "exclude", reason: "a different job" });
      await wrote(w, actInSet, { set, fact: b, act: "include", reason: "the same job" });
      const now = await looked(w, readSet, { set, at: null });
      assert.deepEqual(
        now.included.map((one) => one.fact),
        [b],
      );
      assert.deepEqual(
        now.acts.map((one) => [one.fact, one.act]),
        [
          [a, "include"],
          [a, "exclude"],
          [b, "include"],
        ],
      );
      const then = await looked(w, readSet, { set, at: moment });
      assert.deepEqual(
        then.included.map((one) => [one.fact, one.reason]),
        [[a, "the same vendor"]],
      );
      const bo = await looked(w, readSet, { set, at: null }, w.ctx.bo);
      assert.deepEqual([bo.included, bo.acts.map((one) => one.fact)], [[], [a, a]]);
      refusedWith(await act(w, actInSet, { set, fact: a, act: "count", reason: "x" }), "vocabulary_unknown");
      refusedWith(await act(w, actInSet, { set, fact: a, act: "include", reason: "" }), "text_malformed");
      refusedWith(
        await act(w, actInSet, { set: "MSR-2026-9999", fact: a, act: "include", reason: "x" }),
        "set_unknown",
      );
      refusedWith(await act(w, actInSet, { set, fact: b, act: "exclude", reason: "x" }, w.ctx.bo), "fact_unknown");
      refusedWith(
        await act(w, actInSet, { set, fact: a, act: "include", reason: "x" }, w.ctx.sessionless),
        "not_a_member",
      );
      refusedWith(await act(w, readSet, { set, at: "yesterday" }), "period_malformed");
      refusedWith(await act(w, readSet, { set: "MSR-2026-9999", at: null }), "set_unknown");
    },

  "the sets concerning a contract or focused on a project are listed by page, narrowed by purpose, as the call may see":
    async (s) => {
      const w = await world(s);
      const contract = await entity(w, "contract", "Paving contract");
      const made: string[] = [];
      for (const label of ["one", "two", "three"])
        made.push(
          (
            await wrote(w, createSet, {
              purpose: "trail",
              label,
              concerns: null,
              focus: PROJECT_A,
              reason: "To follow it.",
            })
          ).set,
        );
      const attribution = (
        await wrote(w, createSet, {
          purpose: "attribution",
          label: "x",
          concerns: contract,
          focus: null,
          reason: "To follow it.",
        })
      ).set;
      const ask = { concerns: null, focus: PROJECT_A, purpose: null, after: null, limit: 2 };
      const first = await looked(w, setsOf, ask);
      assert.deepEqual(
        first.items.map((one) => one.id),
        made.slice(0, 2),
      );
      const second = await looked(w, setsOf, { ...ask, after: first.next });
      assert.deepEqual([second.items.map((one) => one.id), second.next], [made.slice(2), null]);
      assert.deepEqual((await looked(w, setsOf, ask, w.ctx.bo)).items, []);
      const byContract = await looked(w, setsOf, { ...ask, focus: null, concerns: contract, purpose: "attribution" });
      assert.deepEqual(
        byContract.items.map((one) => one.id),
        [attribution],
      );
      assert.deepEqual(
        (await looked(w, setsOf, { ...ask, focus: null, concerns: contract, purpose: "trail" })).items,
        [],
      );
      refusedWith(await act(w, setsOf, { ...ask, concerns: contract }), "arguments_malformed");
      const ofNone = await wrote(w, createSet, {
        purpose: "trail",
        label: "Of no project",
        concerns: null,
        focus: null,
        reason: "Begun before there was a project.",
      });
      assert.deepEqual(
        (await looked(w, setsOf, { ...ask, focus: null }, w.ctx.bo)).items.map((one) => one.id),
        [ofNone.set],
      );
      refusedWith(await act(w, setsOf, { ...ask, purpose: "ledger" }), "vocabulary_unknown");
      refusedWith(await act(w, setsOf, { ...ask, focus: null, concerns: "ENT-2026-9999" }), "entity_unknown");
      refusedWith(await act(w, setsOf, { ...ask, after: "a b" }), "position_malformed");
    },

  // canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
  "a fund's type is a member's act on an entity of kind fund, citing a passage or none; the latest governs": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const general = await entity(w, "fund", "General Fund");
    const city = await entity(w, "body", "Town of Harbor");
    refusedWith(await act(w, fundTypeOf, { fund: general }), "fund_type_absent");
    assert.deepEqual(await wrote(w, setFundType, { fund: general, type: "governmental", basis: onPage(doc) }), {
      fund: general,
      type: "governmental",
    });
    await wrote(w, setFundType, { fund: general, type: "proprietary", basis: null }, w.ctx.admin);
    const held = await looked(w, fundTypeOf, { fund: general });
    assert.deepEqual([held.type, held.by, held.basis], ["proprietary", "ada", { memberWord: true }]);
    await wrote(w, setFundType, { fund: general, type: "fiduciary", basis: onPage(hidden) });
    assert.deepEqual((await looked(w, fundTypeOf, { fund: general })).basis, { passage: onPage(hidden) });
    assert.deepEqual((await looked(w, fundTypeOf, { fund: general }, w.ctx.bo)).basis, null);
    refusedWith(await act(w, setFundType, { fund: city, type: "governmental", basis: null }), "entity_unknown");
    refusedWith(await act(w, fundTypeOf, { fund: city }), "entity_unknown");
    refusedWith(await act(w, setFundType, { fund: general, type: "enterprise", basis: null }), "vocabulary_unknown");
    refusedWith(
      await act(w, setFundType, { fund: general, type: "governmental", basis: onPage(hidden) }, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await act(w, setFundType, { fund: general, type: "governmental", basis: "the CAFR" }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, setFundType, { fund: general, type: "governmental", basis: null }, w.ctx.sessionless),
      "not_a_member",
    );
  },

  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:g27nkw — The machine may propose trail inclusions, labeled
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
  "the assistant's proposals are held apart, labeled, and a member's acceptance makes the fact or the inclusion":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const a = await fact(w, doc);
      const { set } = await wrote(w, createSet, {
        purpose: "trail",
        label: "Paving",
        concerns: null,
        focus: null,
        reason: "To follow it.",
      });
      const proposed = {
        figure: "$12,000",
        kind: "expenditure",
        phase: "adopted",
        stage: null,
        basis: "budgetary",
        period: { period: { value: "2026", precision: "edtf", zone: ZONE }, fiscal: null },
        standing: { standing: "undetermined", why: "not_stated" },
        passage: onPage(doc, 3),
      };
      const { proposal: factProposal } = await looked(
        w,
        proposeToMoney,
        { request: requestId(1), proposal: { fact: proposed } },
        w.ctx.assistant,
      );
      const { proposal: inclusion } = await looked(
        w,
        proposeToMoney,
        { request: requestId(2), proposal: { inclusion: { set, fact: a, reason: "the same paving job" } } },
        w.ctx.assistant,
      );
      assert.deepEqual(
        (await looked(w, readSet, { set, at: null })).proposed.map((one) => [one.proposal, one.fact]),
        [[inclusion, a]],
      );
      assert.deepEqual((await looked(w, readSet, { set, at: null })).included, []);
      refusedWith(
        await act(
          w,
          proposeToMoney,
          {
            request: requestId(3),
            proposal: { inclusion: { set: "MSR-2026-9999", fact: a, reason: "the same paving job" } },
          },
          w.ctx.assistant,
        ),
        "set_unknown",
      );
      refusedWith(
        await act(
          w,
          proposeToMoney,
          {
            request: requestId(3),
            proposal: { inclusion: { set, fact: "MNY-2026-9999", reason: "the same paving job" } },
          },
          w.ctx.assistant,
        ),
        "fact_unknown",
      );
      refusedWith(
        await act(
          w,
          proposeToMoney,
          { request: requestId(3), proposal: { fact: { ...proposed, passage: onPage("DOC-2026-9999") } } },
          w.ctx.assistant,
        ),
        "passage_unknown",
      );
      refusedWith(
        await act(w, proposeToMoney, { request: requestId(3), proposal: { guess: true } }, w.ctx.assistant),
        "arguments_malformed",
      );
      refusedWith(
        await act(
          w,
          acceptMoneyProposal,
          { proposal: factProposal, taken: { uptake: "as_proposed" }, reason: "It is so." },
          w.ctx.assistant,
        ),
        "assistant_fenced",
      );
      refusedWith(
        await act(
          w,
          acceptMoneyProposal,
          { proposal: factProposal, taken: { uptake: "as_proposed" }, reason: "It is so." },
          w.ctx.sessionless,
        ),
        "not_a_member",
      );
      const made = await wrote(w, acceptMoneyProposal, {
        proposal: factProposal,
        taken: { uptake: "as_proposed" },
        reason: "It is so.",
      });
      const read = await looked(w, readFact, { fact: made.made });
      assert.deepEqual([read.fact.figure.asRead, read.fact.method, read.fact.by], ["$12,000", "reader", "ann"]);
      refusedWith(
        await act(w, acceptMoneyProposal, {
          proposal: factProposal,
          taken: { uptake: "as_proposed" },
          reason: "It is so.",
        }),
        "proposal_unknown",
      );
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      const linked = { inclusion: { set, fact: a, reason: "https://a.example/search?q=a+name" } };
      refusedWith(await act(w, proposeToMoney, { request: requestId(3), proposal: linked }), "text_malformed");
      refusedWith(
        await act(w, acceptMoneyProposal, {
          proposal: inclusion,
          taken: { uptake: "edited", content: linked },
          reason: "It is so.",
        }),
        "text_malformed",
      );
      assert.deepEqual(
        await wrote(w, acceptMoneyProposal, {
          proposal: inclusion,
          taken: { uptake: "as_proposed" },
          reason: "It is so.",
        }),
        {
          made: null,
        },
      );
      const after = await looked(w, readSet, { set, at: null });
      assert.deepEqual([after.included.map((one) => one.fact), after.proposed], [[a], []]);
      const { proposal: lent } = await looked(
        w,
        proposeToMoney,
        { request: requestId(4), proposal: { fact: proposed } },
        w.ctx.assistant,
      );
      refusedWith(
        await act(w, acceptMoneyProposal, {
          proposal: lent,
          taken: { uptake: "edited", content: { fact: { ...proposed, kind: "loan" } } },
          reason: "It is so.",
        }),
        "vocabulary_unknown",
      );
      const { proposal: again } = await looked(
        w,
        proposeToMoney,
        { request: requestId(5), proposal: { inclusion: { set, fact: a, reason: "the same paving job" } } },
        w.ctx.assistant,
      );
      refusedWith(
        await act(w, acceptMoneyProposal, { proposal: again, taken: { uptake: "as_proposed" }, reason: "It is so." }),
        "act_standing",
      );
    },

  // canon:3c03sk — Proposal
  // canon:g27nkw — The machine may propose trail inclusions, labeled
  "proposals of one request, or of none, are each held under their own id, and taking one up leaves the others": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const facts = [
      await fact(w, doc),
      await fact(w, doc, { figure: "$7.00" }),
      await fact(w, doc, { figure: "$8.00" }),
    ];
    const { set } = await wrote(w, createSet, {
      purpose: "trail",
      label: "Paving",
      concerns: null,
      focus: null,
      reason: "To follow it.",
    });
    const ids: string[] = [];
    for (const [n, one] of facts.entries()) {
      const request = n < 2 ? requestId(1) : null;
      const proposal = { inclusion: { set, fact: one, reason: `job ${n}` } };
      ids.push((await looked(w, proposeToMoney, { request, proposal }, w.ctx.assistant)).proposal);
    }
    const proposed = async () => (await looked(w, readSet, { set, at: null })).proposed;
    assert.deepEqual(
      (await proposed()).map((one) => [one.proposal, one.fact]),
      facts.map((one, n) => [ids[n], one]),
    );
    assert.equal(new Set(ids).size, 3);
    for (const [n, left] of [
      [1, [ids[0], ids[2]]],
      [2, [ids[0]]],
    ] as const) {
      await wrote(w, acceptMoneyProposal, { proposal: ids[n], taken: { uptake: "as_proposed" }, reason: `job ${n}` });
      assert.deepEqual(
        (await proposed()).map((one) => one.proposal),
        left,
      );
    }
    const { included } = await looked(w, readSet, { set, at: null });
    assert.deepEqual(
      new Map(included.map((one) => [one.fact, one.reason])),
      new Map([
        [facts[1], "job 1"],
        [facts[2], "job 2"],
      ] as never),
    );
  },

  "an exclusion after a proposal decides it as an inclusion would": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const a = await fact(w, doc);
    const { set } = await wrote(w, createSet, {
      purpose: "trail",
      label: "Paving",
      concerns: null,
      focus: null,
      reason: "To follow it.",
    });
    await looked(
      w,
      proposeToMoney,
      { request: requestId(1), proposal: { inclusion: { set, fact: a, reason: "the same paving job" } } },
      w.ctx.assistant,
    );
    w.clock.advance(5);
    await wrote(w, actInSet, { set, fact: a, act: "exclude", reason: "another job" });
    const read = await looked(w, readSet, { set, at: null });
    assert.deepEqual([read.proposed, read.included], [[], []]);
  },

  // canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
  // canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
  // canon:g27nkw — The machine may propose trail inclusions, labeled
  "an inclusion taken up from a proposal is held with the reason the member took up, and only a trail takes one":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const a = await fact(w, doc);
      const b = await fact(w, doc, { figure: "$7.00" });
      const { set } = await wrote(w, createSet, {
        purpose: "trail",
        label: "Paving",
        concerns: null,
        focus: null,
        reason: "To follow it.",
      });
      const propose = (request: number, inclusion: Record<string, unknown>) =>
        act(w, proposeToMoney, { request: requestId(request), proposal: { inclusion } }, w.ctx.assistant);
      const first = value(await propose(1, { set, fact: a, reason: "the same paving job" })).proposal;
      const second = value(await propose(2, { set, fact: b, reason: "it looks alike" })).proposal;
      await wrote(w, acceptMoneyProposal, {
        proposal: first,
        taken: { uptake: "as_proposed" },
        reason: "the same paving job",
      });
      await wrote(w, acceptMoneyProposal, {
        proposal: second,
        taken: { uptake: "edited", content: { inclusion: { set, fact: b, reason: "the same paving job" } } },
        reason: "the second invoice of that job",
      });
      const read = await looked(w, readSet, { set, at: null });
      assert.deepEqual(
        read.included.map((one) => [one.fact, one.reason, one.by]).sort(),
        [
          [a, "the same paving job", "ann"],
          [b, "the second invoice of that job", "ann"],
        ].sort(),
      );
      refusedWith(await propose(3, { set, fact: a }), "arguments_malformed");
      refusedWith(await propose(3, { set, fact: a, reason: " " }), "arguments_malformed");
      const contract = await entity(w, "contract", "Paving contract");
      const attribution = await wrote(w, createSet, {
        purpose: "attribution",
        label: "Paving payments",
        concerns: contract,
        focus: null,
        reason: "To follow it.",
      });
      refusedWith(await propose(3, { set: attribution.set, fact: a, reason: "paid on it" }), "arguments_malformed");
    },

  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a member finds a request's open proposals, labeled; one of a hidden document is neither found nor decided by a member outside":
    async (s) => {
      const w = await world(s);
      const read = (doc: string) => ({
        fact: {
          figure: "$12,000",
          kind: "expenditure",
          phase: "adopted",
          stage: null,
          basis: "budgetary",
          period: { period: { value: "2026", precision: "edtf", zone: ZONE }, fiscal: null },
          standing: { standing: "undetermined", why: "not_stated" },
          passage: onPage(doc, 3),
        },
      });
      const send = async (request: string | null, proposal: unknown, ctx = w.ctx.assistant) =>
        value(await act(w, proposeToMoney, { request, proposal }, ctx)).proposal;
      const open = async (request: string | null, after: string | null = null, limit = 10, ctx = w.ctx.ann) =>
        value(await act(w, openMoneyProposals, { request, after, limit }, ctx));
      const secret = read(document(w, true));
      const plain = read(document(w));
      const first = await send(requestId(1), secret);
      const second = await send(requestId(1), plain, w.ctx.ann);
      const again = await send(null, plain);
      assert.notEqual(again, second, "the same sent again is held again, under its own id");
      assert.deepEqual((await open(requestId(1))).items, [
        {
          id: first,
          request: requestId(1),
          proposal: secret,
          by: "ai-1",
          machine: true,
          at: (await open(null)).items[0]?.at,
        },
        {
          id: second,
          request: requestId(1),
          proposal: plain,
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
        await act(w, openMoneyProposals, { request: null, after: first, limit: 1 }, w.ctx.bo),
        "position_malformed",
      );
      refusedWith(await act(w, openMoneyProposals, { request: null, after: null, limit: 0 }), "arguments_malformed");
      for (const taken of [{ uptake: "as_proposed" }, { uptake: "edited", content: plain }])
        refusedWith(
          await act(w, acceptMoneyProposal, { proposal: first, taken, reason: "It is so." }, w.ctx.bo),
          "proposal_unknown",
          taken.uptake,
        );
      value(
        await act(w, acceptMoneyProposal, { proposal: first, taken: { uptake: "as_proposed" }, reason: "It is so." }),
      );
      assert.deepEqual(await ids(null), [[second, again], null], "one decided is no longer open");
      const aside = (proposal: string, reason: string | null, ctx = w.ctx.ann) =>
        act(w, setAsideMoneyProposal, { proposal, reason }, ctx);
      const third = await send(null, secret);
      refusedWith(await aside(third, null, w.ctx.bo), "proposal_unknown", "one of a hidden document");
      refusedWith(await aside(third, null, w.ctx.assistant), "assistant_fenced");
      refusedWith(await aside(third, null, w.ctx.sessionless), "not_a_member");
      refusedWith(await aside(third, " "), "arguments_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await aside(second, "https://paid.example/?q=paving"), "text_malformed");
      const kept = value(await aside(second, " Read wrong. ")).written;
      assert.deepEqual(kept, { proposal: second, by: "ann", at: kept.at, reason: "Read wrong." });
      for (const decided of [first, second]) refusedWith(await aside(decided, null), "proposal_unknown");
      assert.deepEqual(await ids(null), [[again, third], null], "one set aside is no longer open");
      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      value(await aside(third, "Of another job."));
      const apart = async (ctx = w.ctx.ann, about: readonly string[] | null = null) =>
        (
          await looked(w, openMoneyProposals, { request: null, after: null, limit: 10, aside: true, about }, ctx)
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      const taking = { proposal: second, taken: { uptake: "as_proposed" }, reason: "It is so." };
      value(await act(w, acceptMoneyProposal, taking));
      refusedWith(await act(w, acceptMoneyProposal, taking), "proposal_unknown");
      const ofSecond = [second, "ann", "Read wrong.", "ann"];
      assert.deepEqual(await apart(), [ofSecond, [third, "ann", "Of another job.", undefined]]);
      assert.deepEqual(await apart(w.ctx.bo), [ofSecond], "nothing of a hidden document");
      assert.deepEqual(await apart(w.ctx.ann, ["PRJ-2026-1"]), [], "made in no run over a project");
      const { set } = await wrote(w, createSet, {
        purpose: "trail",
        label: "Paving",
        concerns: null,
        focus: null,
        reason: "To follow it.",
      });
      const a = await fact(w, document(w));
      const inclusion = { inclusion: { set, fact: a, reason: "the same paving job" } };
      const including = await send(requestId(2), inclusion);
      assert.deepEqual(await ids(requestId(2)), [[including], null]);
      w.clock.advance(5);
      await wrote(w, actInSet, { set, fact: a, act: "exclude", reason: "another job" });
      assert.deepEqual(await ids(requestId(2)), [[], null], "a member's own act in the trail decided it");
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "two acceptances at once make one act, and an act whose uptake is not kept is not kept either": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const a = await fact(w, doc);
    const { set } = await wrote(w, createSet, {
      purpose: "trail",
      label: "Paving",
      concerns: null,
      focus: null,
      reason: "To follow it.",
    });
    const read = (doc: string) => ({
      fact: {
        figure: "$12,000",
        kind: "expenditure",
        phase: "adopted",
        stage: null,
        basis: "budgetary",
        period: { period: { value: "2026", precision: "edtf", zone: ZONE }, fiscal: null },
        standing: { standing: "undetermined", why: "not_stated" },
        passage: onPage(doc, 3),
      },
    });
    const proposals = [read(doc), { inclusion: { set, fact: a, reason: "the same paving job" } }];
    const held = async () => [
      (await looked(w, factsFromPassage, { passage: onPage(doc, 3), limit: 10 })).facts.length,
      (await looked(w, readSet, { set, at: null })).acts.length,
    ];
    for (const proposal of proposals) {
      const id = (await looked(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant)).proposal;
      const accept = () =>
        act(w, acceptMoneyProposal, { proposal: id, taken: { uptake: "as_proposed" }, reason: "It is so." });
      const before = await held();
      const mend = failUptakes(s);
      await assert.rejects(accept(), TypeError);
      mend();
      assert.deepEqual(await held(), before, `nothing of the act stands: ${Object.keys(proposal)}`);
      const both = await Promise.all([accept(), accept()]);
      assert.deepEqual(both.map((one) => (one.ok ? "taken" : one.code)).sort(), ["proposal_unknown", "taken"]);
    }
    assert.deepEqual(await held(), [1, 1]);
  },
});
