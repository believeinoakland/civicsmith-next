import assert from "node:assert/strict";
import { test } from "node:test";
import { startRelay } from "../src/relay.ts";
import { type Store, storeOf } from "../src/stores.ts";
import { NOW, storeIn, tokenOf } from "./support.ts";

const HASH = "0123456789abcdef";
const CI = {
  GITHUB_ACTIONS: "true",
  ACTIONS_ID_TOKEN_REQUEST_URL: "https://github.example/token?x=1",
  ACTIONS_ID_TOKEN_REQUEST_TOKEN: "ask",
};

test("a run that outlasts its token asks GitHub for a new one, and no sooner", async () => {
  let now = NOW;
  const shown: string[] = [];
  let made = 0;
  const send = (async (url: string, init: RequestInit) => {
    if (url.startsWith("https://github.example/")) {
      assert.equal(url, "https://github.example/token?x=1&audience=civicsmith-build-cache");
      made += 1;
      return Response.json({ value: await tokenOf({ exp: now / 1000 + 300, jti: String(made) }) });
    }
    shown.push(new Headers(init.headers).get("authorization") ?? "");
    return new Response("a pass");
  }) as typeof fetch;
  const store = storeOf(CI, send, () => now) as Store;
  await Promise.all([store.read(HASH), store.read(HASH)]);
  now += 200_000;
  await store.read(HASH);
  assert.equal(made, 1);
  now += 60_000;
  await store.keep(HASH, new Uint8Array([1]));
  assert.equal(made, 2);
  assert.equal(new Set(shown).size, 2);
});

test("a run of a fork's pull request, which GitHub gives no token, has no shared cache; nor has a machine with no account", () => {
  assert.equal(storeOf({ GITHUB_ACTIONS: "true", CLOUDFLARE_ACCOUNT_ID: "a" }), null);
  assert.equal(storeOf({}), null);
});

test("a worker's machine reaches the cache's own bucket by Cloudflare's API and shows no key", async () => {
  const send = (async (url: string, init: RequestInit) => {
    assert.equal(
      url,
      `https://api.cloudflare.com/client/v4/accounts/a1/r2/buckets/civicsmith-build-cache/objects/v1/${HASH}`,
    );
    assert.deepEqual([...new Headers(init.headers)], []);
    return new Response(null, { status: 404 });
  }) as typeof fetch;
  assert.equal(await (storeOf({ CLOUDFLARE_ACCOUNT_ID: "a1" }, send) as Store).read(HASH), null);
});

test("a cache that is down costs a run nothing: it finds nothing, keeps nothing, and is soon left alone", async () => {
  let asked = 0;
  const down = async (): Promise<never> => {
    asked += 1;
    throw new Error("it answered 500");
  };
  const relay = await startRelay({ name: "down", read: down, keep: down }, () => true);
  const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
  const at = `${relay.env.TURBO_API}/v8/artifacts/${HASH}`;
  assert.equal((await fetch(at, { method: "PUT", headers, body: "x" })).status, 202);
  for (let n = 0; n < 9; n++) assert.equal((await fetch(at, { headers })).status, 404);
  assert.equal(asked, 5);
  assert.equal(relay.counts.kept, 0);
  assert.equal(relay.counts.failures, 5);
  assert.equal(relay.trouble(), "it answered 500");
  await relay.stop();
});

test("the relay serves only the run it was started for, and shares no pass that isn't sound", async () => {
  const held = new Map([[HASH, new Uint8Array([7])]]);
  const relay = await startRelay(storeIn(held), (hash) => hash !== "fedcba9876543210");
  const at = `${relay.env.TURBO_API}/v8/artifacts/`;
  assert.equal((await fetch(at + HASH)).status, 401);
  const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
  assert.deepEqual(new Uint8Array(await (await fetch(at + HASH, { headers })).arrayBuffer()), new Uint8Array([7]));
  assert.equal((await fetch(`${at}fedcba9876543210`, { method: "PUT", headers, body: "x" })).status, 202);
  assert.equal(held.size, 1);
  assert.equal(relay.counts.withheld, 1);
  await relay.stop();
});
