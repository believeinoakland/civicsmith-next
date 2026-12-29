// What the assistant proposes, held apart and labeled, and the member's act that takes it up.
import assert from "node:assert/strict";
import type { RunId } from "@civicsmith/kernel-ops";
import { entitiesByAlias } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptOrganisationsProposal,
  type Line,
  linesOf,
  openOrganisationsProposals,
  proposeToOrganisations,
  readLine,
  setAsideOrganisationsProposal,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  failUptakes,
  looked,
  onPage,
  PROJECT_A,
  refusedWith,
  requestId,
  UNHELD_PROPOSAL,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
  "a proposed person or line is held apart until a member takes it up as their own act; a match makes nothing": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const kim = await entity(w, "person", "Kim Ray");
    const office = await entity(w, "office", "Town Clerk");
    const propose = (n: number, proposal: unknown, ctx = w.ctx.assistant) =>
      act(w, proposeToOrganisations, { request: requestId(n), proposal }, ctx);
    const jo = value(await propose(1, { person: { label: "Jo Park", passage: onPage(doc) } })).proposal;
    const lineProposal = {
      kind: "holds",
      from: pat,
      to: office,
      role: null,
      capacity: "appointed",
      passage: onPage(doc),
    };
    const holds = value(await propose(2, { line: lineProposal })).proposal;
    const matching = await propose(3, {
      match: { a: pat, candidate: { person: kim, fields: ["names"], earns: { scale: "connection", letter: "C" } } },
    });
    refusedWith(await propose(4, { person: { label: "Jo", passage: onPage(hidden) } }, w.ctx.bo), "passage_unknown");
    refusedWith(await propose(5, { line: { ...lineProposal, to: "ENT-2026-9999" } }), "entity_refused");
    refusedWith(await propose(6, { thing: {} }), "arguments_malformed");
    refusedWith(
      await propose(6, { line: { ...lineProposal, capacity: "boss" } }),
      "arguments_malformed",
      "off its list",
    );
    const candidate = { person: kim, fields: [], earns: { scale: "connection", letter: "C" } };
    for (const odd of [
      { probability: 0.93 },
      { fields: "anything" },
      { fields: [{ field: "dates", here: "birth 1970-01-02", there: "" }] },
      { fields: ["birth 1970-01-02"] },
      { earns: 1 },
    ])
      refusedWith(
        await propose(6, { match: { a: pat, candidate: { ...candidate, ...odd } } }),
        "arguments_malformed",
        `a match explained by ${JSON.stringify(odd)}`,
      );
    const about = async (proposal: unknown) => {
      const refused = await propose(5, proposal);
      return refused.ok || !("facts" in refused) ? null : refused.facts;
    };
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const nobody = "ENT-2026-9999";
    for (const [proposal, field] of [
      [{ line: { ...lineProposal, from: nobody } }, "from"],
      [{ line: { ...lineProposal, to: nobody } }, "to"],
      [{ match: { a: nobody, candidate } }, "a"],
      [{ match: { a: pat, candidate: { ...candidate, person: nobody } } }, "person"],
    ] as const)
      assert.deepEqual(await about(proposal), [{ name: "field", value: field }]);
    const accept = (proposal: string, taken: unknown = { uptake: "as_proposed" }) =>
      act(w, acceptOrganisationsProposal, { proposal, taken });
    refusedWith(
      await act(w, acceptOrganisationsProposal, { proposal: jo, taken: { uptake: "as_proposed" } }, w.ctx.sessionless),
      "not_a_member",
    );
    const person = await wrote(w, acceptOrganisationsProposal, {
      proposal: jo,
      taken: { uptake: "as_proposed" },
    });
    assert.match(String(person.made), /^ENT-/);
    refusedWith(await accept(jo), "proposal_unknown", "already taken up");
    refusedWith(await accept(requestId(1)), "arguments_malformed", "an acceptance names a proposal, not its request");
    refusedWith(await accept(UNHELD_PROPOSAL), "proposal_unknown");
    const edited = await wrote(w, acceptOrganisationsProposal, {
      proposal: holds,
      taken: { uptake: "edited", content: { line: { ...lineProposal, capacity: "elected" } } },
    });
    const read = await looked<unknown, Line, string>(w, readLine, { line: edited.made });
    assert.equal(read.capacity, "elected");
    assert.equal(read.by, "ann");
    assert.equal(read.machineWritten, false);
    assert.deepEqual(read.valid.valid.from, null, "a proposed line states no date");
    assert.deepEqual(
      await wrote(w, acceptOrganisationsProposal, {
        proposal: value(matching).proposal,
        taken: { uptake: "as_proposed" },
      }),
      { made: null },
    );
    const reworded = value(await propose(8, { line: lineProposal })).proposal;
    const own = await wrote(w, acceptOrganisationsProposal, {
      proposal: reworded,
      taken: { uptake: "own_words", content: { line: { ...lineProposal, capacity: "acting" } } },
    });
    assert.equal(
      (await looked<unknown, Line, string>(w, readLine, { line: own.made })).capacity,
      "acting",
      "no kind here vouches, so a member's own words are taken as any uptake",
    );
    const misfit = value(await propose(7, { line: { ...lineProposal, capacity: null } })).proposal;
    refusedWith(await accept(misfit), "vocabulary_unknown", "accepting refuses as recordLine does");
    refusedWith(
      await accept(misfit, { uptake: "edited", content: { line: { ...lineProposal, capacity: "boss" } } }),
      "vocabulary_unknown",
      "an edited one too",
    );
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a proposed person whose name holds a telephone number or a street address is refused, and the proposal stays open":
    async (s) => {
      const w = await world(s);
      for (const [label, code] of [
        ["Jo Park (510) 555-0100", "phone_in_text"],
        ["Jo Park, 12 Quay Street", "street_address_in_text"],
      ] as const) {
        const proposal = value(
          await act(
            w,
            proposeToOrganisations,
            { request: null, proposal: { person: { label, passage: onPage(document(w)) } } },
            w.ctx.assistant,
          ),
        ).proposal;
        refusedWith(
          await act(w, acceptOrganisationsProposal, { proposal, taken: { uptake: "as_proposed" } }),
          code,
          label,
        );
        const open = value(await act(w, openOrganisationsProposals, { request: null, after: null, limit: 10 }));
        assert.ok(open.items.some((one) => one.id === proposal));
      }
    },

  // canon:3c03sk — Proposal
  "proposals of one request, or of none, are each held under their own id, and taking one up leaves the others": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const from = await entity(w, "person", "Pat Lee");
    const to = await entity(w, "office", "Town Clerk");
    const capacities = ["appointed", "elected", "acting"];
    const ids: string[] = [];
    for (const [n, capacity] of capacities.entries()) {
      const request = n < 2 ? requestId(1) : null;
      const proposal = { line: { kind: "holds", from, to, role: null, capacity, passage: onPage(doc) } };
      ids.push(value(await act(w, proposeToOrganisations, { request, proposal }, w.ctx.assistant)).proposal);
    }
    assert.equal(new Set(ids).size, 3);
    for (const taken of [2, 1, 0]) {
      const { made } = await wrote(w, acceptOrganisationsProposal, {
        proposal: ids[taken],
        taken: { uptake: "as_proposed" },
      });
      assert.equal((await looked<unknown, Line, string>(w, readLine, { line: made })).capacity, capacities[taken]);
    }
  },

  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a member finds a request's open proposals, labeled; one of a hidden document is neither found nor decided by a member outside":
    async (s) => {
      const w = await world(s);
      const send = async (request: string | null, proposal: unknown, ctx = w.ctx.assistant) =>
        value(await act(w, proposeToOrganisations, { request, proposal }, ctx)).proposal;
      const open = async (request: string | null, after: string | null = null, limit = 10, ctx = w.ctx.ann) =>
        value(await act(w, openOrganisationsProposals, { request, after, limit }, ctx));
      const secret = { person: { label: "Jo Park", passage: onPage(document(w, true)) } };
      const plain = { person: { label: "Pat Lee", passage: onPage(document(w)) } };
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
        await act(w, openOrganisationsProposals, { request: null, after: first, limit: 1 }, w.ctx.bo),
        "position_malformed",
      );
      refusedWith(
        await act(w, openOrganisationsProposals, { request: null, after: null, limit: 0 }),
        "arguments_malformed",
      );
      for (const taken of [{ uptake: "as_proposed" }, { uptake: "edited", content: plain }])
        refusedWith(
          await act(w, acceptOrganisationsProposal, { proposal: first, taken }, w.ctx.bo),
          "proposal_unknown",
          taken.uptake,
        );
      value(await act(w, acceptOrganisationsProposal, { proposal: first, taken: { uptake: "as_proposed" } }));
      assert.deepEqual(await ids(null), [[second, again], null], "one decided is no longer open");
      const aside = (proposal: string, reason: string | null, ctx = w.ctx.ann) =>
        act(w, setAsideOrganisationsProposal, { proposal, reason }, ctx);
      const third = await send(null, secret);
      refusedWith(await aside(third, null, w.ctx.bo), "proposal_unknown", "one of a hidden document");
      refusedWith(await aside(third, null, w.ctx.assistant), "assistant_fenced");
      refusedWith(await aside(third, null, w.ctx.sessionless), "not_a_member");
      refusedWith(await aside(third, " "), "arguments_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await aside(third, "https://db.example.com/?q=jane doe"), "text_malformed");
      // As long as `parseSettingAside` takes it, counted in code points and not in units.
      const reason = `Read wrong. ${"\u{1F4DC}".repeat(1_100)}`;
      const kept = value(await aside(second, ` ${reason} `)).written;
      assert.deepEqual(kept, { proposal: second, by: "ann", at: kept.at, reason });
      for (const decided of [first, second]) refusedWith(await aside(decided, null), "proposal_unknown");
      assert.deepEqual(await ids(null), [[again, third], null], "one set aside is no longer open");
      assert.equal(value(await aside(third, null)).written.reason, null);
      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      const taking = { proposal: second, taken: { uptake: "as_proposed" } };
      value(await act(w, acceptOrganisationsProposal, taking));
      refusedWith(await act(w, acceptOrganisationsProposal, taking), "proposal_unknown");
      const apart = async (ctx = w.ctx.ann, about: readonly string[] | null = null) =>
        (
          await looked(
            w,
            openOrganisationsProposals,
            { request: null, after: null, limit: 10, aside: true, about },
            ctx,
          )
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      const ofSecond = [second, "ann", reason, "ann"];
      assert.deepEqual(await apart(), [ofSecond, [third, "ann", null, undefined]]);
      assert.deepEqual(await apart(w.ctx.bo), [ofSecond], "nothing of a hidden document");
      // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
      const context = { kind: "project", item: PROJECT_A } as const;
      const inRun = { ...w.ctx.assistant, run: { id: "RUN-1" as RunId, context } };
      const over = await send(null, plain, inRun);
      assert.deepEqual(await ids(null, null, 10, w.ctx.bo), [[again], null], "told to its project alone");
      refusedWith(await aside(over, null, w.ctx.bo), "proposal_unknown");
      value(await aside(over, "Not ours."));
      const ofRun = [over, "ann", "Not ours.", undefined];
      assert.deepEqual([await apart(w.ctx.ann, [PROJECT_A]), await apart(w.ctx.bo, [PROJECT_A])], [[ofRun], []]);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "two acceptances at once make one act, and an act whose uptake is not kept is not kept either": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const from = await entity(w, "person", "Pat Lee");
    const to = await entity(w, "office", "Town Clerk");
    const line = { kind: "holds", from, to, role: null, capacity: "appointed", passage: onPage(doc) };
    const proposals = [{ person: { label: "Jo Park", passage: onPage(doc) } }, { line }];
    const held = async () => [
      value(await act(w, entitiesByAlias, { alias: "Jo Park" })).length,
      (
        await looked(w, linesOf, {
          entity: from,
          kinds: ["holds"],
          direction: "both",
          withdrawn: false,
          after: null,
          limit: 10,
        })
      ).items.length,
    ];
    for (const proposal of proposals) {
      const id = value(await act(w, proposeToOrganisations, { request: null, proposal }, w.ctx.assistant)).proposal;
      const accept = () => act(w, acceptOrganisationsProposal, { proposal: id, taken: { uptake: "as_proposed" } });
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

  "a proposed person the registry refuses leaves the proposal open, to be taken up edited": async (s) => {
    const w = await world(s);
    const passage = onPage(document(w));
    const proposal = { person: { label: "—", passage } };
    const id = value(await act(w, proposeToOrganisations, { request: null, proposal }, w.ctx.assistant)).proposal;
    const accept = (taken: unknown) => act(w, acceptOrganisationsProposal, { proposal: id, taken });
    refusedWith(await accept({ uptake: "as_proposed" }), "text_malformed");
    value(await accept({ uptake: "edited", content: { person: { label: "Jo Park", passage } } }));
    refusedWith(await accept({ uptake: "as_proposed" }), "proposal_unknown");
  },
});
