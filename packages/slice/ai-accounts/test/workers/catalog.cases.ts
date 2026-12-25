// The built-in AI's account, which the team is given as the founder chose and a list has it.
import assert from "node:assert/strict";
import { type AiList } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { chooseAssistant, orderAccounts, ownersAi, reconnectAccount, removeAccount } from "../../contract.ts";
import { BUILT_IN, CLOUD, listOf, MINI } from "./lists.ts";
import { actor, at, DAY, refusedWith, value, type World, world } from "./support.ts";

type Given = Omit<AiList, "unread">;
const TEAM = { kind: "team" } as const;

/** Publishes a list and has the consumer fetch it the next day. */
async function published(w: World, list: Given) {
  w.published.list = await w.key.sign(list);
  await w.later(DAY);
  await w.fire();
}

export const Cases = casesObject({
  // canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
  // canon:er5np5 — The founder chooses how members reach the assistant
  "a founder who has the team's account serve members is given the built-in AI's, on, behind any outside account":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      refusedWith(await w.act(ann, chooseAssistant, { reach: "team" }), "not_an_administrator");
      assert.equal((await w.look(w.fay, ownersAi, { of: TEAM })).assistantChosen, null);
      const chosen = await w.done(w.fay, chooseAssistant, { reach: "team_and_members" });
      assert.deepEqual(chosen, { reach: "team_and_members", by: "fay", at: at(w.now()) });
      refusedWith(await w.act(w.fay, chooseAssistant, { reach: "none" }), "assistant_already_chosen");
      const [given] = (await w.look(w.fay, ownersAi, { of: TEAM })).accounts;
      assert.ok(given !== undefined && "connectedBy" in given);
      assert.deepEqual([given.plan, given.on, given.connectedBy], [BUILT_IN, true, null]);
      assert.equal(value(await w.pays("ann")).line.account, given.account);
      assert.ok(!w.held.told(actor("ann"), TEAM, CLOUD));
      const outside = await w.account(w.fay, TEAM);
      const order = async () => (await w.look(w.fay, ownersAi, { of: TEAM })).order.accounts;
      assert.deepEqual(await order(), [outside.account, given.account]);
      // Connected again by an administrator, it is still the one the team was given.
      const anew = { account: given.account, given: { way: "built_in" }, limitsTold: [] } as const;
      assert.equal((await w.done(w.fay, reconnectAccount, anew)).account.connectedBy, null);
      const second = await w.account(w.fay, TEAM);
      assert.deepEqual(await order(), [outside.account, second.account, given.account]);
      await w.done(w.fay, orderAccounts, {
        owner: TEAM,
        accounts: [given.account, second.account, outside.account],
      });
      const third = await w.account(w.fay, TEAM);
      assert.deepEqual(await order(), [given.account, second.account, outside.account, third.account]);
      await w.done(w.fay, removeAccount, { account: given.account });
      await published(w, { ...listOf(), number: 2 });
      assert.equal((await order()).length, 3);
    },

  // canon:er5np5 — The founder chooses how members reach the assistant
  "one who chose members' own accounts, or no assistant, or has not chosen, is given none": async (state) => {
    const w = await world(state);
    const accounts = async () => (await w.look(w.fay, ownersAi, { of: TEAM })).accounts.length;
    assert.equal(await accounts(), 0);
    await w.done(w.fay, chooseAssistant, { reach: "members" });
    await published(w, { ...listOf(), number: 2 });
    assert.equal(await accounts(), 0);
    // An administrator may still connect it.
    await w.account(w.fay, TEAM, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] });
    assert.deepEqual(value(await w.pays("fay")).line.ais, [MINI]);
  },

  "the choice made before any list has the built-in AI is honored when one comes": async (state) => {
    const w = await world(state, { list: null });
    await w.done(w.fay, chooseAssistant, { reach: "team" });
    assert.deepEqual((await w.look(w.fay, ownersAi, { of: TEAM })).accounts, []);
    await published(w, listOf());
    assert.equal((await w.look(w.fay, ownersAi, { of: TEAM })).accounts.length, 1);
  },

  // canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
  // canon:er5np5 — The founder chooses how members reach the assistant
  "the built-in AI connected by hand and removed before the choice is given still; one turned on stands in its place":
    async (state) => {
      const w = await world(state);
      const byHand = (on: boolean) =>
        w.account(w.fay, TEAM, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD], on });
      const removed = await byHand(true);
      await w.done(w.fay, removeAccount, { account: removed.account });
      const waiting = await byHand(false);
      await w.done(w.fay, chooseAssistant, { reach: "team" });
      const { accounts } = await w.look(w.fay, ownersAi, { of: TEAM });
      assert.deepEqual(
        accounts.map((one) => [one.account === waiting.account, one.on]),
        [
          [true, false],
          [false, true],
        ],
      );
    },

  // canon:er5np5 — The founder chooses how members reach the assistant
  "one an administrator had connected and turned on serves in place of the one given, and removed is not made again":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, TEAM, {
        plan: BUILT_IN,
        given: { way: "built_in" },
        told: [CLOUD],
      });
      await w.done(w.fay, chooseAssistant, { reach: "team" });
      const accounts = async () => (await w.look(w.fay, ownersAi, { of: TEAM })).order.accounts;
      assert.deepEqual(await accounts(), [account]);
      await w.done(w.fay, removeAccount, { account });
      await published(w, { ...listOf(), number: 2 });
      assert.deepEqual(await accounts(), []);
    },
});
