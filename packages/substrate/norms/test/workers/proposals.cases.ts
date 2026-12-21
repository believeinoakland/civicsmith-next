// Proposals: held apart under their request, labeled with their proposer and whether machine work, never read as what
// they propose; taken up by a member's own act with their own reason, at most once; and read only by a viewer who may
// fully see the project and every passage and norm a proposal names.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  type NormsProposal,
  normsIn,
  proposals,
  proposeToNorms,
  readNorm,
  readProposal,
  roleKinds,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  norm,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  requestId,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

const proposedNorm = (doc: string, over: Record<string, unknown> = {}) => ({
  norm: {
    citation: "P.E.B.L. § 12",
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    text: [whole(doc)],
    why: "The minutes cite it.",
    project: null,
    ...over,
  },
});

const whyOf = (p: NormsProposal) => ("norm" in p ? p.norm.why : null);

const propose = (w: World, n: number, proposal: unknown, ctx = w.ctx.assistant) =>
  act(w, proposeToNorms, { request: requestId(n), proposal }, ctx);

const accept = (w: World, n: number, over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
  act(
    w,
    acceptNormsProposal,
    {
      request: requestId(n),
      taken: { uptake: "as_proposed" },
      declaration: null,
      reason: "We hold them to it.",
      ...over,
    },
    ctx,
  );

export const Cases = casesObject({
  // canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:b3280c — The machine proposes laws with their captured text, and never states the law
  "a machine's proposal is held apart, labeled as machine work, and is no norm": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 1, proposedNorm(doc)));
    assert.match(held.proposal, /^STDP-2026-\d+$/);
    const read = value(await act(w, readProposal, { proposal: held.proposal }));
    assert.deepEqual([read.by, read.machine, read.adoptedAs], ["ai-1", true, null]);
    assert.deepEqual(read.proposal, proposedNorm(doc));
    refusedWith(await act(w, readNorm, { norm: held.proposal }), "norm_unknown");
    const byMember = value(await propose(w, 2, proposedNorm(doc), w.ctx.ann));
    assert.equal(value(await act(w, readProposal, { proposal: byMember.proposal })).machine, false);
    assert.equal(value(await propose(w, 1, proposedNorm(doc, { why: "Changed." }))).proposal, held.proposal);
    assert.equal(whyOf(value(await act(w, readProposal, { proposal: held.proposal })).proposal), "Changed.");
  },

  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  // canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
  "a member takes a proposed norm up with their own reason, at most once; the norm names the proposal": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 1, proposedNorm(doc)));
    value(await accept(w, 1));
    const read = value(await act(w, readProposal, { proposal: held.proposal }));
    assert.ok(read.adoptedAs !== null);
    const n = value(await act(w, readNorm, { norm: read.adoptedAs }));
    assert.equal(n.norm.proposal, held.proposal);
    assert.equal(n.norm.reason, "We hold them to it.");
    assert.equal(n.norm.declaredBy, "ann");
    refusedWith(await accept(w, 1), "proposal_adopted");
    assert.equal(value(await propose(w, 1, proposedNorm(doc, { why: "Again." }))).proposal, held.proposal);
    assert.equal(
      whyOf(value(await act(w, readProposal, { proposal: held.proposal })).proposal),
      "The minutes cite it.",
    );
  },

  // canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  "proposing again under a request replaces only the caller's own open proposal, and its project stays": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 3, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    refusedWith(await propose(w, 3, proposedNorm(doc), w.ctx.bo), "request_taken");
    refusedWith(await propose(w, 3, proposedNorm(doc), w.ctx.assistant), "request_taken");
    const read = value(await act(w, readProposal, { proposal: held.proposal }));
    assert.deepEqual([read.by, read.proposal], ["ann", proposedNorm(doc, { project: PROJECT_A })]);
    refusedWith(await act(w, readProposal, { proposal: held.proposal }, w.ctx.bo), "proposal_unknown");
    const again = proposedNorm(doc, { project: PROJECT_A, why: "Revised." });
    assert.equal(value(await propose(w, 3, again, w.ctx.ann)).proposal, held.proposal);
    assert.deepEqual(value(await act(w, readProposal, { proposal: held.proposal })).proposal, again);
  },

  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  "a norm names the proposal it was adopted from only to a viewer who may fully see the proposal's project": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 4, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const made = value(await accept(w, 4)).written.made;
    assert.equal(value(await act(w, readNorm, { norm: made })).norm.proposal, held.proposal);
    const read = value(await act(w, readNorm, { norm: made }, w.ctx.bo));
    assert.equal(read.norm.proposal, null);
    assert.ok(!JSON.stringify(read).includes(held.proposal));
  },

  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "a proposal's uptake commits with its act: a failure at any step leaves both undone or both done": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const clock = w.clock.now;
    let calls = 0;
    let failAt = Number.POSITIVE_INFINITY;
    w.clock.now = () => {
      calls += 1;
      if (calls === failAt) throw new Error("the clock failed");
      return clock();
    };
    const citation = (n: number) => `P.E.B.L. § ${100 + n}`;
    value(await propose(w, 100, proposedNorm(doc, { citation: citation(100) })));
    calls = 0;
    value(await accept(w, 100));
    const steps = calls;
    assert.ok(steps > 1);
    for (let step = 1; step <= steps; step += 1) {
      failAt = Number.POSITIVE_INFINITY;
      const held = value(await propose(w, step, proposedNorm(doc, { citation: citation(step) })));
      calls = 0;
      failAt = step;
      try {
        await accept(w, step);
      } catch {
        // A failure thrown out of the call is one of the failures this case makes.
      }
      failAt = Number.POSITIVE_INFINITY;
      const made = value(
        await act(w, normsIn, {
          kind: null,
          instrument: null,
          path: null,
          citation: citation(step),
          at: null,
          after: null,
          limit: 10,
        }),
      ).items;
      const adopted = value(await act(w, readProposal, { proposal: held.proposal })).adoptedAs;
      assert.equal(made.length, adopted === null ? 0 : 1, `a failure at step ${step}`);
    }
  },

  // canon:z4fbdh — A proposal with no captured text is adopted as a measure only once a member names its text
  "a proposal with no text is adopted only once a member names its text, or adopts it as cited": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    value(await propose(w, 1, proposedNorm(doc, { text: [] })));
    refusedWith(await accept(w, 1), "text_unnamed");
    const cited = value(
      await accept(w, 1, { declaration: { held: { state: "cited", citedBy: page(doc, 3) } } }),
    ).written;
    const n = value(await act(w, readNorm, { norm: cited.made })).norm;
    assert.deepEqual(n.held, { state: "cited", citedBy: page(doc, 3) });
    value(await propose(w, 2, proposedNorm(doc, { text: [], kind: null, issuer: null })));
    const named = value(
      await accept(w, 2, {
        declaration: { kind: "statute", issuer: { name: "Legislature" }, held: { state: "text", text: [whole(doc)] } },
      }),
    ).written;
    assert.equal(value(await act(w, readNorm, { norm: named.made })).norm.kind, "statute");
  },

  "an edited proposal is taken up as edited; a refused act leaves the proposal open": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    value(await propose(w, 1, proposedNorm(doc)));
    refusedWith(await accept(w, 1, { declaration: { period: { start: "x", end: "y" } } }), "arguments_malformed");
    const made = value(
      await accept(w, 1, { taken: { uptake: "edited", content: proposedNorm(doc, { citation: "P.E.B.L. § 13" }) } }),
    ).written;
    assert.equal(value(await act(w, readNorm, { norm: made.made })).norm.citation, "P.E.B.L. § 13");
  },

  "a force, a relation, an adoption and an imposition proposed are each taken up through the act they propose": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const lawDoc = captured(w);
    const n = await norm(w, {}, doc);
    await portion(w, n, "1");
    const other = await norm(w, { citation: "P.E.B.L. § 13" }, doc);
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
    const law = await norm(w, { kind: "statute", citation: "Harbour Act s. 4", issuer: { entity: board } }, lawDoc);
    const why = "The assistant read it so.";
    value(await propose(w, 1, { force: { norm: n.id, path: "1", force: "requires", cites: whole(doc), why } }));
    const force = value(await accept(w, 1)).written;
    assert.equal(value(await act(w, readNorm, { norm: n.id })).forces[0]?.id, force.made);
    assert.equal(value(await act(w, readNorm, { norm: n.id })).forces[0]?.reason, "We hold them to it.");
    const write = {
      kind: roleKinds(w.norms).refers_to,
      from: { norm: n.id, path: null },
      to: { norm: other.id, path: null },
      cites: whole(doc),
      effective: null,
      detail: null,
      reason: "Machine's words.",
      proposal: null,
    };
    value(await propose(w, 2, { relation: { write, why } }));
    const relation = value(await accept(w, 2)).written;
    assert.match(relation.made, /^NRF-/);
    value(await propose(w, 3, { adoption: { norm: code.id, act: { norm: law.id }, cites: whole(lawDoc), why } }));
    refusedWith(await accept(w, 3), "arguments_malformed");
    const adoption = value(await accept(w, 3, { declaration: { from: { date: "2025-01-01" } } })).written;
    assert.match(adoption.made, /^NRF-/);
    value(
      await propose(w, 4, {
        imposition: { norm: code.id, body: board, by: { norm: law.id, path: null }, cites: whole(lawDoc), why },
      }),
    );
    assert.match(value(await accept(w, 4)).written.made, /^NRF-/);
    value(await propose(w, 5, { force: { norm: n.id, path: "1", force: "allows", cites: whole(doc), why } }));
    refusedWith(await accept(w, 5), "force_held");
  },

  "a proposal is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, {}, doc);
    refusedWith(await propose(w, 1, { opinion: {} }), "arguments_malformed");
    refusedWith(
      await act(w, proposeToNorms, { request: "nope", proposal: proposedNorm(doc) }, w.ctx.assistant),
      "arguments_malformed",
    );
    refusedWith(await propose(w, 1, proposedNorm(doc, { citation: " " })), "text_malformed");
    refusedWith(await propose(w, 1, proposedNorm(doc, { why: "" })), "text_malformed");
    refusedWith(await propose(w, 1, proposedNorm(doc, { kind: "contract" })), "kind_unregistered");
    refusedWith(await propose(w, 1, proposedNorm(doc, { text: [whole(hidden)] })), "passage_unknown");
    refusedWith(await propose(w, 1, proposedNorm(doc, { project: PROJECT_A })), "arguments_malformed");
    refusedWith(
      await propose(w, 1, {
        force: { norm: "STD-2026-9999", path: "1", force: "requires", cites: whole(doc), why: "x" },
      }),
      "norm_unknown",
    );
    const write = {
      kind: "law_governs",
      from: { norm: n.id, path: null },
      to: { norm: n.id, path: "2" },
      cites: whole(doc),
      effective: null,
      detail: null,
      reason: "x",
      proposal: null,
    };
    refusedWith(await propose(w, 1, { relation: { write, why: "x" } }), "relation_kind_unregistered");
  },

  "taking a proposal up is refused to a caller not a member, for an unknown request, and without a reason": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    value(await propose(w, 1, proposedNorm(doc)));
    refusedWith(await accept(w, 1, {}, w.ctx.sessionless), "not_a_member");
    refusedWith(await accept(w, 1, {}, w.ctx.assistant), "assistant_fenced");
    refusedWith(await accept(w, 9), "proposal_unknown");
    refusedWith(await accept(w, 1, { reason: " " }), "text_malformed");
    refusedWith(await accept(w, 1, { taken: { uptake: "kept" } }), "arguments_malformed");
  },

  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a project's proposals are listed only to a viewer who may fully see it, by state, paged": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const first = value(await propose(w, 1, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const second = value(await propose(w, 2, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const none = value(await propose(w, 3, proposedNorm(hidden), w.ctx.ann));
    value(await accept(w, 2));
    const list = (over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
      act(w, proposals, { project: PROJECT_A, state: "all", after: null, limit: 10, ...over }, ctx);
    assert.deepEqual(
      value(await list()).items.map((one) => one.id),
      [first.proposal, second.proposal],
    );
    assert.deepEqual(
      value(await list({ state: "open" })).items.map((one) => one.id),
      [first.proposal],
    );
    assert.deepEqual(
      value(await list({ state: "adopted" })).items.map((one) => one.id),
      [second.proposal],
    );
    const paged = value(await list({ limit: 1 }));
    assert.deepEqual([paged.items.length, paged.next], [1, first.proposal]);
    assert.deepEqual(
      value(await list({ after: paged.next })).items.map((one) => one.id),
      [second.proposal],
    );
    assert.deepEqual(value(await list({}, w.ctx.bo)).items, []);
    refusedWith(await act(w, readProposal, { proposal: first.proposal }, w.ctx.bo), "proposal_unknown");
    assert.deepEqual(
      value(await list({ project: null })).items.map((one) => one.id),
      [none.proposal],
    );
    assert.deepEqual(value(await list({ project: null }, w.ctx.bo)).items, []);
    refusedWith(await list({ state: "closed" }), "arguments_malformed");
    refusedWith(await list({ limit: 0 }), "arguments_malformed");
    refusedWith(await list({ after: "STDP-2026-9999" }), "position_malformed");
    refusedWith(await act(w, readProposal, { proposal: "STDP-2026-9999" }), "proposal_unknown");
  },
});
