// What the assistant proposes, held apart and labeled, and the member's act that takes it up.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptOrganisationsProposal, type Line, proposeToOrganisations, readLine } from "../../contract.ts";
import { act, document, entity, looked, onPage, refusedWith, requestId, world, wrote } from "./support.ts";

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
    assert.deepEqual(await propose(1, { person: { label: "Jo Park", passage: onPage(doc) } }), {
      ok: true,
      value: { held: true },
    });
    const lineProposal = {
      kind: "holds",
      from: pat,
      to: office,
      role: null,
      capacity: "appointed",
      passage: onPage(doc),
    };
    await propose(2, { line: lineProposal });
    await propose(3, {
      match: { a: pat, candidate: { person: kim, fields: [], earns: { scale: "connection", letter: "C" } } },
    });
    refusedWith(await propose(4, { person: { label: "Jo", passage: onPage(hidden) } }, w.ctx.bo), "passage_unknown");
    refusedWith(await propose(5, { line: { ...lineProposal, to: "ENT-2026-9999" } }), "entity_refused");
    refusedWith(await propose(6, { thing: {} }), "arguments_malformed");
    const accept = (n: number, taken: unknown = { uptake: "as_proposed" }) =>
      act(w, acceptOrganisationsProposal, { request: requestId(n), taken });
    refusedWith(
      await act(
        w,
        acceptOrganisationsProposal,
        { request: requestId(1), taken: { uptake: "as_proposed" } },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
    const person = await wrote(w, acceptOrganisationsProposal, {
      request: requestId(1),
      taken: { uptake: "as_proposed" },
    });
    assert.match(String(person.made), /^ENT-/);
    refusedWith(await accept(1), "proposal_unknown", "already taken up");
    refusedWith(await accept(99), "proposal_unknown");
    const edited = await wrote(w, acceptOrganisationsProposal, {
      request: requestId(2),
      taken: { uptake: "edited", content: { line: { ...lineProposal, capacity: "elected" } } },
    });
    const read = await looked<unknown, Line, string>(w, readLine, { line: edited.made });
    assert.equal(read.capacity, "elected");
    assert.equal(read.by, "ann");
    assert.equal(read.machineWritten, false);
    assert.deepEqual(read.valid.valid.from, null, "a proposed line states no date");
    assert.deepEqual(
      await wrote(w, acceptOrganisationsProposal, { request: requestId(3), taken: { uptake: "as_proposed" } }),
      { made: null },
    );
    await propose(8, { line: lineProposal });
    const own = await wrote(w, acceptOrganisationsProposal, {
      request: requestId(8),
      taken: { uptake: "own_words", content: { line: { ...lineProposal, capacity: "acting" } } },
    });
    assert.equal(
      (await looked<unknown, Line, string>(w, readLine, { line: own.made })).capacity,
      "acting",
      "no kind here vouches, so a member's own words are taken as any uptake",
    );
    await propose(7, { line: { ...lineProposal, capacity: "boss" } });
    refusedWith(await accept(7), "vocabulary_unknown", "accepting refuses as recordLine does");
  },
});
