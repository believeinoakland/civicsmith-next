// A machine's own words in what it proposes, a person's name: told by all that its run had read, and removed for good
// once something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptOrganisationsProposal,
  linesExpungedUnderHold,
  ORGANISATIONS_PACKAGE,
  openOrganisationsProposals,
  proposeToOrganisations,
  setAsideOrganisationsProposal,
} from "../../contract.ts";
import { act, document, entity, looked, onPage, refusedWith, type World, world, wrote } from "./support.ts";

const propose = async (w: World, proposal: unknown) =>
  (await looked(w, proposeToOrganisations, { request: null, proposal }, w.ctx.assistant)).proposal;
const listed = async (w: World, ctx: CallContext, aside = false) =>
  (await looked(w, openOrganisationsProposals, { request: null, after: null, limit: 9, aside }, ctx)).items;
const AS_PROPOSED = { uptake: "as_proposed" };

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a person a machine proposes is as one not held to whoever may not see all that its run had read, and a line is told by what it names":
    async (s) => {
      const w = await world(s);
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== "bo" || "gone";
      const doc = document(w);
      const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
      const person = await propose(w, { person: { label: "Jo Park", passage: onPage(doc) } });
      // The author of a member's own word is a text that nothing holds to a member.
      const kim = await entity(w, "person", "Kim Roe");
      const earns = { scale: "testimony", letter: "D", author: "The letter says that Pat is Kim" };
      const match = { a: pat, candidate: { person: kim, fields: ["names"], earns } };
      refusedWith(
        await act(w, proposeToOrganisations, { request: null, proposal: { match } }, w.ctx.assistant),
        "arguments_malformed",
      );
      const line = await propose(w, {
        line: { kind: "holds", from: pat, to: office, role: null, capacity: "appointed", passage: onPage(doc) },
      });
      const ids = async (ctx: CallContext, aside = false) => (await listed(w, ctx, aside)).map(({ id }) => id);
      assert.deepEqual([await ids(w.ctx.ann), await ids(w.ctx.bo)], [[person, line], [line]]);
      const after = { request: null, after: person, limit: 9 };
      refusedWith(await act(w, openOrganisationsProposals, after, w.ctx.bo), "position_malformed");
      const refused = [
        await act(w, setAsideOrganisationsProposal, { proposal: person, reason: null }, w.ctx.bo),
        await act(w, acceptOrganisationsProposal, { proposal: person, taken: AS_PROPOSED }, w.ctx.bo),
      ];
      assert.deepEqual(
        refused.map((one) => (one.ok ? null : one.code)),
        ["proposal_unknown", "proposal_unknown"],
      );
      // Why a member set it aside may quote what the run had read, whatever it proposed.
      const reason = "The letter names another clerk.";
      await wrote(w, setAsideOrganisationsProposal, { proposal: line, reason });
      const reasons = async (ctx: CallContext) => (await listed(w, ctx, true)).map(({ aside }) => aside?.reason);
      assert.deepEqual([await reasons(w.ctx.ann), await reasons(w.ctx.bo)], [[reason], [null]]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a machine's words go for good from an instant on, and what a member made their own stays": async (s) => {
    const litigation = { stands: false };
    const w = await world(s, { holds: async () => litigation.stands });
    const doc = document(w);
    const named = (label: string) => propose(w, { person: { label, passage: onPage(doc) } });
    const before = await named("Early On");
    w.clock.advance(5);
    const from = new Date(w.clock.now()).toISOString() as never;
    const [, aside, taken, edited] = [
      await named("Hush One"),
      await named("Hush Two"),
      await named("Hush Three"),
      await named("Hush Four"),
    ];
    for (const proposal of [aside, taken])
      await wrote(w, setAsideOrganisationsProposal, { proposal, reason: "It says hush." });
    await wrote(w, acceptOrganisationsProposal, { proposal: taken, taken: AS_PROPOSED });
    const content = { person: { label: "Jo Park", passage: onPage(doc) } };
    await wrote(w, acceptOrganisationsProposal, { proposal: edited, taken: { uptake: "edited", content } });
    const [given] = wordsForgetters(w.work).filter(({ owner }) => owner === ORGANISATIONS_PACKAGE.name);
    const forget = async (ground: ExpungeGround["ground"], by: string = w.ctx.assistant.caller) => {
      const went = await given?.forget({ by, from }, { ground: { ground } as ExpungeGround, by: w.ctx.ann.caller });
      return went?.ok ? went.value : went?.code;
    };
    litigation.stands = true;
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", "ann"), await forget("unlawful_to_hold")], [false, true]);
    assert.equal(await forget("unlawful_to_hold"), false);
    assert.equal(linesExpungedUnderHold(w.organisations, null, 9).expunged.length, 4);
    assert.deepEqual(
      (await listed(w, w.ctx.ann)).map(({ id }) => id),
      [before],
    );
    assert.deepEqual(
      (await listed(w, w.ctx.ann, true)).map((one) => [one.id, one.proposal, one.aside?.reason]),
      [[taken, { person: { label: "Hush Three", passage: onPage(doc) } }, null]],
    );
  },
});
