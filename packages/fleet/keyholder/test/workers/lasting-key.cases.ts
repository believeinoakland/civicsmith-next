// The team's lasting key to its own Cloudflare account: how it is begun, tried, held, used, ended and forgotten.

import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { GatewayProvider, GiveForm, OwnAiName, StorePlace } from "../../contract.ts";
import { cloudflare, GATEWAY, gatewayOf, KEYS, PROVIDERS, STORES, type Token, VERIFY } from "./cloudflare.ts";
import { ADDRESS, type Behaviour, event, MINUTE, type Seen, STORE_AT, worldOf } from "./world.ts";

const KEY = "cfat_made-up-0123456789abcdef";
const NEXT = "cfat_made-up-the-one-after-it";
const SMALL = "cfat_made-up-for-one-gateway";
const AI_KEY = "sk-made-up/0123456789";
const PLACE = `key-${"0a".repeat(16)}` as StorePlace;
const OPENAI = "openai" as GatewayProvider;
const OWN = `civicsmith-own-${"0a".repeat(16)}` as OwnAiName;
const OWN_AT = { name: OWN, address: "https://ai.example.org/v1/chat/completions" };
const NAME = `Civicsmith AI keys, ${STORE_AT.gateway}`;
const DONE = { lasting: "true", given: "true" };

const refusal = (code: string) => ({ ok: false, code });
const back = (code: string) => ({ lasting: "true", refused: code });
const no = (status: number) => () => Response.json({ success: false }, { status });

/** A team whose installation has a gateway, and which has given no key yet. */
async function team(
  state: DurableObjectState,
  { answer, account } = cloudflare({ tokens: { [KEY]: {}, [NEXT]: {}, [SMALL]: { gateways: "one" } } }),
) {
  /** What a case has Cloudflare say to requests of one kind in place of its answer. */
  const instead: { method: string; of: string; says: () => Response | Promise<Response> }[] = [];
  const service: Behaviour = (seen: Seen) =>
    instead.find(({ method, of }) => method === seen.method && seen.url.split("?")[0] === of)?.says() ?? answer(seen);
  const world = await worldOf(state, {}, { hasGateway: true, service });
  const begin = async () => {
    const begun = await world.main.beginLastingKey();
    assert.ok(begun.ok, JSON.stringify(begun));
    return begun;
  };
  return {
    ...world,
    account,
    instead,
    begin,
    /** Begins and sends a key, whole. */
    send: async (key = KEY) => world.give((await begin()).give, key),
    async standing() {
      const its = await world.main.lastingKey();
      assert.ok(its.ok, JSON.stringify(its));
      const { ok: _, ...rest } = its;
      return rest;
    },
    /** Sends an AI key for a place. */
    async paste(place = PLACE) {
      const begun = await world.main.beginKey({ place, provider: OPENAI });
      assert.ok(begun.ok, JSON.stringify(begun));
      return world.give(begun.give, AI_KEY);
    },
  };
}

export const Cases = casesObject({
  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "the key is asked for on Cloudflare's page for the account's own keys, with no right said to be chosen": async (
    state,
  ) => {
    const { begin, standing, now, seen } = await team(state);
    assert.deepEqual(await standing(), { state: "none" });
    const { pages, gateway, name, give, lapsesAt } = await begin();
    assert.deepEqual([gateway, name], [STORE_AT.gateway, NAME]);
    assert.equal(lapsesAt, new Date(now() + 15 * MINUTE).toISOString());
    assert.equal(give.action, `${ADDRESS}/give-lasting`);
    // https://developers.cloudflare.com/fundamentals/api/how-to/account-owned-token-template/ : an account token's page,
    // where `:account` stands as it is. The two rights' ids aren't known, and none is made up.
    for (const page of [pages.every, pages.one])
      assert.equal(
        page,
        `https://dash.cloudflare.com/?to=/:account/api-tokens&permissionGroupKeys=%5B%5D&name=${encodeURIComponent(NAME)}`,
      );
    assert.equal(seen.length, 0);
    assert.deepEqual(await standing(), { state: "none" });
  },

  "a key is held once Cloudflare has said that it works, serves until it is replaced, and is forgotten when asked":
    async (state) => {
      const { send, standing, main, paste, pass, now, account } = await team(state);
      const absent = refusal("lasting-key-absent");
      assert.deepEqual(await main.beginKey({ place: PLACE, provider: OPENAI }), absent);
      assert.deepEqual(await main.keyHeld(PLACE), absent);
      assert.deepEqual(await main.dropKey(PLACE), absent);
      assert.deepEqual(await main.tellGateway(OWN_AT), absent);
      assert.deepEqual(await main.forgetAtGateway(OWN), absent);

      const held = () => ({
        state: "held",
        name: NAME,
        since: new Date(now()).toISOString(),
        endsAt: null,
        gateways: "every",
      });
      assert.deepEqual(await send(), DONE);
      const first = held();
      assert.deepEqual(await standing(), first);
      assert.deepEqual(await paste(), { place: PLACE, given: "true" });
      assert.ok((await main.tellGateway(OWN_AT)).ok);
      pass(MINUTE);
      assert.deepEqual(await standing(), first);
      assert.deepEqual(await send(NEXT), DONE);
      assert.deepEqual(await standing(), held());
      account.tokens.delete(KEY);
      assert.deepEqual(await main.keyHeld(PLACE), { ok: true, held: true });

      assert.deepEqual(await main.dropLastingKey(), { ok: true });
      assert.deepEqual(await standing(), { state: "none" });
      assert.deepEqual(await main.keyHeld(PLACE), absent);
      // What was stored stays with the gateway.
      assert.equal(account.keys.length, 1);
      assert.deepEqual(await main.dropLastingKey(), { ok: true });
    },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "the key given is kept only sealed, goes to Cloudflare's own service alone, and stands in no answer": async (
    state,
  ) => {
    const { begin, give, main, paste, lastingKept, seen, instead } = await team(state);
    const begun = await begin();
    const answers: unknown[] = [begun, await give(begun.give, KEY)];
    // Cloudflare's own words may quote what it was sent.
    instead.push({ method: "GET", of: KEYS, says: () => new Response(KEY, { status: 403 }) });
    answers.push(await main.keyHeld(PLACE), await main.dropKey(PLACE));
    instead.pop();
    answers.push(await paste(), await main.lastingKey(), await main.version(), await main.tellGateway(OWN_AT));
    const said = JSON.stringify(answers);
    const kept = JSON.stringify([...lastingKept]);
    for (const part of [KEY, KEY.slice(5), KEY.slice(0, 16), KEY.slice(-12)]) {
      assert.ok(!said.includes(part), "a part of the key was answered");
      assert.ok(!kept.includes(part), "a part of the key is kept in the open");
    }
    for (const { url, headers, body } of seen) {
      assert.equal(new URL(url).origin, "https://api.cloudflare.com");
      assert.equal(headers.get("authorization"), `Bearer ${KEY}`);
      assert.ok(!url.includes(KEY) && !body.includes(KEY));
    }
  },

  "a key that can't serve has its code, changes nothing at Cloudflare, and the one before serves on": async (state) => {
    const refusals: readonly (readonly [string, Token | null, string])[] = [
      ["cfat_made-up-of-another-account", null, "key-not-accepted"],
      ["cfat_made-up-that-is-turned-off", { status: "disabled" }, "key-not-accepted"],
      ["cfat_made-up-that-ended-by-now-", { expires_on: "2045-12-31T00:00:00Z" }, "key-not-accepted"],
      ["cfat_made-up-with-no-store-right", { store: null }, "no-right-to-store"],
      ["cfat_made-up-that-reads-the-store", { store: "read" }, "no-right-to-store"],
      ["cfat_made-up-with-no-gateway-----", { gateways: null }, "no-right-to-gateway"],
      ["cfat_made-up-that-reads-gateways-", { gateways: "every, to read" }, "no-right-to-gateway"],
      ["cfat_made-up-that-reads-a-gateway", { gateways: "one, to read" }, "no-right-to-gateway"],
    ];
    const { account, send, standing, seen, main, paste } = await team(state);
    for (const [key, token] of refusals) if (token !== null) account.tokens.set(key, token);
    assert.deepEqual(await send(), DONE);
    assert.deepEqual(await paste(), { place: PLACE, given: "true" });
    const before = await standing();
    const entries = JSON.stringify([account.keys, account.secrets, account.stores, account.gateway]);
    for (const [key, , code] of refusals) {
      const from = seen.length;
      assert.deepEqual(await send(key), back(code), key);
      assert.ok(seen.slice(from).every(({ method }) => method === "GET" || method === "DELETE"));
      assert.deepEqual(await standing(), before);
    }
    assert.equal(JSON.stringify([account.keys, account.secrets, account.stores, account.gateway]), entries);
    assert.deepEqual(await main.keyHeld(PLACE), { ok: true, held: true });
  },

  "no answer from Cloudflare keeps nothing, at whichever step, and the same form serves again": async (state) => {
    const { begin, give, instead, standing, account } = await team(state);
    account.gateway = gatewayOf("id", null);
    account.stores.splice(0);
    const { give: form } = await begin();
    const steps: readonly (readonly [string, string])[] = [
      ["GET", VERIFY],
      ["GET", GATEWAY],
      ["GET", PROVIDERS],
      ["GET", STORES],
      ["POST", STORES],
      ["PUT", GATEWAY],
    ];
    for (const [method, of] of steps) {
      for (const says of [no(503), () => Promise.reject(new Error(KEY)), () => new Response("no JSON")]) {
        instead.splice(0, 1, { method, of, says });
        assert.deepEqual(await give(form, KEY), back("store-unavailable"), `${method} ${of}`);
        assert.deepEqual(await standing(), { state: "none" });
      }
    }
    instead.splice(0, 1, { method: "PUT", of: GATEWAY, says: no(400) });
    assert.deepEqual(await give(form, KEY), back("store-refused"));
    instead.pop();
    assert.deepEqual(await give(form, "short"), back("token-malformed"));
    assert.deepEqual(await give(form, KEY), DONE);
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "with the smaller key a pasted key is stored, and the gateway isn't told of a team's own AI": async (state) => {
    const { send, standing, paste, main } = await team(state);
    assert.deepEqual(await send(SMALL), DONE);
    const its = await standing();
    assert.equal(its.state === "held" && its.gateways, "one");
    assert.deepEqual(await paste(), { place: PLACE, given: "true" });
    assert.deepEqual(await main.dropKey(PLACE), { ok: true });
    assert.deepEqual(await main.tellGateway(OWN_AT), refusal("gateway-not-granted"));
    assert.deepEqual(await main.forgetAtGateway(OWN), refusal("gateway-not-granted"));
    assert.equal((await standing()).state, "held");
  },

  "an account with no store gets one, and a gateway with none is given it with every other setting as it stood": async (
    state,
  ) => {
    const { send, account, paste, seen, instead } = await team(state);
    account.stores.splice(0);
    const rules = [{ id: "monthly", limit: 50, limitType: "cost", window: 2_592_000 }];
    const settings = {
      ...{ byok_only: true, logpush: false, log_management: 100_000, zdr: true, retry_delay: null },
      ...{ collect_logs: false, cache_ttl: 0, spend_limits: { enabled: true, rules } },
      // One that no page of Cloudflare's had as this was written.
      a_newer_setting: { on: true },
    };
    account.gateway = { ...gatewayOf("internal_id", null), ...settings };
    const before = account.gateway;
    // Somebody changes a setting while the key is tried: that stays too.
    instead.push({
      method: "GET",
      of: STORES,
      says: () => {
        instead.splice(0);
        account.gateway = { ...account.gateway, cache_ttl: 60 };
        return Response.json({ success: true, result: [] });
      },
    });
    assert.deepEqual(await send(), DONE);
    assert.deepEqual(
      account.stores.map(({ id }) => id),
      ["store-made"],
    );
    assert.deepEqual(account.gateway, {
      ...before,
      cache_ttl: 60,
      store_id: "store-made",
      modified_at: account.gateway.modified_at,
    });
    assert.deepEqual(await paste(), { place: PLACE, given: "true" });
    // A gateway that has its store is left as it is.
    assert.deepEqual(await send(NEXT), DONE);
    assert.equal(seen.filter(({ method }) => method === "PUT").length, 1);
  },

  "a form serves once, the newest alone, for fifteen minutes, and only the keyholder's own": async (state) => {
    const { begin, give, standing, pass, seen, run } = await team(state);
    const first = await begin();
    const second = await begin();
    assert.deepEqual(await give(first.give, KEY), back("ticket-unknown"));
    assert.deepEqual(await give(second.give, KEY), DONE);
    const held = await standing();
    assert.deepEqual(await give(second.give, NEXT), back("ticket-unknown"));
    const late = await begin();
    pass(15 * MINUTE);
    assert.deepEqual(await give(late.give, NEXT), back("ticket-lapsed"));
    const elsewhere = await run("t".repeat(32)).main.beginLastingKey();
    assert.ok(elsewhere.ok);
    const from = seen.length;
    for (const ticket of ["", "a.b", `${late.give.ticket}.x`, elsewhere.give.ticket]) {
      const form: GiveForm = { ...late.give, ticket };
      assert.deepEqual(await give(form, NEXT), back("ticket-unknown"));
    }
    assert.equal(seen.length, from);
    assert.deepEqual(await standing(), held);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a form sent twice at once keeps one key, and one taken away while it is tried is not kept": async (state) => {
    const { begin, give, main, standing, instead, account } = await team(state);
    /** Sends a key, and has something else happen while Cloudflare is asked about it. */
    const sentWhile = async (form: GiveForm, key: string, meanwhile: () => Promise<void>) => {
      const asked = event();
      const goesOn = event();
      const says = async () => {
        asked.happen();
        await goesOn.happened;
        return Response.json({ success: true, result: account.gateway });
      };
      instead.push({ method: "GET", of: GATEWAY, says });
      const sent = give(form, key);
      await asked.happened;
      instead.splice(0);
      await meanwhile();
      goesOn.happen();
      return sent;
    };
    const { give: form } = await begin();
    account.tokens.set(KEY, { gateways: "one" });
    const late = await sentWhile(form, KEY, async () => assert.deepEqual(await give(form, NEXT), DONE));
    assert.deepEqual(late, back("ticket-unknown"));
    // The one that was kept first is held, and not the other.
    const its = await standing();
    assert.equal(its.state === "held" && its.gateways, "every");

    const again = await begin();
    const gone = await sentWhile(again.give, NEXT, async () =>
      assert.deepEqual(await main.dropLastingKey(), { ok: true }),
    );
    assert.deepEqual(gone, back("ticket-unknown"));
    assert.deepEqual(await standing(), { state: "none" });
  },

  "a refusal ends the key only where Cloudflare's own word on it bears that out, whichever status refuses it": async (
    state,
  ) => {
    const { send, standing, main, instead, account } = await team(state);
    // Which of the two refuses a key that was deleted there, Cloudflare's pages don't say.
    for (const status of [401, 403]) {
      account.tokens.set(KEY, {});
      assert.deepEqual(await send(), DONE);
      instead.push({ method: "GET", of: KEYS, says: no(status) });
      assert.deepEqual(await main.keyHeld(PLACE), refusal("store-refused"));
      instead.push({ method: "GET", of: VERIFY, says: no(503) });
      assert.deepEqual(await main.keyHeld(PLACE), refusal("store-refused"));
      assert.equal((await standing()).state, "held");
      instead.pop();

      account.tokens.delete(KEY);
      if (status === 403) instead.push({ method: "GET", of: VERIFY, says: no(403) });
      assert.deepEqual(await main.keyHeld(PLACE), refusal("lasting-key-absent"));
      instead.splice(0);
      assert.deepEqual(await standing(), { state: "ended", name: NAME, why: "refused" });
      assert.deepEqual(await main.keyHeld(PLACE), refusal("lasting-key-absent"));
      assert.deepEqual(await main.tellGateway(OWN_AT), refusal("lasting-key-absent"));
    }
    assert.deepEqual(await send(NEXT), DONE);
    assert.equal((await standing()).state, "held");
  },

  "a key that ended as its form for an AI key was open is told as that, and the form serves once there is another":
    async (state) => {
      const { send, main, give, account } = await team(state);
      assert.deepEqual(await send(), DONE);
      const begun = await main.beginKey({ place: PLACE, provider: OPENAI });
      assert.ok(begun.ok);
      account.tokens.delete(KEY);
      assert.deepEqual(await give(begun.give, AI_KEY), { place: PLACE, refused: "lasting-key-absent" });
      assert.equal(account.secrets.length, 0);
      assert.deepEqual(await send(NEXT), DONE);
      assert.deepEqual(await give(begun.give, AI_KEY), { place: PLACE, given: "true" });
    },

  "a key made with an end says when, and is of no use from then on": async (state) => {
    const { send, standing, pass, now, main, account, seen } = await team(state);
    const endsAt = new Date(now() + 60 * MINUTE).toISOString();
    account.tokens.set(KEY, { expires_on: endsAt });
    assert.deepEqual(await send(), DONE);
    const held = await standing();
    assert.equal(held.state === "held" && held.endsAt, endsAt);
    pass(60 * MINUTE);
    const from = seen.length;
    assert.deepEqual(await standing(), { state: "ended", name: NAME, why: "lapsed" });
    assert.deepEqual(await main.keyHeld(PLACE), refusal("lasting-key-absent"));
    assert.equal(seen.length, from);
  },

  "a key sealed under another sealing key doesn't open, is told as ended, and another can be given": async (state) => {
    const { send, run } = await team(state);
    assert.deepEqual(await send(), DONE);
    const later = run("t".repeat(32));
    assert.deepEqual(await later.main.lastingKey(), { ok: true, state: "ended", name: NAME, why: "unreadable" });
    assert.deepEqual(await later.main.keyHeld(PLACE), refusal("lasting-key-absent"));
    assert.ok((await later.main.beginLastingKey()).ok);
  },

  "an installation with no gateway asks for no key": async (state) => {
    const { main } = await worldOf(state);
    assert.deepEqual(await main.lastingKey(), { ok: true, state: "no-gateway" });
    assert.deepEqual(await main.beginLastingKey(), refusal("store-not-installed"));
    assert.deepEqual(await main.dropLastingKey(), { ok: true });
  },
});
