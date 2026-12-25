// Accounts on the plan of a team's own AI: how each is connected, what its name at the gateway does to them, and their
// going with it.
import assert from "node:assert/strict";
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import { type AiId, type OwnAi, removeOwnAi, saveOwnAi } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agreeToRecipient,
  chooseAssistant,
  confirmKeyEntered,
  connectAccount,
  type KeyStore,
  ownersAi,
  reconnectAccount,
} from "../../contract.ts";
import { BUILT_IN, from, MET, PRICES } from "./lists.ts";
import { at, LIMITS, MINUTE, refusedWith, value, type World, world } from "./support.ts";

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

export const Cases = casesObject({
  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "no account is connected by a key before the gateway knows its address, and any other way it is": async (state) => {
    const w = await world(state);
    w.ownAis.tells = "gateway-unavailable";
    const own = await saved(w);
    const connect = (given: object) =>
      w.act(w.fay, connectAccount, {
        ...{ owner: { kind: "team" }, plan: own.plan, name: "Again", told: [], limitsTold: LIMITS },
        given: given as never,
      });
    for (const way of ["key", "key_at_gateway"]) refusedWith(await connect({ way }), "way_not_offered", way);
    value(await connect({ way: "built_in" }));
    w.ownAis.tells = "ok";
    await w.fire(15 * MINUTE);
    value(await connect({ way: "key" }));
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "a name at the gateway that is corrected has each key given for its accounts entered again": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    w.ownAis.tells = "gateway-not-granted";
    const own = await saved(w);
    const named = (gateway: string) => saved(w, { gateway: gateway as GatewayProvider }, own.ai);
    await named("custom-ours");
    const on = { plan: own.plan, told: [] };
    const { account } = await w.account(w.fay, { kind: "team" }, on);
    const keyless = await w.account(w.fay, { kind: "team" }, { ...on, given: { way: "built_in" } });
    const { account: due } = await w.done(ann, connectAccount, {
      ...{ owner: { kind: "own" }, name: "Ann's", given: { way: "key" }, limitsTold: LIMITS },
      ...on,
    });
    const presents = (of = account) => w.presents(w.fay, of, "fay");
    value(await presents());
    await named("custom-others");
    assert.equal(w.keys.size, 0);
    refusedWith(await presents(), "not_connected");
    value(await presents(keyless.account));
    const since = at(w.now());
    assert.deepEqual(await w.waits(w.fay), [{ about: "reconnect", account, since }]);
    assert.deepEqual(await w.waits(ann), [{ about: "reconnect", account: due.account, since }]);
    // A key sent by the form that was open goes by the name there was, and connects nothing.
    w.keys.set(due.keyDue as string, "k");
    refusedWith(await w.act(ann, confirmKeyEntered, { account: due.account }), "key_not_found");

    const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
    const { account: entered } = await w.done(w.fay, reconnectAccount, again);
    w.keys.set(entered.keyDue as string, "k");
    await w.done(w.fay, confirmKeyEntered, { account });
    value(await presents());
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
    const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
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
    value(await w.presents(w.fay, account, "fay"));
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
    const given = { given: { way: "key" }, limitsTold: LIMITS } as const;
    meanwhile.does = async () => void (await named("custom-others"));
    refusedWith(await w.act(w.fay, reconnectAccount, { account, ...given }), "key_store_unavailable");
    meanwhile.does = async () => void (await named("custom-ours"));
    const connect = { owner: { kind: "team" }, plan: own.plan, name: "Again", told: [], ...given } as const;
    refusedWith(await w.act(w.fay, connectAccount, connect), "key_store_unavailable");
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "removed, it goes from the gateway once no key of its accounts is left or can still come": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const own = await saved(w);
    const { account } = await w.account(ann, { kind: "own" }, { plan: own.plan, told: [] });
    const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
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
      const presents = () => w.presents(w.fay, account, "fay");
      value(await presents());
      w.trouble(account, "credential_refused");
      refusedWith(await presents(), "not_connected");
      assert.deepEqual(await w.waits(w.fay), [{ about: "reconnect", account, since: at(w.now()) }]);
      const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: due } = await w.done(w.fay, reconnectAccount, again);
      w.keys.set(due.keyDue as string, "k");
      await w.done(w.fay, confirmKeyEntered, { account });
      value(await presents());
    },

  "removing it takes the accounts on its plan with it, whoever's, and tells each owner": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const own = await saved(w);
    const { account } = await w.account(ann, { kind: "own" }, { plan: own.plan, told: [], name: "Ann's" });
    refusedWith(await w.act(ann, removeOwnAi, { ai: own.ai }), "not_an_administrator");
    await w.done(w.fay, removeOwnAi, { ai: own.ai });
    assert.equal(w.keys.size, 0);
    refusedWith(await w.pays("ann"), "no_account");
    const [told] = await w.waits(ann);
    assert.ok(told?.about === "account_removed");
    assert.deepEqual([told.aiName, told.removed.account, told.removed.name], [STATED.name, account, "Ann's"]);
    assert.deepEqual(await w.waits(w.fay), []);
    refusedWith(await w.act(w.fay, removeOwnAi, { ai: own.ai }), "ai_unknown");
    refusedWith(
      await w.act(ann, connectAccount, {
        owner: { kind: "own" },
        plan: own.plan,
        name: "n",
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
    const connect = { owner: { kind: "own" }, plan: own.plan, name: "Mine", given } as const;
    refusedWith(await w.act(w.fay, connectAccount, { ...connect, told: [], limitsTold: [] }), "plan_unknown");
  },
});
