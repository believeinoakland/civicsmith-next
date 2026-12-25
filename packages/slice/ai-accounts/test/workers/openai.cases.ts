// The founding provider's accounts, from a list as its own pages have it: by key, by its organization's federated
// credentials and by a ChatGPT sign-in, each from connecting to its first call.
import assert from "node:assert/strict";
import { providers } from "@civicsmith/fleet-keyholder";
import { type AiId, type AiPlanId, type PriceLine, requireCheck } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginSignIn,
  connectAccount,
  finishSignIn,
  myAi,
  openingStatement,
  ownersAi,
  setLimits,
  switchAccount,
} from "../../contract.ts";
import { adapter, ai, dollars, from, listOf, plan, reached, stated } from "./lists.ts";
import { HOUR, LIMITS, PASSWORD, refusedWith, value, world } from "./support.ts";

const TEAM = { kind: "team" } as const;
const OWN = { kind: "own" } as const;
const OPENAI = { provider: from<never>("openai"), host: from<never>("openai") };
const API = from<AiPlanId>("openai-api");
const CHATGPT = from<AiPlanId>("openai-chatgpt");
const SOL = from<AiId>("openai-gpt-6.2-sol");
/** Its keyholder's row, the first there is. */
const [ROW] = providers;

const LONG = 272_000;
const price = (metered: PriceLine["metered"], amount: string, aboveInput: number | null): PriceLine => ({
  metered,
  units: 1_000_000,
  price: dollars(amount),
  aboveInput,
});
/** Prices with a dearer one for a long request, as it has them; the long one's amounts are the case's own. */
const PRICES = [
  price("input", "2", null),
  price("output", "10", null),
  price("input", "4", LONG),
  price("output", "15", LONG),
];

const list = listOf({
  number: 5,
  providers: [{ provider: OPENAI.provider, name: { en: "OpenAI" }, page: "https://openai.com/" }],
  plans: [
    plan({ plan: API, provider: OPENAI.provider, ways: ["key", "key_at_gateway", "federated"] }),
    plan({
      plan: CHATGPT,
      provider: OPENAI.provider,
      kind: "subscription",
      ways: ["keyholder"],
      signIn: { by: "keyholder", provider: ROW?.id as never },
      money: "none",
    }),
  ],
  ais: [
    ai({
      ai: SOL,
      ...OPENAI,
      // Its models since GPT-5.6 have a name with no date in it, and its pages do not call every one a snapshot.
      model: "gpt-6.2-sol",
      moves: { known: false },
      // What its people may read by default is not settled, so the check is unanswered for the API.
      plans: [reached(API, stated(PRICES), { no_human_reading: { known: false } }), reached(CHATGPT)],
      adapter: adapter("north", 1, { store: false }),
    }),
  ],
});

export const Cases = casesObject({
  // canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "by key: held by the gateway, told how it is used, priced whole once a request is long, and stopped by the check nobody answered":
    async (state) => {
      const w = await world(state, { list });
      const { account } = await w.account(w.fay, TEAM, { plan: API, told: [OPENAI] });
      const requires = (required: boolean) =>
        w.done(w.fay, requireCheck, { for: TEAM, check: "no_human_reading", required, acceptsExceptions: false });
      await requires(true);
      assert.deepEqual(refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered").notOffered, [
        { ai: SOL, why: [{ why: "check_unanswered", check: "no_human_reading" }] },
      ]);
      await requires(false);
      const act = "one act";
      const room = { tokens: 400_000, calls: 3 };
      const chosen = value(await w.choose(w.fay, w.asked("fay", { act, room })));
      assert.deepEqual(
        [chosen.model, chosen.recipient, chosen.adapter.settings],
        ["gpt-6.2-sol", OPENAI, { search: { known: false }, store: false }],
      );
      assert.ok(chosen.endUser !== null && !chosen.endUser.includes("fay"));
      const call = async () => value(await w.seam.credential(await w.admit(w.fay), chosen.hold, true));
      const { presents, opening } = await call();
      assert.equal(presents.by, "gateway");
      assert.equal(opening?.statement, openingStatement("group_of_members"));
      const metered = (input: number, output: number) => ({
        metered: { input, output, cache_read: null, cache_write: null, cache_write_long: null, search: null },
      });
      const told = { opening: { reply: "Understood.", objected: false } };
      value(w.seam.count(w.made(chosen.hold, { ...metered(LONG, 1000), ...told, answeredBy: "gpt-6.2-sol" })));
      assert.deepEqual(w.seam.costOf(act)[0]?.totals.money, [dollars("0.554")]);
      assert.equal((await call()).opening, null);
      // One token more, and every token of the request has the long price: 1.088004 and 0.015.
      value(w.seam.count(w.made(chosen.hold, metered(LONG + 1, 1000))));
      assert.deepEqual(w.seam.costOf(act)[0]?.totals.money, [dollars("1.657004")]);
      // An empty credit is no limit that ends by itself.
      value(w.trouble(chosen.hold, { what: "no_credit" }));
      await w.later(5 * HOUR);
      assert.equal(refusedWith(await w.choose(w.fay, w.asked("fay")), "no_credit").account, account);
    },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "by its organization's own account: with no key anywhere, its calls charged to it and held to its limits": async (
    state,
  ) => {
    const named = { name: "OPENAI", provider: OPENAI.provider, owner: TEAM };
    const w = await world(state, { list, reach: { federated: [named], keys: null } });
    const { account } = await w.done(w.fay, connectAccount, {
      owner: TEAM,
      plan: API,
      name: "Our organization",
      password: PASSWORD,
      given: { way: "federated", name: "OPENAI" },
      told: [OPENAI],
      limitsTold: [],
    });
    await w.done(w.fay, switchAccount, { account: account.account, on: true });
    await w.done(w.fay, setLimits, {
      account: account.account,
      limits: [
        { covers: "all", counts: "everyone", per: "month", amount: { in: "money", most: dollars("1") }, does: "stop" },
      ],
    });
    const { hold, room } = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(room.money, dollars("0.015"));
    const { presents, opening } = value(await w.seam.credential(await w.admit(w.fay), hold, true));
    assert.deepEqual([presents, opening?.for], [{ by: "federated", name: "OPENAI" }, "group_of_members"]);
    assert.deepEqual(value(w.seam.count(w.made(hold, { charged: "account" }))), { stopped: false, otherModel: false });
    const [held] = (await w.look(w.fay, ownersAi, { of: TEAM })).accounts;
    assert.deepEqual(held !== undefined && "way" in held && [held.way, held.place, held.reference], [
      "federated",
      null,
      null,
    ]);
    assert.deepEqual(w.sealed(), []);
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  // canon:g9d4dd — A member's own subscription serves only that member
  "by a ChatGPT sign-in: refused where the keyholder has no registration, else ended by an address pasted, for its member alone":
    async (state) => {
      const w = await world(state, { list });
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const begin = () =>
        w.act(ann, beginSignIn, {
          for: { owner: OWN, plan: CHATGPT, name: "My ChatGPT" },
          way: "keyholder",
          password: PASSWORD,
          told: [OPENAI],
          limitsTold: LIMITS,
        });
      w.holder.does.begins = { ok: false, code: "not-registered" };
      refusedWith(await begin(), "route_not_installed");
      w.holder.does.begins = null;
      w.holder.does.ends = "address-pasted";
      const shown = value(await begin()).written as { readonly ends: string; readonly give: object | null };
      assert.deepEqual([shown.ends, shown.give !== null], ["address_pasted", true]);
      const [connection] = [...w.holder.connections]
        .filter(([, one]) => one.provider === ROW?.id)
        .map(([name]) => name);
      const { account } = await w.done(ann, finishSignIn, w.receiptFor(connection ?? ""));
      await w.done(ann, switchAccount, { account: account.account, on: true });
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      const { presents, opening } = value(await w.seam.credential(await w.admit(ann), hold, true));
      assert.deepEqual(presents, { by: "keyholder", provider: ROW?.id, connection });
      assert.equal(opening?.for, "one_member");
      refusedWith(await w.choose(bob, w.asked("bob")), "no_account");
      // Its plan states no money, so what its owner sets is in tokens or calls, and an answer longer than its room counts whole.
      const limit = (amount: object) =>
        w.act(ann, setLimits, {
          account: account.account,
          limits: [{ covers: "all", counts: "everyone", per: "day", amount, does: "stop" }],
        } as never);
      refusedWith(await limit({ in: "money", most: dollars("1") }), "money_not_measurable");
      value(await limit({ in: "tokens", most: 2000 }));
      const usage = {
        input: 100,
        output: 2500,
        cache_read: null,
        cache_write: null,
        cache_write_long: null,
        search: null,
      };
      value(w.seam.count(w.made(hold, { metered: usage })));
      refusedWith(await w.choose(ann, w.asked("ann")), "limit_reached");
      assert.deepEqual((await w.look(ann, myAi, { project: null })).accounts[0]?.limits[0]?.used, {
        in: "tokens",
        most: 2600,
      });
    },
});
