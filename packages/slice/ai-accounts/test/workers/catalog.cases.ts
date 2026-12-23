// Taking the list, the built-in AI's account, the founder's choice, and the catalog as members read it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiList,
  aiAttention,
  aiCatalog,
  aiResults,
  allowAis,
  chooseAssistant,
  connectAccount,
  keepFromAi,
  orderAccounts,
  ownersAi,
  removeAccount,
} from "../../contract.ts";
import { result } from "./gate.ts";
import {
  adapter,
  BUILT_IN,
  CLOUD,
  each,
  FREE,
  from,
  KEYS,
  LARGE,
  listOf,
  MINI,
  PARTS,
  SMALL,
  withAi,
  withPlan,
} from "./lists.ts";
import { listKey } from "./signing.ts";
import { at, DAY, LIMITS, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

type Given = Omit<AiList, "unread">;
const TEAM = { kind: "team" } as const;

const held = async (w: World) => (await w.look(w.fay, aiCatalog, { project: null })).list;
/** Publishes a list and has the consumer fetch it the next day. */
async function published(w: World, list: Given | string, key = w.key) {
  w.published.list = await key.sign(list);
  await w.later(DAY);
  await w.fire();
  return held(w);
}
const about = async (w: World, what: string) =>
  (await w.look(w.fay, aiAttention, {})).filter((one) => one.about === what);

export const Cases = casesObject({
  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "a list is taken only when a key given signed it, it reads, it is newer, and it names all the one held named": async (
    state,
  ) => {
    const w = await world(state);
    assert.deepEqual(await held(w), {
      number: 1,
      issued: "2026-12-20T12:00:00Z",
      fetched: null,
      old: false,
      newerUnread: false,
      unread: [],
    });
    const second = { ...listOf(), number: 2 };
    assert.equal((await published(w, second, await listKey()))?.number, 1);
    assert.equal((await published(w, "{"))?.number, 1);
    assert.equal((await published(w, { ...second, ais: second.ais.slice(1) }))?.number, 1);
    assert.equal((await published(w, { ...second, plans: [] }))?.number, 1);
    const taken = await published(w, second);
    assert.deepEqual([taken?.number, taken?.fetched], [2, at(w.now())]);
    assert.equal((await published(w, listOf()))?.number, 2);
    // Its text changed after it was signed.
    const signed = await w.key.sign({ ...listOf(), number: 9 });
    w.published.list = { ...signed, text: signed.text.replace('"number":9', '"number":8') };
    await w.later(DAY);
    await w.fire();
    assert.equal((await held(w))?.number, 2);
  },

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  "a list naming what this release cannot read still names it, so its retirements arrive": async (state) => {
    const w = await world(state);
    const list = withAi(SMALL, {
      standing: { standing: "retired", from: from("2026-12-22T00:00:00Z"), because: "other" },
    });
    const unknown = {
      ...list,
      number: 2,
      plans: list.plans.map((one) => (one.plan === FREE ? { ...one, kind: "barter" } : one)),
    };
    const now = await published(w, unknown as unknown as Given);
    assert.deepEqual([now?.number, now?.unread.map((entry) => entry.id)], [2, [FREE]]);
    const { entries } = await w.look(w.fay, aiCatalog, { project: null });
    const small = entries.find((entry) => entry.ai.ai === SMALL);
    assert.deepEqual(small?.notOffered.ask, [{ why: "retired" }]);
  },

  // canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
  "a copy that cannot fetch keeps its list and says after two weeks that it is old, and that a newer one is out":
    async (state) => {
      const w = await world(state);
      await published(w, { ...listOf(), number: 2 });
      w.published.list = null;
      await w.later(13 * DAY);
      await w.fire();
      assert.equal((await held(w))?.old, false);
      assert.deepEqual(await about(w, "list_old"), []);
      await w.later(DAY);
      await w.fire();
      assert.deepEqual([(await held(w))?.old, (await held(w))?.number], [true, 2]);
      assert.equal((await about(w, "list_old")).length, 1);
      // Fetched again, the same list is not old.
      assert.equal((await published(w, { ...listOf(), number: 2 }))?.old, false);
      const newer = { ...listOf(), number: 3, format: "civicsmith-ai-list/2" } as unknown as Given;
      assert.deepEqual([(await published(w, newer))?.newerUnread, (await held(w))?.number], [true, 2]);
      assert.equal((await published(w, { ...listOf(), number: 4 }))?.newerUnread, false);
    },

  "a list the release ships that does not verify leaves no listed AI, and everything else works": async (state) => {
    const w = await world(state, { signedBy: await listKey() });
    assert.equal(await held(w), null);
    assert.deepEqual(await about(w, "no_list"), [{ about: "no_list" }]);
    await w.done(w.fay, keepFromAi, { what: TEAM, on: true, reason: "Not yet" });
    assert.equal(w.kept()?.team, true);
    refusedWith(
      await w.act(w.fay, connectAccount, {
        owner: TEAM,
        plan: KEYS,
        name: "n",
        password: PASSWORD,
        given: { way: "key" },
        told: [],
        limitsTold: LIMITS,
      }),
      "plan_unknown",
    );
    assert.equal((await published(w, listOf()))?.number, 1);
  },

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
      refusedWith(await w.choose(ann, w.asked("ann")), "recipient_not_told");
      const outside = await w.account(w.fay, TEAM);
      const order = async () => (await w.look(w.fay, ownersAi, { of: TEAM })).order.accounts;
      assert.deepEqual(await order(), [outside.account, given.account]);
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
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).ai, MINI);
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

  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  "the catalog says of every AI why it is not offered, and that a provider no longer serves it only where no plan does":
    async (state) => {
      const list = {
        ...withPlan(
          FREE,
          { standing: { standing: "lapsed", from: from("2026-12-01T00:00:00Z"), because: "answers_changed" } },
          withAi(SMALL, { adapter: adapter("north", 9) }),
        ),
        results: [
          {
            ai: null,
            name: "A model at home",
            ...{ adapter: "north", parts: each(PARTS, result("passes")) },
            jobs: [],
            tests: [{ by: null, nameUnchecked: true, day: from<never>("2026-12-01"), grade: "B" }],
          },
        ],
      };
      const w = await world(state, { list });
      const ann = await w.member("ann");
      const why = async (id: string) => {
        const { entries } = await w.look(ann, aiCatalog, { project: null });
        return entries.find((entry) => entry.ai.ai === id)?.notOffered.ask;
      };
      assert.deepEqual(await why(LARGE), []);
      assert.deepEqual(await why(SMALL), [{ why: "needs_newer_release" }]);
      assert.deepEqual(await why("south-one"), [{ why: "plan_ended" }]);
      await w.done(w.fay, allowAis, { for: TEAM, ais: [SMALL] });
      assert.deepEqual(await why(LARGE), [{ why: "not_allowed", by: "team" }]);
      await w.done(w.fay, allowAis, { for: TEAM, ais: null });
      assert.deepEqual(await w.look(ann, aiResults, {}), list.results);

      // One account's report takes the AI from every account on the plan, until a newer list comes.
      await w.account(w.fay, TEAM);
      const own = await w.account(ann, { kind: "own" });
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      value(w.trouble(hold, { what: "model_gone" }));
      assert.equal(refusedWith(await w.choose(ann, w.asked("ann")), "no_ai_offered").account, own.account);
      refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
      assert.deepEqual(await why(LARGE), []);
      await published(w, { ...list, number: 2 });
      value(await w.choose(w.fay, w.asked("fay")));
      const project = await w.project(w.fay, "The Harbor");
      refusedWith(await w.act(await w.signedIn("ann"), aiCatalog, { project }), "not_a_participant");
    },
});
