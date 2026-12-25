// A member's own ranking of the accounts available to them, and each member's budget on those that are others'.
import assert from "node:assert/strict";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AccountLimit,
  type AiAccountId,
  addTeamAccount,
  agreeToRecipient,
  aiAttention,
  markAttentionSeen,
  myAi,
  openAccount,
  orderAccounts,
  ownersAi,
  rankAccounts,
  setLimits,
} from "../../contract.ts";
import { dollars, NORTH } from "./lists.ts";
import { at, DAY, refusedWith, value, type World, world } from "./support.ts";

const TEAM = { kind: "team" } as const;
const OWN: OwnerGiven = { kind: "own" };
const each = (most: number, change: Partial<AccountLimit> = {}): AccountLimit => ({
  covers: "all",
  counts: "each_member",
  per: "day",
  amount: { in: "calls", most },
  does: "stop",
  ...change,
});

/** Ann, who owns a project, with two accounts of the project's, two of her own and two of the team's. */
async function six(state: DurableObjectState) {
  const w = await world(state);
  const ann = await w.member("ann");
  const project = await w.project(ann, "The Harbor");
  const it = { kind: "project", project } as const;
  const make = async (session: string, owner: OwnerGiven, name: string) =>
    (await w.account(session, owner, { name })).account;
  const [h1, h2] = [await make(ann, it, "H1"), await make(ann, it, "H2")];
  const [a1, a2] = [await make(ann, OWN, "A1"), await make(ann, OWN, "A2")];
  const [t1, t2] = [await make(w.fay, TEAM, "T1"), await make(w.fay, TEAM, "T2")];
  /** The accounts' names in the order they are used, in the project or in none. */
  const used = async (where: typeof project | null = project) =>
    (await w.look(ann, myAi, { project: where })).paying.map((line) => line.name).join(" ");
  const rank = (accounts: readonly AiAccountId[] | null) => w.act(ann, rankAccounts, { accounts });
  return { w, ann, project, it, h1, h2, a1, a2, t1, t2, used, rank };
}

export const Cases = casesObject({
  // canon:mpg6yx — A member can rank the AI accounts available to them
  "until a member ranks them a project's accounts come first, then their own, then the team's; their own go anywhere":
    async (state) => {
      const { w, ann, project, h1, a1, a2, t1, used, rank } = await six(state);
      assert.equal(await used(), "H1 H2 A1 A2 T1 T2");
      assert.equal(await used(null), "A1 A2 T1 T2");
      value(await rank([a2, h1, a1]));
      // What is left out stands where the usual order has it.
      assert.equal(await used(), "A2 H1 H2 A1 T1 T2");
      const page = await w.look(ann, myAi, { project });
      assert.deepEqual(
        [page.ranking, page.order.accounts],
        [
          [a2, h1, a1],
          [a1, a2],
        ],
      );
      const chosen = value(await w.choose(ann, w.asked("ann", { project })));
      assert.equal(chosen.account, a2);
      // Ordering their own alone moves no project work to them, and neither does a project's account connected later.
      value(await rank([a2, a1]));
      assert.equal(await used(), "H1 H2 A2 A1 T1 T2");
      value(await rank([h1, a1]));
      assert.equal(await used(), "H1 H2 A1 A2 T1 T2");
      value(await rank([t1, a1]));
      assert.equal(await used(), "H1 H2 A2 T1 A1 T2");
      value(await rank(null));
      assert.equal((await w.look(ann, myAi, { project })).ranking, null);
    },

  // canon:mpg6yx — A member can rank the AI accounts available to them
  "the team's never comes before a project's, each owner's accounts keep the order that owner declared, and none that is not available is taken":
    async (state) => {
      const { w, ann, it, h1, h2, a1, t1, t2, used, rank } = await six(state);
      refusedWith(await rank([t1, h1]), "team_before_project");
      refusedWith(await rank([a1, t1, h1]), "team_before_project");
      refusedWith(await rank([a1, a1]), "arguments_malformed");
      const bob = await w.member("bob");
      const bobs = await w.account(bob, OWN);
      refusedWith(await rank([bobs.account]), "account_absent");
      refusedWith(await w.act(bob, rankAccounts, { accounts: [h1] }), "account_absent");
      value(await rank([h2, a1, h1, t2, t1]));
      assert.equal(await used(), "H1 A1 H2 A2 T1 T2");
      await w.done(ann, orderAccounts, { owner: it, accounts: [h2, h1] });
      assert.equal(await used(), "H2 A1 H1 A2 T1 T2");
    },

  // canon:mpg6yx — A member can rank the AI accounts available to them
  "a project's account that comes after the member ranked the team's still comes before it": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const team = await w.account(w.fay, TEAM, { name: "T" });
    const extra = await w.account(w.fay, TEAM, { name: "X" });
    const own = await w.account(ann, OWN, { name: "A" });
    await w.done(ann, rankAccounts, { accounts: [team.account, own.account, extra.account] });
    const used = async () => (await w.look(ann, myAi, { project })).paying.map((line) => line.name).join(" ");
    assert.equal(await used(), "T A X");
    await w.account(ann, { kind: "project", project }, { name: "H" });
    assert.equal(await used(), "H T A X");
    // The team's own, added to the project's list, stands there as the project's.
    await w.done(w.fay, openAccount, { account: extra.account, to: { projects: true, members: false } });
    await w.done(ann, addTeamAccount, { project, account: extra.account });
    assert.equal(await used(), "H X A T");
  },

  // canon:mpg6yx — A member can rank the AI accounts available to them
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "the team's account and another project's, added to a member's own list, are not their own, and never go before a project's":
    async (state) => {
      const { w, ann, project, h1, a1, a2, t1, used, rank } = await six(state);
      await w.done(w.fay, openAccount, { account: t1, to: { projects: false, members: true } });
      const yard = await w.project(ann, "The Yard");
      const theirs = await w.account(ann, { kind: "project", project: yard }, { name: "Y" });
      await w.done(ann, openAccount, { account: theirs.account, to: { projects: false, members: true } });
      await w.done(ann, orderAccounts, { owner: OWN, accounts: [a1, t1, theirs.account, a2] });
      // With nothing ranked, their own list is used in its order.
      assert.equal(await used(), "H1 H2 A1 T1 Y A2 T2");
      refusedWith(await rank([t1, h1]), "team_before_project");
      refusedWith(await rank([t1, theirs.account]), "team_before_project");
      value(await rank([theirs.account, a1, h1]));
      assert.equal(await used(), "H1 A1 H2 Y A2 T1 T2");
      const chosen = value(await w.choose(ann, w.asked("ann", { project })));
      assert.deepEqual(chosen.payer, { kind: "project", project });
      // One ranked with no project's beside it comes after the project's all the same.
      value(await rank([t1, a2]));
      assert.equal(await used(), "H1 H2 A1 Y T1 A2 T2");
      assert.equal(await used(null), "A1 Y T1 A2 T2");
    },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "a budget used up on the project's account sends that member's work on to their own, asked first, and leaves others' be":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const project = await w.project(ann, "The Harbor");
      await w.join(project, ann, "bob", bob);
      const it = { kind: "project", project } as const;
      const harbor = await w.account(ann, it);
      const own = await w.account(bob, OWN);
      await w.done(ann, setLimits, { account: harbor.account, limits: [each(1)] });
      await w.used(bob, "bob", {}, { project });
      const asked = () => w.asked("bob", { project, act: "one act" });
      const waits = refusedWith(await w.choose(bob, asked()), "payer_not_agreed");
      assert.deepEqual([waits.account, (waits.next as { account: string }).account], [harbor.account, own.account]);
      // With nobody present it waits by the same answer.
      const agreed = [{ kind: "member", member: "bob" }] as never;
      const chosen = value(await w.choose(bob, { ...asked(), agreed }));
      assert.deepEqual([chosen.account, chosen.movedFrom], [own.account, { account: harbor.account, why: "limit" }]);
      assert.equal(value(await w.choose(ann, w.asked("ann", { project }))).account, harbor.account);
      // Ranked first, their own is used with nothing asked.
      await w.later(DAY);
      const again = await w.signedIn("bob");
      await w.done(again, rankAccounts, { accounts: [own.account, harbor.account] });
      const first = value(await w.choose(again, w.asked("bob", { project })));
      assert.deepEqual([first.account, first.movedFrom], [own.account, null]);
    },

  // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
  "each member sees their own budget and what is left of it, and the account's owners see every member's": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await w.done(ann, agreeToRecipient, NORTH);
    const { account } = await w.account(w.fay, TEAM);
    const money = each(1, { covers: "draft", per: "month", amount: { in: "money", most: dollars("0.01") } });
    const alert = each(1, { does: "alert" });
    await w.done(w.fay, setLimits, { account, limits: [each(3), money, alert] });
    await w.used(ann, "ann");
    await w.used(ann, "ann", {}, { part: "draft" });
    await w.used(w.fay, "fay");
    const budgets = async (who: string) => (await w.look(who, myAi, { project: null })).budgets;
    const tomorrow = at(Date.UTC(2026, 11, 23));
    assert.deepEqual(await budgets(ann), [
      {
        account,
        limit: each(3),
        used: { in: "calls", most: 2 },
        unstated: null,
        left: { in: "calls", most: 1 },
        ends: tomorrow,
      },
      {
        account,
        limit: money,
        // 100 tokens sent at two dollars a million, and 50 answered at ten.
        used: { in: "money", most: dollars("0.0007") },
        unstated: null,
        left: { in: "money", most: dollars("0.0093") },
        ends: at(Date.UTC(2027, 0, 1)),
      },
    ]);
    assert.deepEqual((await budgets(w.fay))[0]?.left, { in: "calls", most: 2 });
    const [held] = (await w.look(w.fay, ownersAi, { of: TEAM })).accounts;
    assert.ok(held !== undefined && "limits" in held && held.limits !== null);
    const [first] = held.limits;
    assert.ok(first !== undefined && "byMember" in first);
    assert.deepEqual(
      [first.used, first.byMember?.map(({ member, used }) => [member, used])],
      [
        { in: "calls", most: 2 },
        [
          ["ann", { in: "calls", most: 2 }],
          ["fay", { in: "calls", most: 1 }],
        ],
      ],
    );
    // To her the team's account is a line, with no one's budget on it but her own.
    assert.ok(!JSON.stringify(await w.look(ann, ownersAi, { of: TEAM })).includes("byMember"));
    await w.account(ann, OWN);
    assert.equal((await budgets(ann)).length, 2);
  },

  // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
  "owners are told of each member who nears a budget or uses it up, once for each and by name": async (state) => {
    const w: World = await world(state);
    const ann = await w.member("ann");
    await w.done(ann, agreeToRecipient, NORTH);
    const { account } = await w.account(w.fay, TEAM);
    await w.done(w.fay, setLimits, { account, limits: [each(1, { does: "alert" }), each(2)] });
    const told = async () =>
      (await w.look(w.fay, aiAttention, {})).map((one) => [one.about, "member" in one ? one.member : null]);
    await w.used(ann, "ann");
    assert.deepEqual(await told(), [["alert", "ann"]]);
    const [alert] = await w.look(w.fay, aiAttention, {});
    assert.ok(alert !== undefined && "item" in alert);
    await w.done(w.fay, markAttentionSeen, { items: [alert.item] });
    assert.deepEqual(await told(), []);
    await w.used(w.fay, "fay");
    assert.deepEqual(await told(), [["alert", "fay"]]);
    await w.used(ann, "ann");
    assert.deepEqual(await told(), [
      ["alert", "fay"],
      ["limit", "ann"],
    ]);
    refusedWith(await w.choose(ann, w.asked("ann")), "limit_reached");
    value(await w.choose(w.fay, w.asked("fay")));
  },
});
