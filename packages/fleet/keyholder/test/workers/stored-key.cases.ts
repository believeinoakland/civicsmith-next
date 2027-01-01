// How a pasted key comes to be stored: Cloudflare's store takes the secret, by the name the gateway looks for, and only
// then is the gateway told of it.

import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { GatewayProvider, StorePlace } from "../../contract.ts";
import { cloudflare, GATEWAY, gatewayOf, INTERNAL_ID, KEYS, STORES } from "./cloudflare.ts";
import { type Behaviour, type Seen, STORE_AT, worldOf } from "./world.ts";

const PLACE = `key-${"0a".repeat(16)}` as StorePlace;
const OPENAI = "openai" as GatewayProvider;
const KEY = "sk-made-up/0123456789";
const SLUG = "civicsmith-opencode";
const PROVIDER_ID = "497f6eca-6276-4993-bfeb-53cbbbba6f08";
const SECRETS = `${STORES}/${STORE_AT.store}/secrets`;
const no = (status: number) => () => Response.json({ success: false }, { status });

async function sending(state: DurableObjectState, { answer, account } = cloudflare()) {
  /** What a case has Cloudflare say to one request in place of its answer. */
  let instead: {
    readonly method: string;
    readonly of: string;
    readonly says: () => Response | Promise<Response>;
  } | null = null;
  const service: Behaviour = (seen: Seen) =>
    instead !== null && seen.method === instead.method && seen.url.startsWith(instead.of)
      ? instead.says()
      : answer(seen);
  const world = await worldOf(state, {}, { hasStore: true, service });
  return {
    ...world,
    account,
    answered(method: string, of: string, says: () => Response | Promise<Response>) {
      instead = { method, of, says };
    },
    asUsual() {
      instead = null;
    },
    async send(provider = OPENAI, key = KEY) {
      const begun = await world.main.beginKey({ place: PLACE, provider });
      assert.ok(begun.ok, JSON.stringify(begun));
      return world.give(begun.give, key);
    },
  };
}

const GIVEN = { place: PLACE, given: "true" };
const REFUSED = { place: PLACE, refused: "store-refused" };

export const Cases = casesObject({
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a key is a secret of the store first, for the gateway alone, and the gateway is told of it without the key": async (
    state,
  ) => {
    const { send, account, to, seen } = await sending(state);
    assert.deepEqual(await send(), GIVEN);
    const [secret] = account.secrets;
    assert.deepEqual(
      [secret?.name, secret?.value, secret?.scopes],
      [`${STORE_AT.gateway}_openai_${PLACE}`, KEY, ["ai_gateway"]],
    );
    const told = to(KEYS).filter(({ method }) => method === "POST");
    assert.deepEqual(
      told.map(({ body }) => JSON.parse(body)),
      [{ alias: PLACE, provider_slug: "openai", default_config: false }],
    );
    assert.equal(seen.filter(({ url, body }) => url.includes(KEY) || body.includes(KEY)).length, 1);
  },

  "a gateway that names its secrets by its internal id is given them so, and a custom provider's by the provider's id":
    async (state) => {
      const providers = [
        { id: "497f6eca-0000-4993-bfeb-53cbbbba6f08", slug: `${SLUG}-go`, name: "another" },
        { id: PROVIDER_ID, slug: SLUG, name: "OpenCode" },
      ];
      const { send, account, main } = await sending(
        state,
        cloudflare({ gateway: gatewayOf("internal_id"), providers }),
      );
      assert.deepEqual(await send(), GIVEN);
      assert.equal(account.secrets[0]?.name, `cf-aig-${INTERNAL_ID}-openai-${PLACE}`);
      assert.deepEqual(await main.dropKey(PLACE), { ok: true });
      assert.deepEqual([account.keys, account.secrets], [[], []]);

      assert.deepEqual(await send(`custom-${SLUG}` as GatewayProvider), GIVEN);
      assert.equal(account.keys[0]?.provider_slug, PROVIDER_ID);
      assert.equal(account.secrets[0]?.name, `cf-aig-${INTERNAL_ID}-${PROVIDER_ID}-${PLACE}`);
      assert.deepEqual(await main.keyHeld(PLACE), { ok: true, held: true });
      assert.deepEqual(await main.dropKey(PLACE), { ok: true });

      // The gateway was never told of this one.
      assert.deepEqual(await send("custom-civicsmith-gone" as GatewayProvider), REFUSED);
      assert.deepEqual(account.secrets, []);
    },

  "where secrets are named by the gateway's id a custom provider keeps its slug": async (state) => {
    const { send, account, seen } = await sending(state);
    assert.deepEqual(await send(`custom-${SLUG}` as GatewayProvider), GIVEN);
    assert.equal(account.secrets[0]?.name, `${STORE_AT.gateway}_custom-${SLUG}_${PLACE}`);
    assert.ok(seen.every(({ url }) => !url.includes("custom-providers")));
  },

  "a key the gateway refuses to be told of leaves no secret behind, and neither does one it looks for elsewhere":
    async (state) => {
      const { send, account, answered, asUsual } = await sending(state);
      answered("POST", KEYS, no(400));
      assert.deepEqual(await send(), REFUSED);
      assert.deepEqual([account.keys, account.secrets], [[], []]);
      answered("POST", KEYS, () => {
        account.keys.push({ id: "key-x", alias: PLACE, secret_name: "elsewhere" });
        return Response.json({ success: true, result: { id: "key-x", secret_name: "elsewhere" } });
      });
      assert.deepEqual(await send(), REFUSED);
      assert.deepEqual([account.keys, account.secrets], [[], []]);
      asUsual();
      assert.deepEqual(await send(), GIVEN);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a key whose telling was not answered is given again, and stands once": async (state) => {
    const { send, account, answered, asUsual } = await sending(state);
    answered("POST", KEYS, no(500));
    assert.deepEqual(await send(), { place: PLACE, refused: "store-unavailable" });
    assert.deepEqual([account.keys.length, account.secrets.length], [0, 1]);
    asUsual();
    assert.deepEqual(await send(OPENAI, "sk-another/0123456789"), GIVEN);
    assert.deepEqual(
      account.secrets.map(({ value }) => value),
      ["sk-another/0123456789"],
    );
  },

  "a store that is full, a gateway that has none and one that can't be read take no key": async (state) => {
    const full = Array.from({ length: 100 }, (_, n) => ({ id: `s${n}`, name: `team-${n}` }));
    const { send, account, answered, asUsual } = await sending(state, cloudflare({ secrets: full }));
    assert.deepEqual(await send(), REFUSED);
    assert.deepEqual([account.keys.length, account.secrets.length], [0, 100]);
    account.gateway = gatewayOf("id", null);
    assert.deepEqual(await send(), REFUSED);
    account.gateway = { ...gatewayOf("id"), secret_name_format: "by-hand" };
    assert.deepEqual(await send(), { place: PLACE, refused: "store-unavailable" });
    account.gateway = gatewayOf("id");
    answered("POST", SECRETS, no(403));
    assert.deepEqual(await send(), REFUSED);
    answered("GET", GATEWAY, no(503));
    assert.deepEqual(await send(), { place: PLACE, refused: "store-unavailable" });
    asUsual();
    assert.equal(account.keys.length, 0);
  },

  "emptying a place where the gateway has no store takes the key out of the gateway": async (state) => {
    const keys = [{ id: "key-0", alias: PLACE, provider_slug: "aws-bedrock" }];
    const { main, account } = await sending(state, cloudflare({ keys, gateway: gatewayOf("id", null) }));
    assert.deepEqual(await main.dropKey(PLACE), { ok: true });
    assert.deepEqual(account.keys, []);
  },
});
