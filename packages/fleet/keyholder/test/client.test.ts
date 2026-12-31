import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type ConnectionName,
  type GatewayProvider,
  keyholder,
  keyholderLimits,
  type OwnAiName,
  type ProviderId,
  providers,
  type Receipt,
  type RouteName,
  type StorePlace,
  type TestName,
  testCalls,
} from "../contract.ts";

const connection = "c" as ConnectionName;
const provider = "p" as ProviderId;
const place = `key-${"0".repeat(32)}` as StorePlace;
const ownAi = `civicsmith-own-${"0".repeat(32)}` as OwnAiName;
const named = "AITEST-1" as TestName;
const asked = () => new Request("https://ai.example/v1", { method: "POST", body: "{}" });

const OWN = { headers: { "x-keyholder-answer": "keyholder" } };
const answering = (response: () => Response) => keyholder({ fetch: async () => response() });

test("a copy with no keyholder is told so by every method", async () => {
  const absent = { ok: false, code: "keyholder-absent" };
  const main = keyholder(undefined);
  assert.deepEqual(await main.version(), absent);
  assert.deepEqual(await main.begin({ connection, provider, way: "entered" }), absent);
  assert.deepEqual(await main.confirm({ connection, receipt: "r" as Receipt }), absent);
  assert.deepEqual(await main.state(connection), absent);
  assert.deepEqual(await main.call({ connection, route: "models" as RouteName, body: null }), absent);
  assert.deepEqual(await main.disconnect(connection), absent);
  assert.deepEqual(await main.beginKey({ place, provider: "openai" as GatewayProvider }), absent);
  assert.deepEqual(await main.keyHeld(place), absent);
  assert.deepEqual(await main.dropKey(place), absent);
  assert.deepEqual(await main.tellGateway({ name: ownAi, address: "https://ai.example/v1" }), absent);
  assert.deepEqual(await main.forgetAtGateway(ownAi), absent);
  assert.deepEqual(await main.lastingKey(), absent);
  assert.deepEqual(await main.beginLastingKey(), absent);
  assert.deepEqual(await main.dropLastingKey(), absent);
  assert.deepEqual(await main.beginTest({ test: named, address: "", credential: "bearer" }), absent);
  assert.deepEqual(await main.endTest(named), absent);
  const tester = testCalls(null);
  assert.deepEqual(await tester.call(named, asked()), absent);
  assert.deepEqual(await tester.goesOn(named), absent);
  assert.deepEqual(await tester.end(named), absent);
});

test("a keyholder that does not answer, and a platform that answers in its place, are told apart from its own answers", async () => {
  const lost = keyholder({ fetch: () => Promise.reject(new Error("lost")) });
  assert.deepEqual(await lost.state(connection), { ok: false, code: "keyholder-unreachable", status: null });
  const platform = answering(() => new Response("error 1102", { status: 503 }));
  const call = await platform.call({ connection, route: "models" as RouteName, body: null });
  assert.deepEqual(call, { ok: false, code: "keyholder-unreachable", status: 503 });
  const down = testCalls({ fetch: async () => new Response("error 1102", { status: 503 }) });
  assert.deepEqual(await down.call(named, asked()), { ok: false, code: "keyholder-unreachable", status: 503 });
  const gone = testCalls({ fetch: () => Promise.reject(new Error("lost")) });
  assert.deepEqual(await gone.call(named, asked()), { ok: false, code: "keyholder-unreachable", status: null });
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("an answer of another build that this one does not know is given as unreadable, and nothing of it", async () => {
  const unreadable = { ok: false, code: "answer-unreadable" };
  const held = { provider: "p", way: "carved", connectedAt: "", renewedAt: null, endsAt: null };
  for (const answer of [
    { ok: false, code: "new-code" },
    { ok: true, state: "resting" },
    { ok: true, state: "held", held },
  ]) {
    assert.deepEqual(await answering(() => Response.json(answer, OWN)).state(connection), unreadable);
  }
  const page = { ok: true, lapsesAt: "", way: "sign-in", page: "https://p.example", ends: "by-post", give: null };
  const begin = answering(() => Response.json(page, OWN)).begin({ connection, provider, way: "sign-in" });
  assert.deepEqual(await begin, unreadable);
  assert.deepEqual(await answering(() => new Response("{", OWN)).disconnect(connection), unreadable);
  const call = answering(() => Response.json({ ok: true }, OWN)).call({
    connection,
    route: "r" as RouteName,
    body: null,
  });
  assert.deepEqual(await call, unreadable);
  const other = (answer: object) => testCalls({ fetch: async () => Response.json(answer, OWN) });
  assert.deepEqual(await other({ ok: false, code: "new-code" }).call(named, asked()), unreadable);
  assert.deepEqual(await other({ ok: true }).call(named, asked()), unreadable);
  assert.deepEqual(await other({ ok: true, key: "lent" }).goesOn(named), unreadable);
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("the two limits a person is told before connecting are given as codes", () => {
  assert.deepEqual(keyholderLimits, ["written-by-civicsmith", "replaceable-by-hosting-account"]);
});

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("every address a token or a code is sent to is fixed and encrypted", () => {
  const addresses = providers.flatMap(({ routes, signIn }) => [
    ...routes.map(({ url }) => url),
    ...(signIn === null ? [] : [signIn.authorize.url, signIn.exchange.url]),
    ...(signIn?.identity ? [signIn.identity.keys] : []),
    ...(signIn?.revoke ? ["at" in signIn.revoke ? signIn.revoke.at : signIn.revoke.listedAt] : []),
  ]);
  for (const address of addresses) assert.equal(new URL(address).protocol, "https:", address);
  assert.ok(Object.isFrozen(providers[0]?.routes[0]));
});
