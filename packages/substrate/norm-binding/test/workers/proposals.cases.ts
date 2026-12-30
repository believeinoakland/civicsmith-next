// Proposals: held apart under their own ids, labeled with their proposer and whether machine work, never read as what
// they propose; taken up by a member's own act with their own reason, at most once; and read only by a viewer who may
// fully see the project and every passage and norm a proposal names.

import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { parseWorkProposalId } from "@civicsmith/kernel-work";
import { normsIn, roleKinds } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  proposals,
  proposeToNorms,
  readNorm,
  readProposal,
  setAsideNormsProposal,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  expunged,
  hiddenEvent,
  inUse,
  norm,
  PROJECT_A,
  page,
  portion,
  refusedTelling,
  refusedWith,
  requestId,
  toldPart,
  UNHELD_PROPOSAL,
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

const propose = (w: World, n: number, proposal: unknown, ctx = w.ctx.assistant) =>
  act(w, proposeToNorms, { request: requestId(n), proposal }, ctx);

const accept = (w: World, held: { readonly proposal: string }, over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
  act(
    w,
    acceptNormsProposal,
    {
      proposal: held.proposal,
      taken: { uptake: "as_proposed" },
      declaration: null,
      reason: "We hold them to it.",
      ...over,
    },
    ctx,
  );

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is made for that project, though it says otherwise": async (
    s,
  ) => {
    const w = await world(s);
    const held = value(await propose(w, 1, proposedNorm(captured(w)), w.ctx.inRun));
    const listed = async (project: string | null, ctx: CallContext) =>
      value(await act(w, proposals, { project, state: "open", after: null, limit: 9 }, ctx)).items.map(({ id }) => id);
    assert.deepEqual(
      [await listed(PROJECT_A, w.ctx.ann), await listed(PROJECT_A, w.ctx.bo), await listed(null, w.ctx.bo)],
      [[held.proposal], [], []],
    );
    refusedWith(await act(w, readProposal, { proposal: held.proposal }, w.ctx.bo), "proposal_unknown");
  },

  // canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:b3280c — The machine proposes laws with their captured text, and never states the law
  "a machine's proposal is held apart, labeled as machine work, and is no norm": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 1, proposedNorm(doc)));
    assert.equal(value(parseWorkProposalId(held.proposal)), held.proposal);
    const read = value(await act(w, readProposal, { proposal: held.proposal }));
    assert.deepEqual([read.by, read.machine, read.adoptedAs], ["ai-1", true, null]);
    assert.deepEqual(read.proposal, proposedNorm(doc));
    refusedWith(await act(w, readNorm, { norm: held.proposal }), "norm_unknown");
    const byMember = value(await propose(w, 2, proposedNorm(doc), w.ctx.ann));
    assert.equal(value(await act(w, readProposal, { proposal: byMember.proposal })).machine, false);
  },

  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  // canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
  "a member takes a proposed norm up with their own reason, at most once; the norm names the proposal": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 1, proposedNorm(doc)));
    value(await accept(w, held));
    const read = value(await act(w, readProposal, { proposal: held.proposal }));
    assert.ok(read.adoptedAs !== null);
    const n = value(await act(w, readNorm, { norm: read.adoptedAs }));
    assert.equal(n.norm.proposal, held.proposal);
    assert.equal(n.norm.reason, "We hold them to it.");
    assert.equal(n.norm.declaredBy, "ann");
    refusedWith(await accept(w, held), "proposal_adopted");
  },

  // canon:3c03sk — Proposal
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  "a proposal a member sets aside is kept with who, when and why, listed apart, and may be taken up later": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const { proposal: first } = value(await propose(w, 1, proposedNorm(doc)));
    const { proposal: second } = value(await propose(w, 1, proposedNorm(doc)));
    const { proposal: secret } = value(await propose(w, 1, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const aside = (proposal: string, reason: string | null, ctx = w.ctx.ann) =>
      act(w, setAsideNormsProposal, { proposal, reason }, ctx);
    refusedWith(await aside(secret, null, w.ctx.bo), "proposal_unknown");
    refusedWith(await aside(first, null, w.ctx.assistant), "assistant_fenced");
    refusedWith(await aside(first, null, w.ctx.sessionless), "not_a_member");
    refusedWith(await aside(first, " "), "arguments_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedTelling(await aside(UNHELD_PROPOSAL, "https://db.example.com/?q=jane doe"), "text_malformed", [
      toldPart("field", "reason"),
    ]);
    const kept = value(await aside(first, " Repealed. ", w.ctx.bo)).written;
    assert.deepEqual(kept, { proposal: first, by: "bo", at: kept.at, reason: "Repealed." });
    const read = value(await act(w, readProposal, { proposal: first }));
    assert.deepEqual([read.setAside, read.adoptedAs], [kept, null]);
    refusedWith(await aside(first, null), "proposal_set_aside");
    value(await accept(w, { proposal: second }));
    refusedWith(await aside(second, null), "proposal_adopted");
    const third = value(await propose(w, 1, proposedNorm(doc))).proposal;
    const listed = async (state: string) =>
      value(await act(w, proposals, { project: null, state, after: null, limit: 10 })).items.map((one) => one.id);
    assert.deepEqual(
      [await listed("open"), await listed("adopted"), await listed("set_aside"), await listed("all")],
      [[third], [second], [first], [first, second, third]],
    );
    assert.equal(value(await aside(third, null)).written.reason, null);
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    const { made } = value(await accept(w, { proposal: first })).written;
    refusedWith(await accept(w, { proposal: first }), "proposal_adopted");
    const both = value(await act(w, readProposal, { proposal: first }));
    assert.deepEqual([both.setAside, both.adoptedAs, both.taken?.by], [kept, made, w.ctx.ann.caller]);
    assert.deepEqual([await listed("open"), await listed("set_aside")], [[], [first, third]]);
    // By projects, only what was made for one the viewer sees.
    value(await aside(secret, "Not ours."));
    const about = async (ctx: typeof w.ctx.ann) =>
      value(
        await act(w, proposals, { project: null, about: [PROJECT_A], state: "set_aside", after: null, limit: 10 }, ctx),
      ).items.map((one) => one.id);
    assert.deepEqual([await about(w.ctx.ann), await about(w.ctx.bo)], [[secret], []]);
    await expunged(w, doc, { ground: "confidential" });
    assert.deepEqual([await listed("set_aside"), await about(w.ctx.ann)], [[], []]);
    refusedWith(await accept(w, { proposal: third }), "proposal_unknown");
  },

  // canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  // canon:3c03sk — Proposal
  "proposals of one request, or of none, are each held under their own id, whoever makes them, and none changes another":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const proposed = [
        { request: requestId(3), by: w.ctx.ann, proposal: proposedNorm(doc, { project: PROJECT_A }) },
        { request: requestId(3), by: w.ctx.ann, proposal: proposedNorm(doc, { why: "Revised." }) },
        { request: requestId(3), by: w.ctx.bo, proposal: proposedNorm(doc, { why: "Bo read it so." }) },
        { request: null, by: w.ctx.assistant, proposal: proposedNorm(doc, { citation: "P.E.B.L. § 14" }) },
      ];
      const ids: string[] = [];
      for (const { request, by, proposal } of proposed)
        ids.push(value(await act(w, proposeToNorms, { request, proposal }, by)).proposal);
      assert.equal(new Set(ids).size, 4);
      const [first, , , last] = ids as [string, string, string, string];
      const { made } = value(await accept(w, { proposal: last })).written;
      assert.equal(value(await act(w, readNorm, { norm: made })).norm.citation, "P.E.B.L. § 14");
      for (const [n, id] of ids.entries()) {
        const read = value(await act(w, readProposal, { proposal: id }));
        assert.deepEqual(
          [read.by, read.request, read.proposal, read.adoptedAs],
          [proposed[n]?.by.caller, proposed[n]?.request, proposed[n]?.proposal, id === last ? made : null],
        );
      }
      // Bo, who answered the same request, still learns nothing of the proposal made for a project he may not see.
      refusedWith(await act(w, readProposal, { proposal: first }, w.ctx.bo), "proposal_unknown");
    },

  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  "a norm names the proposal it was adopted from only to a viewer who may fully see the proposal's project": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const held = value(await propose(w, 4, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const made = value(await accept(w, held)).written.made;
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
    const unfailing = value(await propose(w, 100, proposedNorm(doc, { citation: citation(100) })));
    calls = 0;
    value(await accept(w, unfailing));
    const steps = calls;
    assert.ok(steps > 1);
    for (let step = 1; step <= steps; step += 1) {
      failAt = Number.POSITIVE_INFINITY;
      const held = value(await propose(w, step, proposedNorm(doc, { citation: citation(step) })));
      calls = 0;
      failAt = step;
      try {
        await accept(w, held);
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
    const p1 = value(await propose(w, 1, proposedNorm(doc, { text: [] })));
    refusedWith(await accept(w, p1), "text_unnamed");
    const cited = value(
      await accept(w, p1, { declaration: { held: { state: "cited", citedBy: page(doc, 3) } } }),
    ).written;
    const n = value(await act(w, readNorm, { norm: cited.made })).norm;
    assert.deepEqual(n.held, { state: "cited", citedBy: page(doc, 3) });
    const p2 = value(await propose(w, 2, proposedNorm(doc, { text: [], kind: null, issuer: null })));
    const named = value(
      await accept(w, p2, {
        declaration: { kind: "statute", issuer: { name: "Legislature" }, held: { state: "text", text: [whole(doc)] } },
      }),
    ).written;
    assert.equal(value(await act(w, readNorm, { norm: named.made })).norm.kind, "statute");
  },

  "an edited proposal is taken up as edited; a refused act leaves the proposal open": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const p1 = value(await propose(w, 1, proposedNorm(doc)));
    refusedWith(await accept(w, p1, { declaration: { period: { start: "x", end: "y" } } }), "arguments_malformed");
    const made = value(
      await accept(w, p1, { taken: { uptake: "edited", content: proposedNorm(doc, { citation: "P.E.B.L. § 13" }) } }),
    ).written;
    assert.equal(value(await act(w, readNorm, { norm: made.made })).norm.citation, "P.E.B.L. § 13");
    const p2 = value(await propose(w, 2, proposedNorm(doc)));
    const adoption = { norm: made.made, act: { norm: made.made }, cites: whole(doc), why: "It says so." };
    const other = {
      taken: { uptake: "edited", content: { adoption } },
      declaration: { from: { date: "2025-01-01" }, takes: { whole: true } },
    };
    refusedWith(await accept(w, p2, other), "arguments_malformed", "the act made is the one proposed");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an adoption names the proposal it was taken up from only to a viewer who may see that proposal": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
    const law = await norm(w, { issuer: { entity: board } }, open);
    const adoption = { norm: code.id, act: { norm: law.id }, cites: whole(hidden), why: "The draft says so." };
    const held = value(await propose(w, 1, { adoption }, w.ctx.ann));
    const content = { adoption: { ...adoption, cites: whole(open) } };
    value(
      await accept(w, held, {
        taken: { uptake: "edited", content },
        declaration: { from: { date: "2025-01-01" }, takes: { whole: true } },
      }),
    );
    const named = async (ctx = w.ctx.ann) =>
      value(await act(w, readNorm, { norm: code.id }, ctx)).whom.adoptions.map((one) => one.proposal);
    refusedWith(await act(w, readProposal, { proposal: held.proposal }, w.ctx.bo), "proposal_unknown");
    assert.deepEqual([await named(), await named(w.ctx.bo)], [[held.proposal], [null]]);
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
    const p1 = value(
      await propose(w, 1, { force: { norm: n.id, path: "1", force: "requires", cites: whole(doc), why } }),
    );
    const force = value(await accept(w, p1)).written;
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
    const p2 = value(await propose(w, 2, { relation: { write, why } }));
    inUse(w, doc, false);
    const refused = { ok: false, code: "document_not_in_use", items: [doc], heldFor: "threat_found" };
    assert.deepEqual(await accept(w, p2), refused, "a refusal names what the act names");
    inUse(w, doc, true);
    const relation = value(await accept(w, p2)).written;
    assert.match(relation.made, /^NRF-/);
    const p3 = value(
      await propose(w, 3, { adoption: { norm: code.id, act: { norm: law.id }, cites: whole(lawDoc), why } }),
    );
    refusedWith(await accept(w, p3), "arguments_malformed");
    const adoption = value(
      await accept(w, p3, { declaration: { from: { date: "2025-01-01" }, takes: { whole: true } } }),
    ).written;
    assert.match(adoption.made, /^NBF-/);
    const p4 = value(
      await propose(w, 4, {
        imposition: { norm: code.id, body: board, by: { norm: law.id, path: null }, cites: whole(lawDoc), why },
      }),
    );
    refusedWith(await accept(w, p4), "arguments_malformed", "how much is imposed is asked");
    assert.match(value(await accept(w, p4, { declaration: { takes: { whole: true } } })).written.made, /^NBF-/);
    const p5 = value(
      await propose(w, 5, { force: { norm: n.id, path: "1", force: "allows", cites: whole(doc), why } }),
    );
    refusedWith(await accept(w, p5), "force_held");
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
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    refusedTelling(await propose(w, 1, proposedNorm(doc, { citation: "Harbor Code\n5" })), "text_malformed", [
      toldPart("field", "citation"),
    ]);
    refusedTelling(await propose(w, 1, proposedNorm(doc, { issuer: { name: "x".repeat(501) } })), "text_malformed", [
      toldPart("field", "issuer_name"),
      { name: "size", value: 501 },
      { name: "bound", value: 500 },
    ]);
    refusedTelling(await propose(w, 1, proposedNorm(doc, { why: " " })), "text_malformed", [
      { name: "field", code: "why", owner: "@civicsmith/substrate-norm-binding" },
    ]);
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const why = "https://db.example.com/?q=jane doe";
    const byMachine = value(await propose(w, 2, proposedNorm(doc, { why })));
    refusedWith(await propose(w, 3, proposedNorm(doc, { why }), w.ctx.ann), "text_malformed");
    const edited = (words: string) =>
      accept(w, byMachine, {
        taken: { uptake: "edited", content: proposedNorm(doc, { why: words, citation: "P.E.B.L. § 14" }) },
      });
    refusedWith(await edited(`${why} smith`), "text_malformed");
    value(await edited(why));
    refusedWith(await propose(w, 1, proposedNorm(doc, { kind: "contract" })), "kind_unregistered");
    refusedWith(await propose(w, 1, proposedNorm(doc, { text: [whole(hidden)] })), "passage_unknown");
    refusedWith(await propose(w, 1, proposedNorm(doc, { project: PROJECT_A })), "arguments_malformed");
    refusedWith(
      await propose(w, 1, {
        force: { norm: "STD-2026-9999", path: "1", force: "requires", cites: whole(doc), why: "x" },
      }),
      "norm_unknown",
    );
    const adopting = (id: string) => ({
      adoption: { norm: n.id, act: { event: id }, cites: whole(doc), why: "The minutes say so." },
    });
    refusedWith(await propose(w, 1, adopting("EVT-2026-9999")), "event_unknown");
    const secret = await hiddenEvent(w);
    refusedWith(await propose(w, 1, adopting(secret.id), w.ctx.bo), "event_unknown");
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

  "taking a proposal up is refused to a caller not a member, for an unknown proposal, and without a reason": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const p1 = value(await propose(w, 1, proposedNorm(doc)));
    refusedWith(await accept(w, p1, {}, w.ctx.sessionless), "not_a_member");
    refusedWith(await accept(w, p1, {}, w.ctx.assistant), "assistant_fenced");
    refusedWith(await accept(w, { proposal: UNHELD_PROPOSAL }), "proposal_unknown");
    refusedTelling(await accept(w, p1, { reason: " " }), "text_malformed", [toldPart("field", "reason")]);
    refusedWith(await accept(w, p1, { taken: { uptake: "kept" } }), "arguments_malformed");
  },

  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a project's proposals are listed only to a viewer who may fully see it, by state, paged": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const first = value(await propose(w, 1, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const second = value(await propose(w, 2, proposedNorm(doc, { project: PROJECT_A }), w.ctx.ann));
    const none = value(await propose(w, 3, proposedNorm(hidden), w.ctx.ann));
    value(await accept(w, second));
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
    refusedWith(await list({ after: UNHELD_PROPOSAL }), "position_malformed");
    // Hidden by its project, or by the document it names, a proposal's id is no position either.
    for (const { proposal } of [first, second, none])
      for (const project of [PROJECT_A, null])
        refusedWith(await list({ project, after: proposal }, w.ctx.bo), "position_malformed");
    refusedWith(await act(w, readProposal, { proposal: UNHELD_PROPOSAL }), "proposal_unknown");
  },
});
