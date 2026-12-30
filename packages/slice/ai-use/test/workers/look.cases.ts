// An AI's looking by itself through documents limited to some projects: who pays for it, what binds it, and that whoever
// pays learns its month's sum and nobody's name.
import assert from "node:assert/strict";
import { setTeamZone } from "@civicsmith/kernel-instance";
import {
  type AccountLimit,
  type AiAccountId,
  agreeToRecipient,
  lendAccount,
  openAccount,
  orderAccounts,
  ownersAi,
  setAccountUses,
  setLimits,
} from "@civicsmith/slice-ai-accounts";
import { keepFromAi, type OwnerGiven, requireCheck } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, aiLooksCost, aiUse, type Chosen, type Month, markAttentionSeen } from "../../contract.ts";
import { ai, from, KEYS, LARGE, listOf, NORTH, reached, SEAT, SMALL, stated, UNMET } from "./lists.ts";
import { actor, DAY, HOUR, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const of = (project: Projects[number]) => ({ kind: "project", project }) as const;
type Projects = Parameters<World["seam"]["chooseToLook"]>[1]["projects"];

const NO_CHANGE = {
  ...{ ask: null, draft: null, transcribe: null, check: null, interview: null, case_account: null },
  ...{ explain_rule: null, investigate: null, extract: null, standing: null, suggestion: null, reply: null },
  limited_look: null,
};
const calls = (most: number, change: Partial<AccountLimit> = {}): AccountLimit => ({
  ...{ covers: "all", counts: "everyone", per: "month", does: "stop" },
  amount: { in: "calls", most },
  ...change,
});

let acts = 0;
/** Asks for an account to look through a document that a member limited to these projects. */
const looks = async (w: World, holder: string, projects: Projects, by: unknown = w.scheduler) => {
  acts += 1;
  return w.seam.chooseToLook(await w.admit(by), {
    ...{ holder: actor(holder), projects, act: `look-${acts}` },
    room: { tokens: 1000, calls: 2 },
    reads: 10,
  });
};
/** Makes one call of such a look and ends it. */
function made(w: World, { hold }: Chosen): void {
  value(w.seam.count(w.made(hold)));
  w.seam.end(hold);
}

/** A world where every AI is tested for it, with ann, who owns the harbor and was told of the provider. */
async function harbor(state: DurableObjectState, list: object = listOf()) {
  const w = await world(state, { list, looksTested: true });
  const ann = await w.member("ann");
  await w.done(ann, agreeToRecipient, NORTH);
  return { w, ann, project: await w.project(ann, "The Harbor") };
}

export const Cases = casesObject({
  // canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
  "an AI that wasn't tested for it is refused, and nobody's session asks for it": async (state) => {
    const w = await world(state);
    const project = await w.project(w.fay, "The Harbor");
    const { account } = await w.account(w.fay, of(project));
    assert.equal(refusedWith(await looks(w, "fay", [project]), "no_ai_offered").account, account);
    refusedWith(await looks(w, "fay", [project], w.fay), "member_not_served");
    refusedWith(await looks(w, "fay", []), "arguments_malformed");
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
  },

  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  "the project it is limited to pays, else the holder, and neither the project that asks nor a teammate's account lent":
    async (state) => {
      const { w, ann, project } = await harbor(state);
      const bob = await w.member("bob");
      const asking = await w.project(bob, "The Yard");
      const yard = await w.account(bob, of(asking));
      await w.done(bob, openAccount, { account: yard.account, to: { projects: false, members: true } });
      await w.done(ann, orderAccounts, { owner: OWN, accounts: [yard.account] });
      await w.join(project, ann, "bob", bob);
      const bobs = await w.account(bob, OWN);
      const lent = { account: bobs.account, project, limit: { per: "day", amount: { in: "calls", most: 9 } } } as const;
      await w.done(bob, lendAccount, { ...lent, toldTheyPay: true });
      // Either would pay for what ann asks herself, there or in no project.
      assert.equal(value(await w.choose(ann, w.asked("ann", { project }))).account, bobs.account);
      assert.equal(value(await w.choose(ann, w.asked("ann"))).account, yard.account);
      refusedWith(await looks(w, "ann", [project]), "no_account");

      const own = await w.account(ann, OWN);
      const chosen = value(await looks(w, "ann", [project]));
      assert.deepEqual([chosen.account, chosen.endUser], [own.account, null]);
      const [pier, harbors] = [await w.project(ann, "The Pier"), await w.account(ann, of(project))];
      assert.equal(value(await looks(w, "ann", [pier, project])).account, harbors.account);
      // Limited to the asking project too, a document is that one's as well.
      assert.equal(value(await looks(w, "bob", [asking])).account, yard.account);
    },

  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  "it is on for every account but a member's own subscription, and each owner's switch for it alone governs it": async (
    state,
  ) => {
    const { w, ann, project } = await harbor(state);
    const seat = await w.account(ann, OWN, { plan: SEAT });
    assert.equal(seat.uses.limited_look, false);
    refusedWith(await looks(w, "ann", [project]), "use_switched_off");
    const set = (session: string, account: AiAccountId, uses: Partial<typeof seat.uses>) =>
      w.done(session, setAccountUses, { account, uses: { ...NO_CHANGE, ...uses } });
    // Setting another use leaves what nobody said of this one unsaid.
    assert.equal((await set(ann, seat.account, { standing: true })).uses.limited_look, false);
    await set(ann, seat.account, { limited_look: true });
    assert.equal(value(await looks(w, "ann", [project])).account, seat.account);

    const teams = await w.account(w.fay, of(await w.project(w.fay, "The Pier")), { plan: SEAT });
    assert.equal(teams.uses.limited_look, true);
    const harbors = await w.account(ann, of(project));
    await set(ann, harbors.account, { check: false });
    assert.equal(value(await looks(w, "ann", [project])).account, harbors.account);
    await set(ann, harbors.account, { check: true, limited_look: false });
    refusedWith(await looks(w, "ann", [project]), "use_switched_off");
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "the account's own limits hold it, of all use and of this use, and at one it waits and no other payer is taken":
    async (state) => {
      const { w, ann, project } = await harbor(state);
      const { account } = await w.account(ann, of(project));
      const limits = (...all: readonly AccountLimit[]) => w.act(ann, setLimits, { account, limits: all });
      // A budget for each member says nothing of what is counted as nobody's.
      value(await limits(calls(1, { counts: "each_member" })));
      for (let each = 0; each < 2; each += 1) made(w, value(await looks(w, "ann", [project])));
      refusedWith(await limits(calls(1, { covers: "limited_look", counts: "each_member" })), "limit_malformed");

      value(await limits(calls(3)));
      const last = value(await looks(w, "ann", [project]));
      assert.equal(last.room.calls, 1);
      refusedWith(await looks(w, "ann", [project]), "room_taken");
      made(w, last);
      const refusal = refusedWith(await looks(w, "ann", [project]), "limit_reached");
      assert.deepEqual(
        [refusal.account, refusal.limit],
        [account, { covers: "all", counts: "everyone", per: "month" }],
      );
      refusedWith(await w.choose(ann, w.asked("ann", { project })), "limit_reached");
      // Her own account would serve, and she isn't there to agree to it.
      await w.account(ann, OWN);
      assert.equal(refusedWith(await looks(w, "ann", [project]), "payer_not_agreed").account, account);
      value(await limits(calls(3, { covers: "limited_look" })));
      refusedWith(await looks(w, "ann", [project]), "payer_not_agreed");
      value(await w.choose(ann, w.asked("ann", { project })));
    },

  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  // canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
  "every project the document is limited to binds it: its checks, and its keeping away from AI": async (state) => {
    const trains = reached(KEYS, undefined, { no_training: stated(UNMET) });
    const list = listOf({ ais: [ai({ ai: LARGE, plans: [trains] }), ai({ ai: SMALL })] });
    const { w, ann, project } = await harbor(state, list);
    await w.account(ann, of(project));
    const pier = of(await w.project(w.fay, "The Pier"));
    const both = [project, pier.project];
    assert.equal(value(await looks(w, "ann", both)).ai, LARGE);
    const check = { check: "no_training", required: true, acceptsExceptions: true } as const;
    await w.done(w.fay, requireCheck, { for: pier, ...check });
    assert.equal(value(await looks(w, "ann", both)).ai, SMALL);
    assert.equal(value(await looks(w, "ann", [project])).ai, LARGE);
    await w.done(w.fay, keepFromAi, { what: pier, on: true, reason: "Sources asked" });
    refusedWith(await looks(w, "ann", both), "project_kept_away");
    value(await looks(w, "ann", [project]));
  },

  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "whoever pays is told the running month's sum and no name by any look, and the holder their own use": async (
    state,
  ) => {
    const { w, ann, project } = await harbor(state);
    const { account } = await w.account(w.fay, TEAM, { name: "Team" });
    const limits = [calls(1), calls(1, { does: "alert", per: "day" }), calls(1, { counts: "each_member" })];
    const hold = value(await looks(w, "ann", [project])).hold;
    const presented = async (by: unknown) => w.seam.credential(await w.admit(by), hold, true);
    for (const by of [ann, w.fay]) refusedWith(await presented(by), "hold_absent");
    value(await presented(w.scheduler));
    value(w.seam.count(w.made(hold, { cost: { amount: "0.004", currency: "USD" } })));
    w.seam.end(hold);
    await w.done(w.fay, setLimits, { account, limits });

    const month = from<Month>("2026-12");
    const sum = { month, money: [{ amount: "0.004", currency: "USD" }], tokens: null, whole: true };
    const cost = (back: number) => w.look(w.fay, aiLooksCost, { account, back });
    const november = { month: "2026-11", money: [], tokens: null, whole: true };
    assert.deepEqual([await cost(0), await cost(1)], [sum, november]);
    refusedWith(await w.act(w.fay, aiLooksCost, { account, back: 601 }), "arguments_malformed");
    refusedWith(await w.act(ann, aiLooksCost, { account, back: 0 }), "not_an_administrator");

    const span = { from: from<never>("2026-12-01"), to: from<never>("2026-12-31") };
    assert.deepEqual(await w.look(w.fay, aiUse, { of: { kind: "account", account }, ...span }), []);
    const waits = await w.look(w.fay, aiAttention, {});
    assert.deepEqual(waits.map((one) => ("member" in one ? [one.about, one.member] : [one.about])).sort(), [
      ["alert", null],
      ["limit", null],
      ["looks_on"],
    ]);
    const { accounts } = await w.look(w.fay, ownersAi, { of: { kind: "team" } });
    const byMember = accounts.flatMap((one) => ("connection" in one ? one.limits.map((each) => each.byMember) : []));
    assert.deepEqual(byMember, [null, null, []]);
    assert.ok(!JSON.stringify([waits, accounts, await w.queued(w.fay)]).includes('"ann"'));

    const mine = await w.look(ann, aiUse, { of: { kind: "mine" }, ...span });
    assert.deepEqual(
      mine.map((line) => [line.member, line.use, line.account, line.totals.calls]),
      [["ann", "limited_look", account, 1]],
    );
    assert.deepEqual(await w.look(w.fay, aiUse, { of: { kind: "mine" }, ...span }), []);

    // What its owner was told once of its being on is told no more.
    await w.done(w.fay, markAttentionSeen, {
      items: waits.flatMap((one) => (one.about === "looks_on" ? [one.item] : [])),
    });
    assert.ok(!(await w.look(w.fay, aiAttention, {})).some((one) => one.about === "looks_on"));

    // On the month's last evening of the team it is the next month in UTC already.
    await w.done(w.fay, setTeamZone, { zone: "America/Los_Angeles" });
    await w.later(9 * DAY + 11 * HOUR);
    assert.deepEqual([await cost(0), await cost(1)], [sum, november]);
    await w.later(4 * HOUR);
    assert.deepEqual([(await cost(0)).month, await cost(1)], ["2027-01", sum]);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an AI that a call of the release before told, reported to this one, is told again ahead of a look": async (
    state,
  ) => {
    const { w, ann, project } = await harbor(state);
    await w.account(ann, of(project));
    const { hold } = value(await looks(w, "ann", [project]));
    const opening = async () => value(await w.seam.credential(await w.admit(w.scheduler), hold, false)).opening;
    const told = { opening: { reply: null, objected: false } };
    // Nothing was handed out under the hold by this release yet.
    value(w.seam.count(w.made(hold, told)));
    assert.ok((await opening()) !== null);
    value(w.seam.count(w.made(hold, told)));
    assert.equal(await opening(), null);
  },

  "a look's hold presents nothing more once its holder has left, and a sum with no price is told in tokens": async (
    state,
  ) => {
    const { w, ann, project } = await harbor(state, listOf({ ais: [ai({ ai: LARGE, plans: [reached(KEYS)] })] }));
    const { account } = await w.account(w.fay, TEAM);
    const { hold } = value(await looks(w, "ann", [project]));
    value(w.seam.count(w.made(hold)));
    const month = from<Month>("2026-12");
    const told = { month, money: [], tokens: 150 };
    assert.deepEqual(await w.look(w.fay, aiLooksCost, { account, back: 0 }), { ...told, whole: true });
    const unsaid = {
      input: null,
      output: null,
      cache_read: null,
      cache_write: null,
      cache_write_long: null,
      search: null,
    };
    value(w.seam.count(w.made(hold, { metered: unsaid })));
    assert.deepEqual(await w.look(w.fay, aiLooksCost, { account, back: 0 }), { ...told, whole: false });
    await w.leave("ann");
    refusedWith(await w.seam.credential(await w.admit(w.scheduler), hold, false), "hold_absent");
    refusedWith(await looks(w, "ann", [project]), "member_not_served");
  },
});
