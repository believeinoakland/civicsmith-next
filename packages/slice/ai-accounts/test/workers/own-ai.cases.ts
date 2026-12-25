// Accounts on the plan of a team's own AI: how it serves them, once its test passed, and their going with it.
import assert from "node:assert/strict";
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import {
  type AiId,
  type AiTest,
  aiCatalog,
  aiTestHolds,
  aiTests,
  allowAis,
  type OwnAi,
  removeOwnAi,
  saveOwnAi,
  startTest,
} from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agreeToRecipient,
  aiAttention,
  chooseAssistant,
  confirmKeyEntered,
  connectAccount,
  type KeyStore,
  markAttentionSeen,
  ownersAi,
  reconnectAccount,
} from "../../contract.ts";
import { found, measured, spent } from "./gate.ts";
import { BUILT_IN, dollars, from, LARGE, MET, PRICES } from "./lists.ts";
import { at, LIMITS, MINUTE, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

const fact = <T>(value: T) => ({
  known: true as const,
  value,
  by: "team" as const,
  page: null,
  read: from<never>("2026-12-22"),
  quote: null,
});
const STATED = {
  name: "Our own",
  address: "https://ai.oakland-watch.org/v1",
  takesKey: true,
  gateway: null as GatewayProvider | null,
  model: "local-7",
  adapter: "south",
  host: "Oakland Watch",
  developer: "A lab",
  checks: Object.fromEntries(
    [
      "no_training",
      "no_human_reading",
      "retention_stated",
      "place_and_law_stated",
      "no_onward_passing",
      "limits_and_notice_hold",
      "developer_origin",
    ].map((check) => [check, fact(MET)]),
  ) as unknown as OwnAi["checks"],
  prices: fact(PRICES),
};
const save = (w: World, change: object = {}, ai: AiId | null = null) =>
  w.act(w.fay, saveOwnAi, { ai, own: { ...STATED, ...change } });
const saved = (w: World, change: object = {}, ai: AiId | null = null) =>
  w.done(w.fay, saveOwnAi, { ai, own: { ...STATED, ...change } });
const start = (w: World, ai: AiId, change: object = {}) =>
  w.act(w.fay, startTest, {
    ai,
    parts: ["ask"],
    withKey: true,
    ceiling: dollars("5"),
    named: null,
    limitsTold: LIMITS,
    password: PASSWORD,
    ...change,
  });

const started = async (w: World, ai: AiId): Promise<AiTest> =>
  (value(await start(w, ai)).written as { readonly test: AiTest }).test;

export const Cases = casesObject({
  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "it serves only the parts it passed, through the address stated, once each member is told who hosts it": async (
    state,
  ) => {
    const w = await world(state);
    const own = await saved(w);
    assert.equal(own.result, null);
    const given = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [own.recipient] });
    refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
    // A connection can be tested before the AI is.
    assert.equal(value(await w.seam.chooseToTest(await w.admit(w.fay), given.account)).address, STATED.address);

    const begun = value(await start(w, own.ai)).written as {
      readonly test: AiTest;
      readonly give: { readonly form: { readonly action: string; readonly ticket: string } } | null;
    };
    assert.equal(begun.test.state, "running");
    // The key goes from the browser to the tester, by the form.
    assert.deepEqual(
      [begun.give?.form.action, begun.give?.form.ticket],
      ["https://keyholder.example.org/give-test", begun.test.test],
    );
    refusedWith(await start(w, own.ai), "test_running");
    const [asked] = w.tests.started;
    assert.deepEqual([asked?.withKey, asked?.parts, asked?.ceiling], [true, ["ask"], dollars("5")]);
    const disclosure = { said: "How this key is used.", replied: "I would rather not." };
    w.tests.reads = { state: "running", partsDone: ["ask"], spent, disclosure };
    await w.fire(MINUTE);
    const [under] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([under?.state, under?.partsDone, under?.disclosure], ["running", ["ask"], disclosure]);
    w.tests.reads = found(measured({ ask: 10 }));
    await w.fire(MINUTE);
    const [done] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([done?.state, done?.spent, done?.partsDone, done?.sent], ["found", spent, ["ask"], null]);
    assert.deepEqual([done?.parts?.ask.verdict, done?.unsealed, done?.because], ["passes", null, null]);
    assert.deepEqual(await w.look(w.fay, aiTestHolds, { test: begun.test.test }), { holds: { questions: 12 } });
    assert.ok((await w.look(w.fay, aiAttention, {})).some((one) => one.about === "test_done"));

    const chosen = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(
      [chosen.ai, chosen.address, chosen.adapter.name, chosen.recipient],
      [own.ai, STATED.address, "south", own.recipient],
    );
    // The gateway adds the key by its own name for who serves the AI, which goes with each step.
    // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
    assert.ok(own.atGateway.state === "told");
    assert.deepEqual(chosen.door, { gateway: own.atGateway.gateway });
    refusedWith(await w.choose(w.fay, w.asked("fay", { part: "draft" })), "no_ai_offered");
    const { plans, providers } = await w.look(w.fay, aiCatalog, { project: null });
    assert.ok(plans.some((plan) => plan.plan === own.plan && plan.money === "priced"));
    assert.ok(providers.some((one) => one.provider === own.recipient.provider));

    // A second test of another part leaves what the first found.
    const second = value(await start(w, own.ai, { parts: ["draft"], withKey: false, limitsTold: [] })).written;
    assert.equal((second as { readonly give: unknown }).give, null);
    w.tests.reads = found(measured({ draft: 9 }));
    await w.fire(MINUTE);
    value(await w.choose(w.fay, w.asked("fay")));
    value(await w.choose(w.fay, w.asked("fay", { part: "draft" })));
    await w.done(w.fay, allowAis, { for: { kind: "team" }, ais: [LARGE] });
    refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "no account is connected by a key before the gateway knows its address, and any other way it is": async (state) => {
    const w = await world(state);
    w.ownAis.tells = "gateway-unavailable";
    const own = await saved(w);
    const connect = (given: object) =>
      w.act(w.fay, connectAccount, {
        ...{ owner: { kind: "team" }, plan: own.plan, name: "Again", password: PASSWORD, told: [], limitsTold: LIMITS },
        given: given as never,
      });
    for (const way of ["key", "key_at_gateway"]) refusedWith(await connect({ way }), "way_not_offered", way);
    value(await connect({ way: "built_in" }));
    w.ownAis.tells = "ok";
    await w.fire(15 * MINUTE);
    value(await connect({ way: "key" }));
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "an administrator is asked for its name at the gateway, and a corrected one has each key given for it entered again":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      w.ownAis.tells = "gateway-not-granted";
      const own = await saved(w);
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "gateway_name", ai: own.ai }]);
      assert.deepEqual(await w.look(ann, aiAttention, {}), []);
      const named = (gateway: string) => saved(w, { gateway: gateway as GatewayProvider }, own.ai);
      await named("custom-ours");
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);

      const on = { plan: own.plan, told: [] };
      const { account } = await w.account(w.fay, { kind: "team" }, on);
      const keyless = await w.account(w.fay, { kind: "team" }, { ...on, given: { way: "built_in" } });
      const { account: due } = await w.done(ann, connectAccount, {
        ...{ owner: { kind: "own" }, name: "Ann's", password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS },
        ...on,
      });
      const test = async (of = account) => w.seam.chooseToTest(await w.admit(w.fay), of);
      const { hold, door } = value(await test());
      assert.deepEqual(door, { gateway: "custom-ours" });
      await named("custom-others");
      assert.equal(w.keys.size, 0);
      refusedWith(await test(), "not_connected");
      // A step under way was given the door there was.
      refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "no_ai_offered");
      value(await test(keyless.account));
      const since = at(w.now());
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "reconnect", account, since }]);
      assert.deepEqual(await w.look(ann, aiAttention, {}), [{ about: "reconnect", account: due.account, since }]);
      // A key sent by the form that was open goes by the name there was, and connects nothing.
      w.keys.set(due.keyDue as string, "k");
      refusedWith(await w.act(ann, confirmKeyEntered, { account: due.account }), "key_not_found");

      const again = { account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: entered } = await w.done(w.fay, reconnectAccount, again);
      w.keys.set(entered.keyDue as string, "k");
      await w.done(w.fay, confirmKeyEntered, { account });
      assert.deepEqual(value(await test()).door, { gateway: "custom-others" });
    },

  "a key entered after a correction of its AI's name at the gateway was undone is not dropped by a later act": async (
    state,
  ) => {
    const w = await world(state);
    w.ownAis.tells = "gateway-not-granted";
    const own = await saved(w);
    const named = (gateway: string) => save(w, { gateway: gateway as GatewayProvider }, own.ai);
    value(await named("custom-ours"));
    const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [] });
    const again = { account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
    const { account: due } = await w.done(w.fay, reconnectAccount, again);
    const { sql } = state.storage;
    sql.exec(
      "CREATE TRIGGER undoes BEFORE INSERT ON head__slice_ai_catalog__change BEGIN SELECT RAISE(ABORT, 'undone'); END",
    );
    await assert.rejects(async () => value(await named("custom-others")));
    sql.exec("DROP TRIGGER undoes");
    w.keys.set(due.keyDue as string, "k");
    await w.done(w.fay, confirmKeyEntered, { account });
    await w.done(w.fay, removeOwnAi, { ai: (await saved(w, { name: "Another" })).ai });
    assert.deepEqual([...w.keys.keys()], [due.keyDue]);
    value(await w.seam.chooseToTest(await w.admit(w.fay), account));
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "no key is waited for by a form made as its name at the gateway was being corrected": async (state) => {
    const meanwhile = { does: async () => {} };
    const keys: KeyStore = {
      form: async (place) => {
        await meanwhile.does();
        const form = { action: "https://keys.example.org/give", ticket: place, ticketField: "t", givenField: "g" };
        return { ok: true, value: { form, lapses: at(Date.UTC(2026, 11, 23)) } };
      },
      held: async () => false,
      remove: async () => ({ ok: true, value: true }),
    };
    const w = await world(state, { reach: { keys } });
    w.ownAis.tells = "gateway-not-granted";
    const own = await saved(w);
    const named = (gateway: string) => saved(w, { gateway: gateway as GatewayProvider }, own.ai);
    await named("custom-ours");
    const { account } = await w.account(
      w.fay,
      { kind: "team" },
      { plan: own.plan, told: [], given: { way: "built_in" } },
    );
    const given = { password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
    meanwhile.does = async () => void (await named("custom-others"));
    refusedWith(await w.act(w.fay, reconnectAccount, { account, ...given }), "key_store_unavailable");
    meanwhile.does = async () => void (await named("custom-ours"));
    const connect = { owner: { kind: "team" }, plan: own.plan, name: "Again", told: [], ...given } as const;
    refusedWith(await w.act(w.fay, connectAccount, connect), "key_store_unavailable");
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "removed, it goes from the gateway once no key of its accounts is left or can still come, and what is left there is told once":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const own = await saved(w);
      const { account } = await w.account(ann, { kind: "own" }, { plan: own.plan, told: [] });
      const again = { account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: due } = await w.done(ann, reconnectAccount, again);
      assert.equal((await w.done(w.fay, removeOwnAi, { ai: own.ai })).atGateway, "to_be_taken_away");
      // The form open for it still brings one.
      w.keys.set(due.keyDue as string, "k");
      await w.fire(15 * MINUTE);
      assert.deepEqual(w.ownAis.forgotten, []);
      for (let turn = 0; turn < 3; turn++) await w.fire(15 * MINUTE);
      assert.equal(w.keys.size, 0);
      assert.ok(own.atGateway.state === "told");
      assert.deepEqual(w.ownAis.forgotten, [own.atGateway.gateway]);

      const two = await saved(w);
      w.ownAis.forgets = "gateway-not-granted";
      assert.equal((await w.done(w.fay, removeOwnAi, { ai: two.ai })).atGateway, "left");
      const [left] = await w.look(w.fay, aiAttention, {});
      assert.ok(left?.about === "left_at_gateway" && two.atGateway.state === "told");
      assert.deepEqual([left.gateway, left.aiName], [two.atGateway.gateway, STATED.name]);
      await w.done(w.fay, markAttentionSeen, { items: [left.item] });
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    },

  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "a member agrees to the recipient of an AI there is, and to none that its changed host took away": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    assert.deepEqual(await w.done(w.fay, agreeToRecipient, own.recipient), own.recipient);
    await saved(w, { host: "Another host" }, own.ai);
    refusedWith(await w.act(w.fay, agreeToRecipient, own.recipient), "arguments_malformed");
  },

  // canon:jg6v82 — Test an AI that isn't listed
  // canon:er5np5 — The founder chooses how members reach the assistant
  "one that asks for no key leaves the team its built-in AI, and waits to be connected again once its host asks for one":
    async (state) => {
      const w = await world(state);
      const own = await saved(w);
      const none = { way: "built_in" } as const;
      const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, given: none, told: [] });
      await w.done(w.fay, chooseAssistant, { reach: "team" });
      const { accounts } = await w.look(w.fay, ownersAi, { of: { kind: "team" } });
      assert.deepEqual(
        accounts.map((one) => one.plan),
        [own.plan, BUILT_IN],
      );
      const test = async () => w.seam.chooseToTest(await w.admit(w.fay), account);
      const { hold } = value(await test());
      value(w.trouble(hold, { what: "credential_refused" }));
      refusedWith(await test(), "not_connected");
      const told = await w.look(w.fay, aiAttention, {});
      assert.deepEqual(told, [{ about: "reconnect", account, since: at(w.now()) }]);
      const again = { account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: due } = await w.done(w.fay, reconnectAccount, again);
      w.keys.set(due.keyDue as string, "k");
      await w.done(w.fay, confirmKeyEntered, { account });
      value(await test());
    },

  // canon:jg6v82 — Test an AI that isn't listed
  "one whose host no longer serves its model is offered again once saved, and a late report on the old model is not taken":
    async (state) => {
      const w = await world(state, { reach: { fetchList: null } });
      const own = await saved(w);
      const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [own.recipient] });
      const test = async () => w.seam.chooseToTest(await w.admit(w.fay), account);
      const { hold } = value(await test());
      value(w.trouble(hold, { what: "model_gone" }));
      refusedWith(await test(), "no_ai_offered");
      await saved(w, { model: "local-8" }, own.ai);
      assert.equal(value(await test()).model, "local-8");
      value(w.trouble(hold, { what: "model_gone" }));
      value(await test());
    },

  "removing it takes the accounts on its plan with it, whoever's, and each owner is told once": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const own = await saved(w);
    const { account } = await w.account(ann, { kind: "own" }, { plan: own.plan, told: [], name: "Ann's" });
    refusedWith(await w.act(ann, removeOwnAi, { ai: own.ai }), "not_an_administrator");
    await w.done(w.fay, removeOwnAi, { ai: own.ai });
    assert.equal(w.keys.size, 0);
    refusedWith(await w.choose(ann, w.asked("ann")), "no_account");
    const [told] = await w.look(ann, aiAttention, {});
    assert.ok(told?.about === "account_removed");
    assert.deepEqual([told.aiName, told.removed.account, told.removed.name], [STATED.name, account, "Ann's"]);
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    refusedWith(await w.act(w.fay, removeOwnAi, { ai: own.ai }), "ai_unknown");
    refusedWith(
      await w.act(ann, connectAccount, {
        owner: { kind: "own" },
        plan: own.plan,
        name: "n",
        password: PASSWORD,
        given: { way: "key" },
        told: [],
        limitsTold: LIMITS,
      }),
      "plan_unknown",
    );
  },

  "none is connected to one that is removed while what it presents is being asked for": async (state) => {
    const meanwhile = { does: async () => {} };
    const references = async () => {
      await meanwhile.does();
      return true;
    };
    const w = await world(state, { reach: { references } });
    const own = await saved(w);
    meanwhile.does = async () => void (await w.done(w.fay, removeOwnAi, { ai: own.ai }));
    const given = { way: "reference", reference: { store: "vault", name: "the key" } } as const;
    const connect = { owner: { kind: "own" }, plan: own.plan, name: "Mine", password: PASSWORD, given } as const;
    refusedWith(await w.act(w.fay, connectAccount, { ...connect, told: [], limitsTold: [] }), "plan_unknown");
  },
});
