// Who is told of a trail or an attribution begun for a project, and who may act in it. Ann has joined project A, Ivy is
// invited to it, and Bo is neither.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  actInSet,
  createSet,
  factsAttributed,
  factsResting,
  isSetTold,
  openMoneyProposals,
  proposeToMoney,
  readSet,
  setAsideMoneyProposal,
  setsIncluding,
  setsOf,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  fact,
  looked,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const NONE = "MSR-2026-9999";
const beginning = { purpose: "trail", label: "Paving", concerns: null, focus: PROJECT_A, reason: "To follow it." };
const asked = { concerns: null, focus: null, purpose: null, after: null, limit: 9 };

/** A trail of project A with one figure in it, and another figure that the assistant proposed for it. */
async function begun(w: World) {
  const [paid, more] = [await fact(w, document(w)), await fact(w, document(w), { figure: "$7.00" })];
  const { set } = await wrote(w, createSet, beginning);
  await wrote(w, actInSet, { set, fact: paid, act: "include", reason: "The same job." });
  const inclusion = { set, fact: more, reason: "It names the job." };
  const { proposal } = await looked(w, proposeToMoney, { request: null, proposal: { inclusion } }, w.ctx.assistant);
  return { set, paid, more, proposal };
}

const proposedTo = async (w: World, ctx: CallContext, of: string | null = null) =>
  (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9, of }, ctx)).items.map(({ id }) => id);

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a trail of a hidden project is, to whoever isn't in it, as an id that names nothing, in every read and act": async (
    s,
  ) => {
    const w = await world(s);
    const { set, more, proposal } = await begun(w);
    assert.match(set, /^MSR-2026-[a-z0-9]{16}$/, "no count, whose gaps would tell of it");
    for (const ctx of [w.ctx.bo, w.ctx.invited]) {
      const told = async (id: string) => [
        await act(w, readSet, { set: id, at: null }, ctx),
        await act(w, actInSet, { set: id, fact: more, act: "include", reason: "Mine." }, ctx),
        await act(
          w,
          proposeToMoney,
          { request: null, proposal: { inclusion: { set: id, fact: more, reason: "Mine." } } },
          ctx,
        ),
        await proposedTo(w, ctx, id),
        await act(w, setsOf, { ...asked, after: id }, ctx),
      ];
      const [hidden, none] = [await told(set), await told(NONE)];
      assert.deepEqual(hidden, none);
      const codes = none.map((one) => ("ok" in one && !one.ok ? one.code : one));
      assert.deepEqual(codes, ["set_unknown", "set_unknown", "set_unknown", [], "position_malformed"]);
      assert.deepEqual((await looked(w, setsOf, { ...asked, focus: PROJECT_A }, ctx)).items, []);
      assert.deepEqual(await proposedTo(w, ctx), []);
      const taking = { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." };
      refusedWith(await act(w, acceptMoneyProposal, taking, ctx), "proposal_unknown");
      refusedWith(await act(w, setAsideMoneyProposal, { proposal, reason: null }, ctx), "proposal_unknown");
    }
    // One proposed for a trail of no project can't be taken up into it either, which would tell that it is there.
    const { set: open } = await wrote(w, createSet, { ...beginning, focus: null });
    const given = (to: string) => ({ inclusion: { set: to, fact: more, reason: "It names the job." } });
    const sent = { request: null, proposal: given(open) };
    const { proposal: other } = await looked(w, proposeToMoney, sent, w.ctx.assistant);
    const moving = { proposal: other, taken: { uptake: "edited", content: given(set) }, reason: "It is so." };
    refusedWith(await act(w, acceptMoneyProposal, moving), "arguments_malformed");
    assert.deepEqual(await proposedTo(w, w.ctx.bo), [other]);
    assert.equal((await looked(w, readSet, { set, at: null })).acts.length, 1);
    assert.deepEqual(await proposedTo(w, w.ctx.ann), [proposal, other]);
  },

  // canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a trail of a project that isn't hidden is read by every member, and only who has joined begins one or acts in it":
    async (s) => {
      const w = await world(s);
      w.discoverable.add(PROJECT_A);
      const { set, paid, more, proposal } = await begun(w);
      const read = await looked(w, readSet, { set, at: null }, w.ctx.bo);
      assert.deepEqual(
        [read.label, read.focus, read.included.map((one) => one.fact), read.proposed.map((one) => one.proposal)],
        ["Paving", PROJECT_A, [paid], [proposal]],
      );
      const listed = await looked(w, setsOf, { ...asked, focus: PROJECT_A }, w.ctx.bo);
      assert.deepEqual(
        listed.items.map(({ id }) => id),
        [set],
      );
      const taking = { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." };
      // An administrator sees the project, and has not joined it either.
      for (const ctx of [w.ctx.bo, w.ctx.admin]) {
        refusedWith(await act(w, createSet, beginning, ctx), "focus_refused");
        refusedWith(await act(w, actInSet, { set, fact: more, act: "include", reason: "Mine." }, ctx), "focus_refused");
        refusedWith(await act(w, acceptMoneyProposal, taking, ctx), "focus_refused");
        refusedWith(await act(w, setAsideMoneyProposal, { proposal, reason: null }, ctx), "focus_refused");
      }
      value(await act(w, acceptMoneyProposal, taking));
      assert.equal((await looked(w, readSet, { set, at: null }, w.ctx.bo)).included.length, 2);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
  "what an attribution of a hidden project counts toward a contract is counted for who is told of it alone": async (
    s,
  ) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const paid = await fact(w, document(w));
    const { set } = await wrote(w, createSet, { ...beginning, purpose: "attribution", concerns: contract });
    await wrote(w, actInSet, { set, fact: paid, act: "include", reason: "The invoice names the job." });
    const told = async (ctx: CallContext) => {
      const { facts, unseen } = factsAttributed(w.money, ctx, contract);
      return [
        [facts.map(({ id }) => id), unseen],
        setsIncluding(w.money, ctx, [paid]),
        isSetTold(w.money, ctx, set),
        (await looked(w, setsOf, { ...asked, concerns: contract }, ctx)).items.map(({ id }) => id),
      ];
    };
    const whole = [[[paid], false], [{ set, facts: [paid] }], true, [set]];
    assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [whole, [[[], false], [], false, []]]);
    w.discoverable.add(PROJECT_A);
    assert.deepEqual(await told(w.ctx.bo), whole);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a trail of a hidden project that a paper is limited to isn't said to be left behind by it": async (s) => {
    const w = await world(s);
    const paper = document(w);
    const paid = await fact(w, paper);
    const { set } = await wrote(w, createSet, beginning);
    await wrote(w, actInSet, { set, fact: paid, act: "include", reason: "The same job." });
    const resting = () =>
      factsResting(
        w.money,
        () => w.ctx.scheduler,
        (project) => ({ hidden: !w.discoverable.has(project) }),
      )([paper as typeof PROJECT_A], [PROJECT_A], [PROJECT_A, PROJECT_B]);
    assert.deepEqual(resting(), []);
    w.discoverable.add(PROJECT_A);
    assert.deepEqual(resting(), [set]);
  },
});
