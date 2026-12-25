// A member's own page, and who sees what an account was used for once it is gone or its list changed.
import assert from "node:assert/strict";
import { setProjectSight } from "@civicsmith/kernel-authority";
import {
  agreeToRecipient,
  openAccount,
  orderAccounts,
  preferAi,
  rankAccounts,
  removeAccount,
  switchSuggestions,
} from "@civicsmith/slice-ai-accounts";
import { keepFromAi, type OwnerGiven, requireCheck } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, aiUse, markAttentionSeen, myAi } from "../../contract.ts";
import { from, NORTH, SMALL } from "./lists.ts";
import { MINUTE, refusedWith, value, world } from "./support.ts";

const TEAM = { kind: "team" } as const;
const OWN: OwnerGiven = { kind: "own" };

export const Cases = casesObject({
  // canon:62q7rj — Your AI
  "a member's page says what serves them for each part, or the code of why nothing does": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const none = await w.look(ann, myAi, { project: null });
    assert.deepEqual(none.serving.ask, { served: false, code: "no_account" });
    assert.ok(!("explore" in none.serving));
    await w.account(w.fay, TEAM, { name: "Team" });
    assert.deepEqual((await w.look(ann, myAi, { project: null })).serving.ask, {
      served: false,
      code: "recipient_not_told",
    });
    const own = await w.account(ann, OWN);
    await w.done(ann, preferAi, { ai: SMALL });
    await w.done(ann, switchSuggestions, { on: true });
    const page = await w.look(ann, myAi, { project: null });
    const line = { account: own.account, owner: own.owner, name: own.name, plan: own.plan, ais: own.ais, on: true };
    assert.deepEqual(page.serving.draft, { served: true, account: line, ai: SMALL });
    assert.deepEqual([page.prefers, page.suggestions, page.told], [SMALL, true, [NORTH]]);
    assert.deepEqual(page.accounts, [own]);
    const project = await w.project(w.fay, "The Harbor");
    refusedWith(await w.act(ann, myAi, { project }), "not_a_participant");
  },

  // canon:mpg6yx — A member can rank the AI accounts available to them
  // canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
  "a member's page has the accounts that may pay in their order, what is required of their work and what is kept away":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const project = await w.project(ann, "The Harbor");
      const it = { kind: "project", project } as const;
      const [harbor, own] = [await w.account(ann, it), await w.account(ann, OWN)];
      await w.done(ann, requireCheck, { for: it, check: "no_training", required: true, acceptsExceptions: true });
      const kept = await w.done(w.fay, keepFromAi, { what: TEAM, on: true, reason: "Sources asked" });
      const [page, there] = [await w.look(ann, myAi, { project: null }), await w.look(ann, myAi, { project })];
      assert.deepEqual([page.checks[0]?.required, there.checks[0]?.by, page.keptAway], [false, ["project"], kept]);
      const paying = async () => (await w.look(ann, myAi, { project })).paying.map((line) => line.account);
      assert.deepEqual([there.ranking, await paying()], [null, [harbor.account, own.account]]);
      await w.done(ann, rankAccounts, { accounts: [own.account, harbor.account] });
      assert.deepEqual(await paying(), [own.account, harbor.account]);
      await w.done(w.fay, keepFromAi, { what: TEAM, on: false, reason: null });
      assert.equal(value(await w.choose(ann, w.asked("ann", { project }))).account, own.account);
    },

  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "an account of a project hidden since is told once to have left a member's list, with nothing of it, and pays no more":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const project = await w.project(ann, "The Harbor");
      const harbor = await w.account(ann, { kind: "project", project }, { name: "The Harbor's money" });
      await w.done(ann, openAccount, { account: harbor.account, to: { projects: true, members: true } });
      await w.done(bob, orderAccounts, { owner: OWN, accounts: [harbor.account] });
      await w.done(bob, agreeToRecipient, NORTH);
      value(await w.choose(bob, w.asked("bob")));
      w.pass(MINUTE);
      await w.done(ann, setProjectSight, { project, sight: "hidden", reason: null });
      refusedWith(await w.choose(bob, w.asked("bob")), "no_account");
      const [left] = await w.look(bob, aiAttention, {});
      assert.ok(left?.about === "left_list");
      assert.deepEqual(left, { about: "left_list", item: left.item, list: { kind: "member", member: "bob" } });
      assert.ok(!JSON.stringify(await w.look(bob, myAi, { project: null })).includes(harbor.account));
      await w.done(bob, markAttentionSeen, { items: [left.item, from<typeof left.item>("nothing of theirs")] });
      assert.deepEqual(await w.look(bob, aiAttention, {}), []);
    },

  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "an account removed pays for nothing more, by an open hold either, and its use is still its owners' alone to see":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account } = await w.account(ann, OWN);
      await w.used(ann, "ann");
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      await w.done(ann, removeAccount, { account });
      refusedWith(await w.seam.credential(await w.admit(ann), hold, true), "account_absent");
      refusedWith(await w.choose(ann, w.asked("ann")), "no_account");
      const day = from<never>("2026-12-22");
      const lines = await w.look(ann, aiUse, { of: { kind: "account", account }, from: day, to: day });
      assert.equal(lines[0]?.totals.calls, 1);
      refusedWith(
        await w.act(w.fay, aiUse, { of: { kind: "account", account }, from: day, to: day }),
        "account_absent",
      );
    },
});
