// Each member's own budget on an account: what it holds back, and who sees it.
import assert from "node:assert/strict";
import { type AccountLimit, agreeToRecipient, ownersAi, rankAccounts, setLimits } from "@civicsmith/slice-ai-accounts";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, markAttentionSeen, myAi } from "../../contract.ts";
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

export const Cases = casesObject({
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
