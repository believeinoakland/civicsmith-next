// A member's own ranking of the accounts available to them.
import assert from "node:assert/strict";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type AiAccountId, addTeamAccount, myAi, openAccount, orderAccounts, rankAccounts } from "../../contract.ts";
import { refusedWith, value, world } from "./support.ts";

const TEAM = { kind: "team" } as const;
const OWN: OwnerGiven = { kind: "own" };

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
});
