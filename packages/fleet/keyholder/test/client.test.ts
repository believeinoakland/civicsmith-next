import assert from "node:assert/strict";
import { test } from "node:test";
import { keyholder, keyholderLimits, providers } from "../contract.ts";

const OWN = { headers: { "x-keyholder-answer": "keyholder" } };
const answering = (response: () => Response) => keyholder({ fetch: async () => response() });

test("a copy with no keyholder is told so by every method", async () => {
  const absent = { ok: false, code: "keyholder-absent" };
  const main = keyholder(undefined);
  assert.deepEqual(await main.version(), absent);
  assert.deepEqual(await main.begin({ connection: "c", provider: "p", way: "entered" }), absent);
  assert.deepEqual(await main.confirm({ connection: "c", receipt: "r" }), absent);
  assert.deepEqual(await main.state("c"), absent);
  assert.deepEqual(await main.call({ connection: "c", route: "models", body: null }), absent);
  assert.deepEqual(await main.disconnect("c"), absent);
});

test("a keyholder that does not answer, and a platform that answers in its place, are told apart from its own answers", async () => {
  const lost = keyholder({ fetch: () => Promise.reject(new Error("lost")) });
  assert.deepEqual(await lost.state("c"), { ok: false, code: "keyholder-unreachable", status: null });
  const platform = answering(() => new Response("error 1102", { status: 503 }));
  const call = await platform.call({ connection: "c", route: "models", body: null });
  assert.deepEqual(call, { ok: false, code: "keyholder-unreachable", status: 503 });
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
    assert.deepEqual(await answering(() => Response.json(answer, OWN)).state("c"), unreadable);
  }
  const page = { ok: true, lapsesAt: "", way: "sign-in", page: "https://p.example", ends: "by-post", give: null };
  const begin = answering(() => Response.json(page, OWN)).begin({ connection: "c", provider: "p", way: "sign-in" });
  assert.deepEqual(await begin, unreadable);
  assert.deepEqual(await answering(() => new Response("{", OWN)).disconnect("c"), unreadable);
  const call = answering(() => Response.json({ ok: true }, OWN)).call({ connection: "c", route: "r", body: null });
  assert.deepEqual(await call, unreadable);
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
    ...(signIn?.revoke ? Object.values(signIn.revoke) : []),
  ]);
  for (const address of addresses) assert.equal(new URL(address).protocol, "https:", address);
  assert.ok(Object.isFrozen(providers[0]?.routes[0]));
});
