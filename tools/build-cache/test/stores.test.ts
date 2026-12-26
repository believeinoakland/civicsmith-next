import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { MOST_BYTES } from "../src/artifacts.ts";
import { startRelay } from "../src/relay.ts";
import { machineStore, type Store, storeOf } from "../src/stores.ts";
import { NOW, storeIn, tokenOf } from "./support.ts";

const HASH = "0123456789abcdef";
const FREE = { barred: () => false, changed: () => false };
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
  const relay = await startRelay(storeIn(new Map()), { name: "down", read: down, keep: down }, FREE);
  const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
  const at = `${relay.env.TURBO_API}/v8/artifacts/${HASH}`;
  assert.equal((await fetch(at, { method: "PUT", headers, body: "x" })).status, 202);
  assert.equal((await fetch(at, { headers })).status, 200, "this machine has it all the same");
  const other = `${relay.env.TURBO_API}/v8/artifacts/0000000000000001`;
  for (let n = 0; n < 9; n++) assert.equal((await fetch(other, { headers })).status, 404);
  assert.equal(asked, 5);
  assert.equal(relay.counts.kept, 0);
  assert.equal(relay.counts.failures, 5);
  assert.equal(relay.trouble(), "it answered 500");
  await relay.stop();
});

test("a cache that fails now and then, or answers slowly, is left alone too, and the run says why", async () => {
  const ask = async (shared: Store, now: () => number, times: number) => {
    const relay = await startRelay(storeIn(new Map()), shared, FREE, now);
    const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
    for (let n = 0; n < times; n++) await fetch(`${relay.env.TURBO_API}/v8/artifacts/${HASH}`, { headers });
    await relay.stop();
    return relay;
  };
  let asked = 0;
  const halting = async () => {
    asked += 1;
    if (asked % 5 !== 0) throw new Error("it answered 500");
    return null;
  };
  const failing = await ask({ name: "halting", read: halting, keep: async () => {} }, () => 0, 60);
  assert.equal(failing.counts.failures, 20);
  assert.equal(asked, 24);

  let now = 0;
  asked = 0;
  const slow = async () => {
    asked += 1;
    now += 19_000;
    return null;
  };
  const waiting = await ask({ name: "slow", read: slow, keep: async () => {} }, () => now, 30);
  assert.equal(asked, 4);
  assert.match(waiting.trouble() ?? "", /too slowly/);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("waits for the shared cache that overlap count once, and what it was not given is offered to it once more at the end, within a bounded time", async (t) => {
  let now = 0;
  let slow = true;
  let waiting: (() => void)[] = [];
  let asked = 0;
  let gather = () => {};
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  const answered = () =>
    new Promise<void>((done) => {
      waiting.push(done);
      gather();
    });
  const shared: Store = {
    name: "slow",
    read: async () => {
      asked += 1;
      await answered();
      return null;
    },
    keep: async (hash, body, within) => {
      if (slow) await answered();
      else if (hash.endsWith("f"))
        await new Promise((_, fail) => within?.addEventListener("abort", () => fail(new Error("ended"))));
      held.set(hash, body);
    },
  };
  const relay = await startRelay(storeIn(new Map()), shared, FREE, () => now);
  const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
  const at = `${relay.env.TURBO_API}/v8/artifacts/00000000000000`;
  /** Eight lookups at once, all answered after 12 seconds. */
  const lookups = async () => {
    const all = new Promise<void>((done) => (gather = () => waiting.length === 8 && done()));
    const answers = Array.from({ length: 8 }, (_, n) => fetch(`${at}a${n}`, { headers }));
    await all;
    now += 12_000;
    for (const done of waiting) done();
    waiting = [];
    await Promise.all(answers);
  };
  for (let n = 1; n <= 6; n++) {
    assert.equal(relay.trouble(), null, "ten seconds overdue each time, however many waited");
    await lookups();
    assert.equal(asked, 8 * n);
  }
  assert.match(relay.trouble() ?? "", /too slowly/);
  for (const name of ["b0", "b1", "bf"]) await fetch(at + name, { method: "PUT", headers, body: "x" });
  assert.equal(held.size, 0, "it is left alone");

  slow = false;
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const stopped = relay.stop();
  while (held.size < 2) await new Promise((done) => setImmediate(done));
  t.mock.timers.tick(30_000);
  await stopped;
  assert.deepEqual([...held.keys()], ["00000000000000b0", "00000000000000b1"]);
  assert.equal(relay.counts.kept, 2);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a run waits for no pass on its way to the shared cache, and one that failed at the end is offered again before the run says what was lost", async () => {
  let now = 0;
  const under = new Map<string, { done: () => void; fail: (error: Error) => void }>();
  const offered: string[] = [];
  const shared: Store = {
    name: "slow to keep",
    read: async () => {
      now += 1_000;
      return null;
    },
    keep: (hash) =>
      new Promise((done, fail) => {
        offered.push(hash);
        under.set(hash, { done, fail });
      }),
  };
  const relay = await startRelay(storeIn(new Map()), shared, FREE, () => now);
  const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
  const at = `${relay.env.TURBO_API}/v8/artifacts/`;
  const broke = () => new TypeError("fetch failed", { cause: { code: "ECONNRESET" } });
  const [a, b, c] = ["00000000000000aa", "00000000000000bb", "00000000000000cc"];
  for (const hash of [a, b, c])
    assert.equal((await fetch(at + hash, { method: "PUT", headers, body: "x" })).status, 202, "answered meanwhile");
  now += 600_000;
  under.get(a)?.done();
  await fetch(at + HASH, { headers });
  assert.deepEqual([relay.counts.kept, relay.trouble(), now], [1, null, 601_000], "a slow write uses up no patience");

  const fail = async (hashes: readonly string[]) => {
    const next = offered.length + hashes.length;
    for (const hash of hashes) under.get(hash)?.fail(broke());
    while (offered.length < next) await new Promise((done) => setImmediate(done));
  };
  const stopped = relay.stop();
  await fail([b, c]);
  await fail([b, c]);
  under.get(b)?.done();
  under.get(c)?.fail(broke());
  await stopped;
  assert.deepEqual(offered, [a, b, c, b, c, b, c]);
  assert.equal(relay.counts.kept, 2);
  assert.equal(relay.trouble(), "fetch failed, ECONNRESET; new passes it still lacks: 1");
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the relay serves only the run it was started for, finds and keeps nothing for a test that must run each time, and keeps nothing once the code changed", async () => {
  const BARRED = "fedcba9876543210";
  const pass = new Uint8Array([7]);
  const machine = new Map<string, Uint8Array<ArrayBuffer>>([[BARRED, pass]]);
  const shared = new Map<string, Uint8Array<ArrayBuffer>>([
    [HASH, pass],
    [BARRED, pass],
  ]);
  let changed = false;
  const rules = { barred: (hash: string) => hash === BARRED, changed: () => changed };
  const relay = await startRelay(storeIn(machine), storeIn(shared), rules);
  const at = `${relay.env.TURBO_API}/v8/artifacts/`;
  assert.equal((await fetch(at + HASH)).status, 401);
  const headers = { authorization: `Bearer ${relay.env.TURBO_TOKEN}` };
  const put = async (hash: string) =>
    assert.equal((await fetch(at + hash, { method: "PUT", headers, body: "x" })).status, 202);

  assert.deepEqual(new Uint8Array(await (await fetch(at + HASH, { headers })).arrayBuffer()), pass);
  assert.deepEqual([...relay.fromMachine], []);
  shared.delete(HASH);
  assert.equal((await fetch(at + HASH, { headers })).status, 200, "what everyone's cache held is this machine's now");
  assert.deepEqual([...relay.fromMachine], [HASH]);

  assert.equal((await fetch(at + BARRED, { headers })).status, 404);
  await put(BARRED);
  assert.deepEqual([machine.get(BARRED), shared.get(BARRED)], [pass, pass]);
  await put("0000000000000001");
  changed = true;
  await put("0000000000000002");
  for (const held of [machine, shared])
    assert.deepEqual([held.has("0000000000000001"), held.has("0000000000000002")], [true, false]);
  assert.deepEqual([relay.counts.kept, relay.counts.withheld], [1, 2]);
  await relay.stop();
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the first pass kept under a hash stands, on this machine and by Cloudflare's API, which would overwrite it", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "build-cache-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const bucket = new Map<string, Uint8Array<ArrayBuffer>>();
  const send = (async (url: string, init: RequestInit) => {
    if (init.method === "PUT") bucket.set(url, init.body as Uint8Array<ArrayBuffer>);
    const found = bucket.get(url);
    return found === undefined ? new Response(null, { status: 404 }) : new Response(found);
  }) as typeof fetch;
  for (const store of [machineStore(folder), storeOf({ CLOUDFLARE_ACCOUNT_ID: "a1" }, send) as Store]) {
    assert.equal(await store.read(HASH), null);
    await store.keep(HASH, new Uint8Array([1]));
    await store.keep(HASH, new Uint8Array([2]));
    assert.deepEqual(await store.read(HASH), new Uint8Array([1]), store.name);
  }
  const large = storeOf({ CLOUDFLARE_ACCOUNT_ID: "a1" }, send) as Store;
  await assert.rejects(large.keep("0000000000000001", new Uint8Array(MOST_BYTES + 1)), /more than it takes/);
});
