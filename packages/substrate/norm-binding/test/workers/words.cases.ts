// A machine's own words in what it proposes of norms: told by all that its run had read, and removed for good once
// something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  bindingsExpungedUnderHold,
  NORM_BINDING_PACKAGE,
  proposals,
  proposeToNorms,
  readNorm,
  readProposal,
  setAsideNormsProposal,
} from "../../contract.ts";
import { act, captured, entity, norm, portion, refusedWith, value, type World, whole, world } from "./support.ts";

const proposed = (doc: string, over: Record<string, unknown> = {}) => ({
  norm: {
    ...{
      citation: "P.E.B.L. § 12",
      kind: "ordinance",
      issuer: { name: "Port Ellery Selectboard" },
      text: [whole(doc)],
      project: null,
    },
    ...{ why: "The letter cites it.", ...over },
  },
});
const propose = async (w: World, proposal: unknown) =>
  value(await act(w, proposeToNorms, { request: null, proposal }, w.ctx.assistant)).proposal;
const accept = (w: World, proposal: string, taken: unknown = { uptake: "as_proposed" }, ctx = w.ctx.ann) =>
  act(w, acceptNormsProposal, { proposal, taken, declaration: null, reason: "We hold them to it." }, ctx);
const listed = async (w: World, ctx: CallContext, state = "open") =>
  value(await act(w, proposals, { project: null, state, after: null, limit: 9 }, ctx)).items;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine's words are told to whoever may see all that its run had read, and a norm it proposes is those words":
    async (s) => {
      const w = await world(s);
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== "bo" || "gone";
      const doc = captured(w);
      const held = await norm(w, {}, doc);
      await portion(w, held, "1");
      const force = { norm: held.id, path: "1", force: "requires", cites: whole(doc), why: "The letter says so." };
      const [first, second, third] = [
        await propose(w, { force }),
        await propose(w, proposed(doc, { citation: "P.E.B.L. § 13" })),
        await propose(w, proposed(doc, { citation: "P.E.B.L. § 14" })),
      ];
      const told = async (ctx: CallContext) => (await listed(w, ctx)).map(({ id, proposal }) => [id, proposal]);
      assert.deepEqual(await told(w.ctx.ann), [
        [first, { force }],
        [second, proposed(doc, { citation: "P.E.B.L. § 13" })],
        [third, proposed(doc, { citation: "P.E.B.L. § 14" })],
      ]);
      assert.deepEqual(await told(w.ctx.bo), [[first, { force: { ...force, why: "" } }]]);
      refusedWith(await act(w, readProposal, { proposal: second }, w.ctx.bo), "proposal_unknown");
      refusedWith(await accept(w, second, undefined, w.ctx.bo), "proposal_unknown");
      const after = { project: null, state: "open", after: second, limit: 9 };
      refusedWith(await act(w, proposals, after, w.ctx.bo), "position_malformed");
      // Why it was set aside may quote it; and it is taken up as the member was told it.
      value(await act(w, setAsideNormsProposal, { proposal: first, reason: "The letter says another." }));
      const why = async (ctx: CallContext) => (await listed(w, ctx, "set_aside")).map((one) => one.setAside?.reason);
      assert.deepEqual([await why(w.ctx.ann), await why(w.ctx.bo)], [["The letter says another."], [null]]);
      value(await accept(w, first, undefined, w.ctx.bo));
      // What they weren't told is not theirs, and is told to nobody by their taking up the rest.
      const given = async (ctx: CallContext) => value(await act(w, readProposal, { proposal: first }, ctx)).proposal;
      assert.deepEqual([await given(w.ctx.ann), await given(w.ctx.bo)], [{ force }, { force: { ...force, why: "" } }]);
      // What a member took as it was is theirs, and what they changed is still the machine's.
      const [taken, edited] = [
        value(await accept(w, second)).written.made,
        value(await accept(w, third, { uptake: "edited", content: proposed(doc, { citation: "P.E.B.L. § 15" }) }))
          .written.made,
      ];
      const names = async (made: string, ctx: CallContext) =>
        value(await act(w, readNorm, { norm: made }, ctx)).norm.proposal;
      assert.deepEqual([await names(taken, w.ctx.bo), await names(edited, w.ctx.ann)], [second, third]);
      assert.equal(await names(edited, w.ctx.bo), null);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine may give no reason, and a member never does; and what stands for a body or a portion is one": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const board = await entity(w);
    const law = await norm(w, { issuer: { entity: board } }, doc);
    const imposing = (body: string, why: string) => ({
      imposition: { norm: law.id, body, by: { norm: law.id, path: null }, cites: whole(doc), why },
    });
    const byMember = { request: null, proposal: imposing(board, "") };
    refusedWith(await act(w, proposeToNorms, byMember), "text_malformed");
    await propose(w, imposing(board, ""));
    const force = { norm: law.id, path: "what Pat Smith owes", force: "requires", cites: whole(doc), why: "" };
    for (const wrong of [imposing("Pat Smith", "So."), proposed(doc, { issuer: { entity: "Pat Smith" } }), { force }])
      refusedWith(
        await act(w, proposeToNorms, { request: null, proposal: wrong }, w.ctx.assistant),
        "arguments_malformed",
      );
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a machine's words go for good from an instant on, and what a member made their own stays": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const held = await norm(w, {}, doc);
    await portion(w, held, "1");
    const force = { norm: held.id, path: "1", force: "requires", cites: whole(doc), why: "Hush." };
    const before = await propose(w, proposed(doc, { citation: "P.E.B.L. § 11" }));
    w.clock.advance(5);
    const from = new Date(w.clock.now()).toISOString() as never;
    const beside = await propose(w, { force });
    const cited = (n: number) => propose(w, proposed(doc, { citation: `P.E.B.L. § ${n}` }));
    const [open, aside, taken, edited] = [await cited(21), await cited(22), await cited(23), await cited(24)];
    value(await act(w, setAsideNormsProposal, { proposal: aside, reason: "It says hush." }));
    value(await accept(w, taken));
    const own = proposed(doc, { citation: "P.E.B.L. § 25" });
    value(await accept(w, edited, { uptake: "edited", content: own }));
    const [given] = wordsForgetters(w.work).filter(({ owner }) => owner === NORM_BINDING_PACKAGE.name);
    const forget = async (ground: ExpungeGround["ground"], by: string = w.ctx.assistant.caller) => {
      const went = await given?.forget({ by, from }, { ground: { ground } as ExpungeGround, by: w.ctx.ann.caller });
      return went?.ok ? went.value : went?.code;
    };
    w.holds.stands = true;
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", "ann"), await forget("unlawful_to_hold")], [false, true]);
    assert.equal(await forget("unlawful_to_hold"), false);
    const { expunged } = bindingsExpungedUnderHold(w.bindings, null, 9);
    assert.equal(expunged.length, 4, "those that changed, and not the one taken as it was");
    assert.deepEqual(
      (await listed(w, w.ctx.ann)).map(({ id, proposal }) => [id, "force" in proposal ? proposal.force.why : null]),
      [
        [before, null],
        [beside, ""],
      ],
    );
    assert.deepEqual(await listed(w, w.ctx.ann, "set_aside"), []);
    assert.deepEqual(
      (await listed(w, w.ctx.ann, "adopted")).map(({ id }) => id),
      [taken],
    );
    for (const gone of [open, aside, edited])
      refusedWith(await act(w, readProposal, { proposal: gone }), "proposal_unknown");
  },
});
