// What the built-in AI does for nothing in a day, and an administrator's agreeing to pay past it.
import assert from "node:assert/strict";
import {
  type AccountLimit,
  type AiAccount,
  type AiAccountId,
  agreeToRecipient,
  chooseAssistant,
  ownersAi,
  payPastFree,
  setLimits,
} from "@civicsmith/slice-ai-accounts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention } from "../../contract.ts";
import { BUILT_IN, CLOUD, dollars, listOf, stated, withPlan } from "./lists.ts";
import { at, DAY, refusedWith, value, type World, world } from "./support.ts";

const TEAM = { kind: "team" } as const;
/** Two of the cases' own calls pass it, at 0.0007 each. */
const FREE = dollars("0.001");
const MONTHLY: AccountLimit = {
  ...{ covers: "all", counts: "everyone", per: "month", does: "stop" },
  amount: { in: "money", most: dollars("5") },
};

/** A team whose members the built-in AI serves, with so little for nothing. */
async function given(state: DurableObjectState) {
  const w = await world(state, { list: withPlan(BUILT_IN, { freeEachDay: stated(FREE) }, listOf()) });
  const ann = await w.member("ann");
  await w.done(ann, agreeToRecipient, CLOUD);
  await w.done(w.fay, chooseAssistant, { reach: "team" });
  const account = async (): Promise<AiAccount> => {
    const [held] = (await w.look(w.fay, ownersAi, { of: TEAM })).accounts;
    assert.ok(held !== undefined && "free" in held);
    return held;
  };
  return { w, ann, account, id: (await account()).account };
}
const limit = (w: World, account: AiAccountId, limits: readonly AccountLimit[]) =>
  w.done(w.fay, setLimits, { account, limits });

export const Cases = casesObject({
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  "the built-in AI serves up to its free amount, then stops until the day ends in UTC, and members and administrators are told":
    async (state) => {
      const { w, ann, account, id } = await given(state);
      const midnight = at(Math.ceil(w.now() / DAY) * DAY);
      assert.deepEqual((await account()).free, {
        ...{ most: FREE, used: { in: "money", most: dollars("0") }, unstated: null },
        ...{ ends: midnight, agreed: null, goesPast: false },
      });
      // A step's room in money is no more than is left.
      const chosen = value(await w.choose(ann, w.asked("ann")));
      assert.deepEqual(chosen.room.money, FREE);
      const waits = refusedWith(await w.choose(ann, w.asked("ann")), "room_taken");
      assert.equal(waits.until, midnight);
      w.seam.end(chosen.hold);
      await w.used(ann, "ann");
      await w.used(ann, "ann");
      const refusal = refusedWith(await w.choose(ann, w.asked("ann")), "free_amount_used");
      assert.deepEqual([refusal.account, refusal.until], [id, midnight]);
      const told = (await w.look(w.fay, aiAttention, {})).filter((one) => one.about === "free_amount_used");
      assert.equal(told.length, 1);
      await w.later(Date.parse(midnight) - w.now());
      assert.equal(value(await w.choose(ann, w.asked("ann"))).account, id);
    },

  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  "an administrator who set a limit may agree to pay past it, and without either the free amount is the end again":
    async (state) => {
      const { w, ann, account, id } = await given(state);
      await w.used(ann, "ann");
      await w.used(ann, "ann");
      const agree = (session: string, on = true, which = id) =>
        w.act(session, payPastFree, { account: which, agree: on });
      refusedWith(await agree(ann), "not_an_administrator");
      refusedWith(await agree(w.fay), "limit_missing");
      for (const less of [{ does: "alert" }, { counts: "each_member" }, { covers: "ask" }] as const) {
        await limit(w, id, [{ ...MONTHLY, ...less }]);
        refusedWith(await agree(w.fay), "limit_missing");
      }
      await limit(w, id, [MONTHLY]);
      refusedWith(await w.choose(ann, w.asked("ann")), "free_amount_used");
      await w.done(w.fay, payPastFree, { account: id, agree: true });
      const { free } = await account();
      assert.deepEqual([free?.goesPast, free?.agreed], [true, { by: "fay", at: at(w.now()) }]);
      const chosen = value(await w.choose(ann, w.asked("ann")));
      w.seam.end(chosen.hold);
      assert.deepEqual(
        (await w.look(w.fay, aiAttention, {})).filter((one) => one.about === "free_amount_used"),
        [],
      );
      await limit(w, id, []);
      refusedWith(await w.choose(ann, w.asked("ann")), "free_amount_used");
      await limit(w, id, [MONTHLY]);
      value(await w.choose(ann, w.asked("ann")));
      await w.done(w.fay, payPastFree, { account: id, agree: false });
      refusedWith(await w.choose(ann, w.asked("ann")), "free_amount_used");
    },

  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  "a member's own account on the built-in AI shares the one free amount, and never goes past it": async (state) => {
    const { w, ann, id } = await given(state);
    const mine = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
    const { account: own } = await w.account(ann, { kind: "own" }, mine);
    await w.used(ann, "ann");
    await w.used(ann, "ann");
    // The team's is past its free amount by what the member's own used.
    const agreed = [TEAM];
    assert.equal(refusedWith(await w.choose(ann, w.asked("ann", { agreed })), "free_amount_used").account, own);
    refusedWith(await w.act(w.fay, payPastFree, { account: own, agree: true }), "account_absent");
    await limit(w, id, [MONTHLY]);
    await w.done(w.fay, payPastFree, { account: id, agree: true });
    const chosen = value(await w.choose(ann, w.asked("ann", { agreed })));
    assert.deepEqual(chosen.movedFrom, { account: own, why: "free_amount_used" });
  },

  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "what a purged project's account took stays taken of the free amount, and a call of its step under way still counts":
    async (state) => {
      const { w, ann } = await given(state);
      const project = await w.project(ann, "The Harbor");
      const built = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
      await w.account(ann, { kind: "project", project }, built);
      const { hold } = value(await w.choose(ann, w.asked("ann", { project, act: "one act" })));
      await w.purge(project);
      const presents = async () => w.seam.credential(await w.admit(ann), hold, true);
      refusedWith(await presents(), "account_absent");
      await w.fire();
      assert.ok(!w.everything().includes(project));
      refusedWith(await presents(), "account_absent");
      refusedWith(await w.choose(ann, w.asked("ann")), "room_taken");
      for (const _ of ["one", "two"]) value(w.seam.count(w.made(hold)));
      w.seam.end(hold);
      refusedWith(await w.choose(ann, w.asked("ann")), "free_amount_used");
      assert.deepEqual(
        w.seam.costOf("one act").map(({ payer, totals }) => [payer, totals.calls]),
        [[null, 2]],
      );
    },

  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a connection's test stops at the free amount and at its owner's limits as any call does": async (state) => {
    const { w, ann, id } = await given(state);
    const mine = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
    const { account: own } = await w.account(ann, { kind: "own" }, mine);
    const test = async (session = ann, account = own) => w.seam.chooseToTest(await w.admit(session), account);
    const first = value(await test());
    assert.deepEqual(first.room.money, FREE);
    refusedWith(await test(), "room_taken");
    value(w.seam.count(w.made(first.hold)));
    w.seam.end(first.hold);
    const { hold } = value(await test());
    value(w.seam.count(w.made(hold)));
    w.seam.end(hold);
    const refusal = refusedWith(await test(), "free_amount_used");
    assert.deepEqual([refusal.account, refusal.until], [own, at(Math.ceil(w.now() / DAY) * DAY)]);
    refusedWith(await test(w.fay, id), "free_amount_used");
    await limit(w, id, [MONTHLY]);
    await w.done(w.fay, payPastFree, { account: id, agree: true });
    value(await test(w.fay, id));

    const { account } = await w.account(w.fay, TEAM);
    const once: AccountLimit = { ...MONTHLY, covers: "connection_test", amount: { in: "calls", most: 1 } };
    await limit(w, account, [once]);
    value(w.seam.count(w.made(value(await test(w.fay, account)).hold)));
    const { limit: reached } = refusedWith(await test(w.fay, account), "limit_reached");
    assert.deepEqual(reached, { covers: "connection_test", counts: "everyone", per: "month" });
  },
});
