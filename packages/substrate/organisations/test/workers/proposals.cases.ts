// What the assistant proposes, held apart and labeled, and the member's act that takes it up.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptOrganisationsProposal, type Line, proposeToOrganisations, readLine } from "../../contract.ts";
import {
  act,
  document,
  entity,
  looked,
  onPage,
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
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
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
      match: { a: pat, candidate: { person: kim, fields: [], earns: { scale: "connection", letter: "C" } } },
    });
    refusedWith(await propose(4, { person: { label: "Jo", passage: onPage(hidden) } }, w.ctx.bo), "passage_unknown");
    refusedWith(await propose(5, { line: { ...lineProposal, to: "ENT-2026-9999" } }), "entity_refused");
    refusedWith(await propose(6, { thing: {} }), "arguments_malformed");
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
    const misfit = value(await propose(7, { line: { ...lineProposal, capacity: "boss" } })).proposal;
    refusedWith(await accept(misfit), "vocabulary_unknown", "accepting refuses as recordLine does");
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
});
