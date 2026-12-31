import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type GatewayProvider, type KeyBegun, keyDoors, type StorePlace, type TestName } from "../../contract.ts";
import { cloudflare } from "./cloudflare.ts";
import { type Behaviour, event, HOUR, MINUTE, TEST, worldOf } from "./world.ts";

const PLACE = `key-${"0a".repeat(16)}` as StorePlace;
const OTHER = `key-${"0b".repeat(16)}` as StorePlace;
const OPENAI = "openai" as GatewayProvider;
const KEY = "sk-made-up/0123456789";
const CALLED = "https://ai.provider.example/v1/chat/completions";

/** A world whose installation may use the store, with the store standing in for Cloudflare's. */
async function stored(state: DurableObjectState, { answer, account: store } = cloudflare()) {
  const world = await worldOf(state, {}, { hasStore: true, service: answer });
  const begin = async (place = PLACE): Promise<KeyBegun> => {
    const begun = await world.main.beginKey({ place, provider: OPENAI });
    assert.ok(begun.ok, JSON.stringify(begun));
    return begun;
  };
  return { ...world, store, begin };
}

/** A world in which a test's key was given. */
async function tested(state: DurableObjectState, credential: "bearer" | "x-api-key" = "bearer") {
  const world = await worldOf(state);
  const begun = await world.main.beginTest({ test: TEST, address: CALLED, credential });
  assert.ok(begun.ok, JSON.stringify(begun));
  assert.deepEqual(await world.give(begun.give, KEY), { test: TEST, given: "true" });
  const call = (url = CALLED, init: RequestInit = {}) =>
    world.tester.call(TEST, new Request(url, { method: "POST", body: "{}", ...init }));
  const code = async (url?: string, init?: RequestInit) => {
    const answer = await call(url, init);
    assert.ok(!answer.ok);
    return answer.code;
  };
  return { ...world, begun, call, code };
}

const refusal = (code: string) => ({ ok: false, code });

export const Cases = casesObject({
  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a key sent from the browser is stored with the gateway at its place, and the keyholder keeps nothing of it": async (
    state,
  ) => {
    const { main, give, store, begin, seen } = await stored(state);
    const begun = await begin();
    assert.equal(seen.length, 0);
    assert.deepEqual(await main.keyHeld(PLACE), { ok: true, held: false });
    assert.deepEqual(await give(begun.give, `  ${KEY}\n`), { place: PLACE, given: "true" });
    const [kept] = store.keys;
    assert.equal(store.keys.length, 1);
    assert.deepEqual([kept?.alias, kept?.provider_slug, kept?.default_config], [PLACE, "openai", false]);
    assert.equal(store.secrets[0]?.value, KEY);
    assert.deepEqual(await main.keyHeld(PLACE), { ok: true, held: true });
    assert.equal((await state.storage.list()).size, 0);
  },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "a key is taken for the provider of every door, one written as several fields among them": async (state) => {
    const { main, give, store } = await stored(state);
    for (const gateway of new Set(keyDoors.map((door) => door.gateway)))
      assert.ok((await main.beginKey({ place: PLACE, provider: gateway })).ok, gateway);
    const door = keyDoors.find(({ gateway }) => gateway === "aws-bedrock");
    assert.ok(door);
    const begun = await main.beginKey({ place: OTHER, provider: door.gateway });
    assert.ok(begun.ok);
    const fields = JSON.stringify({ accessKeyId: "AKIAMADEUP", secretAccessKey: "made/up+key", region: "us-east-1" });
    assert.deepEqual(await give(begun.give, fields), { place: OTHER, given: "true" });
    assert.equal(store.secrets[0]?.value, fields);
  },

  "a place takes one key, for as long as its form lasts, and a slip in what is typed may be mended": async (state) => {
    const { give, store, begin, pass } = await stored(state);
    const { give: form } = await begin();
    assert.deepEqual(await give(form, "short"), { place: PLACE, refused: "token-malformed" });
    assert.deepEqual(await give(form, KEY), { place: PLACE, given: "true" });
    assert.deepEqual(await give(form, "sk-another-key"), { place: PLACE, refused: "place-taken" });
    assert.deepEqual(
      store.secrets.map(({ value }) => value),
      [KEY],
    );
    const late = await begin(OTHER);
    pass(15 * MINUTE);
    assert.deepEqual(await give(late.give, KEY), { place: OTHER, refused: "ticket-lapsed" });
  },

  "a form sent twice at once stores one key, and the second is told that the place is taken": async (state) => {
    const { give, store, begin } = await stored(state);
    const [first, second] = [await begin(), await begin()];
    const came = await Promise.all([
      give(first.give, KEY),
      give(first.give, "sk-another-key"),
      give(second.give, "sk-a-third-key"),
    ]);
    assert.deepEqual(came, [
      { place: PLACE, given: "true" },
      { place: PLACE, refused: "place-taken" },
      { place: PLACE, refused: "place-taken" },
    ]);
    assert.deepEqual([store.keys.length, store.secrets.map(({ value }) => value)], [1, [KEY]]);
  },

  "a gateway with more keys than are read is never said to have none at a place, and is given none": async (state) => {
    const many = Array.from({ length: 1000 }, (_, n) => ({ id: `k${n}`, alias: `team-${n}` }));
    const { main, give, begin, store } = await stored(state, cloudflare({ keys: many }));
    assert.deepEqual(await main.keyHeld(PLACE), refusal("store-unavailable"));
    assert.deepEqual(await give((await begin()).give, KEY), { place: PLACE, refused: "store-unavailable" });
    assert.deepEqual(await main.dropKey(PLACE), refusal("store-unavailable"));
    assert.equal(store.secrets.length, 0);
  },

  "a ticket altered, another installation's, or made for something else opens nothing": async (state) => {
    const { main, run, give, begin, seen, now } = await stored(state);
    const { give: form } = await begin();
    const test = await main.beginTest({ test: TEST, address: CALLED, credential: "bearer" });
    const { installed } = run("t".repeat(32)).deps;
    assert.ok(test.ok && installed.ok);
    const says = { place: PLACE, provider: OPENAI, lapsesAt: new Date(now() + 15 * MINUTE).toISOString() };
    const elsewhere = await installed.settings.sealer.slip("store", says);
    const [named = "", mark = ""] = form.ticket.split(".");
    const other = btoa(atob(named).replace(PLACE, OTHER)).replace(/=+$/, "");
    for (const ticket of ["", "a.b", `${other}.${mark}`, `${form.ticket}.x`, elsewhere, test.give.ticket])
      assert.deepEqual(await give({ ...form, ticket }, KEY), { refused: "ticket-unknown" });
    assert.deepEqual(await give({ ...test.give, ticket: form.ticket }, KEY), { refused: "ticket-unknown" });
    assert.equal(seen.length, 0);
  },

  "emptying a place takes the key out of the gateway and its secret out of the store, and touches no other": async (
    state,
  ) => {
    const many = Array.from({ length: 100 }, (_, n) => ({ id: `k${n}`, alias: `team-${n}`, provider_slug: "openai" }));
    const secrets = [
      { id: "mine", name: "team-gateway_openai_default" },
      { id: "near", name: `${PLACE}_notes` },
    ];
    const { main, give, begin, store } = await stored(state, cloudflare({ keys: many, secrets }));
    assert.deepEqual(await give((await begin()).give, KEY), { place: PLACE, given: "true" });
    assert.equal(store.keys.length, 101);
    assert.deepEqual(await main.keyHeld(PLACE), { ok: true, held: true });
    assert.deepEqual(await main.dropKey(PLACE), { ok: true });
    assert.equal(store.keys.length, 100);
    assert.deepEqual(
      store.secrets.map(({ id }) => id),
      ["mine", "near"],
    );
    assert.deepEqual(await main.dropKey(PLACE), { ok: true });

    // A secret that an act cut short left without its key goes too.
    store.secrets.push({ id: "left", name: `cf-aig-1f-openai-${PLACE}` });
    assert.deepEqual(await main.dropKey(PLACE), { ok: true });
    assert.deepEqual(
      store.secrets.map(({ id }) => id),
      ["mine", "near"],
    );
  },

  "only a place drawn at random can be named, so no key or secret a person named can be reached": async (state) => {
    const { main, seen } = await stored(state);
    for (const place of ["default", "", "key-1", `${PLACE}/..`, `KEY-${"0".repeat(32)}`] as StorePlace[]) {
      assert.deepEqual(await main.dropKey(place), refusal("place-malformed"));
      assert.deepEqual(await main.keyHeld(place), refusal("place-malformed"));
      assert.deepEqual(await main.beginKey({ place, provider: OPENAI }), refusal("place-malformed"));
    }
    const provider = "OpenAI?" as GatewayProvider;
    assert.deepEqual(await main.beginKey({ place: PLACE, provider }), refusal("gateway-provider-malformed"));
    assert.equal(seen.length, 0);
  },

  "a keyholder of an installation with no gateway says so, and takes no key for one": async (state) => {
    const { main } = await worldOf(state);
    const no = refusal("store-not-installed");
    assert.deepEqual(await main.beginKey({ place: PLACE, provider: OPENAI }), no);
    assert.deepEqual(await main.keyHeld(PLACE), no);
    assert.deepEqual(await main.dropKey(PLACE), no);
  },

  "Cloudflare's refusal is told from its silence, nothing it said is given on, and the form may be sent again": async (
    state,
  ) => {
    const { answer } = cloudflare();
    const world = await worldOf(state, {}, { hasStore: true, service: answer });
    const begun = await world.main.beginKey({ place: PLACE, provider: OPENAI });
    assert.ok(begun.ok);
    const failures: readonly [Behaviour, string][] = [
      [() => Response.json({ success: false, errors: [{ message: KEY }] }, { status: 403 }), "store-refused"],
      [() => Response.json({ success: false }, { status: 429 }), "store-unavailable"],
      [() => new Response(KEY, { status: 500 }), "store-unavailable"],
      [() => new Response("no JSON"), "store-unavailable"],
      [
        () => new Response(null, { status: 302, headers: { location: "https://elsewhere.example" } }),
        "store-unavailable",
      ],
      [() => Promise.reject(new Error(KEY)), "store-unavailable"],
    ];
    for (const [failure, refused] of failures) {
      world.next(failure);
      assert.deepEqual(await world.main.keyHeld(PLACE), refusal(refused));
      world.next(failure);
      assert.deepEqual(await world.main.dropKey(PLACE), refusal(refused));
      world.next(answer, failure);
      assert.deepEqual(await world.give(begun.give, KEY), { place: PLACE, refused });
    }
    const waited = world.main.keyHeld(PLACE);
    world.next(() => new Promise(() => {}));
    await new Promise((resolve) => setTimeout(resolve, 0));
    world.waits.at(-1)?.end();
    assert.deepEqual(await waited, refusal("store-unavailable"));
    assert.deepEqual(await world.give(begun.give, KEY), { place: PLACE, given: "true" });
  },

  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "a test's call goes on as it came with the key added, and its answer comes back as it is": async (state) => {
    const { call, seen, next } = await tested(state);
    next(
      () =>
        new Response("late", { status: 429, statusText: "Slow down", headers: { "retry-after": "7", "x-new": "1" } }),
    );
    const headers = {
      "content-type": "application/json",
      "anthropic-version": "1",
      authorization: "Bearer the-tester's",
      "x-api-key": "the-tester's",
    };
    const answer = await call(CALLED, { headers, body: '{"é":1}' });
    assert.ok(answer.ok);
    const { response } = answer;
    assert.deepEqual([response.status, response.statusText, await response.text()], [429, "Slow down", "late"]);
    assert.deepEqual([response.headers.get("retry-after"), response.headers.get("x-new")], ["7", "1"]);
    assert.ok([...response.headers.keys()].every((name) => !name.startsWith("x-keyholder")));
    const [sent] = seen;
    assert.deepEqual([sent?.method, sent?.url, sent?.body], ["POST", CALLED, '{"é":1}']);
    assert.deepEqual(Object.fromEntries(sent?.headers ?? []), {
      "content-type": "application/json",
      "anthropic-version": "1",
      authorization: `Bearer ${KEY}`,
    });
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "the tester is given the key by no answer, though the AI repeats it, and storage holds it only sealed": async (
    state,
  ) => {
    const { call, next } = await tested(state, "x-api-key");
    next(({ headers }) => {
      const key = headers.get("x-api-key") ?? "";
      const body = JSON.stringify({ heard: key }).replace("/", "\\/");
      return new Response(`${key} ${body}`, {
        statusText: `No such key ${key}`,
        headers: { "x-echo": `was ${key}`, "content-length": "99" },
      });
    });
    const answer = await call();
    assert.ok(answer.ok);
    assert.equal(await answer.response.text(), '*** {"heard":"***"}');
    assert.equal(answer.response.headers.get("x-echo"), "was ***");
    assert.equal(answer.response.statusText, "No such key ***");
    assert.ok(!JSON.stringify([...(await state.storage.list())]).includes(KEY));
  },

  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "the key goes to the one address stated for the test, and not where that address points": async (state) => {
    const { call, code, seen, next } = await tested(state);
    for (const url of [
      "https://ai.provider.example/v1/models",
      `${CALLED}?x=1`,
      "https://ai.provider.example:8443/v1/chat/completions",
      "http://ai.provider.example/v1/chat/completions",
      "https://other.example/v1/chat/completions",
    ])
      assert.equal(await code(url), "address-refused");
    assert.equal(await code(CALLED, { method: "PUT" }), "address-refused");
    assert.equal(seen.length, 0);
    next(() => new Response(null, { status: 307, headers: { location: "https://other.example/" } }));
    const answer = await call();
    assert.ok(answer.ok);
    assert.equal(answer.response.status, 307);
    assert.equal(seen.length, 1);
  },

  "a key is bound to no address that is not public, by name and over https": async (state) => {
    const { main } = await worldOf(state);
    for (const address of [
      "http://ai.example/v1",
      "https://127.0.0.1/v1",
      "https://0x7f.1/v1",
      "https://2130706433/v1",
      "https://93.184.216.34/v1",
      "https://[::1]/v1",
      "https://localhost/v1",
      "https://ai.localhost/v1",
      "https://printer.local/v1",
      "https://metadata.google.internal/v1",
      "https://nas.home.arpa/v1",
      "https://intranet/v1",
      "https://user:word@ai.example/v1",
      "https://ai.example/v1#part",
      "ai.example/v1",
    ])
      assert.deepEqual(
        await main.beginTest({ test: TEST, address, credential: "bearer" }),
        refusal("address-not-public"),
        address,
      );
    assert.equal((await state.storage.list()).size, 0);
  },

  "a test's calls are told that its key is awaited until it is given, once, by the latest form": async (state) => {
    const world = await worldOf(state);
    const asked = { test: TEST, address: CALLED, credential: "bearer" } as const;
    const call = () => world.tester.call(TEST, new Request(CALLED, { method: "POST", body: "{}" }));
    const first = await world.main.beginTest(asked);
    const second = await world.main.beginTest(asked);
    assert.ok(first.ok && second.ok);
    assert.deepEqual(await call(), refusal("key-awaited"));
    assert.deepEqual(await world.tester.goesOn(TEST), { ok: true, key: "awaited" });
    assert.deepEqual(await world.give(first.give, KEY), { test: TEST, refused: "ticket-unknown" });
    assert.deepEqual(await world.give(second.give, "short"), { test: TEST, refused: "token-malformed" });
    assert.deepEqual(await world.give(second.give, KEY), { test: TEST, given: "true" });
    assert.deepEqual(await world.give(second.give, "sk-another-key"), { test: TEST, refused: "ticket-unknown" });
    assert.deepEqual(await world.main.beginTest(asked), refusal("test-taken"));
    assert.equal((await call()).ok, true);
    assert.equal(world.seen[0]?.headers.get("authorization"), `Bearer ${KEY}`);
  },

  "a key not given in time is awaited no more, and a form sent late brings none": async (state) => {
    const world = await worldOf(state);
    const begun = await world.main.beginTest({ test: TEST, address: CALLED, credential: "bearer" });
    assert.ok(begun.ok);
    assert.equal(await state.storage.getAlarm(), world.now() + 15 * MINUTE);
    world.pass(15 * MINUTE);
    assert.deepEqual(await world.give(begun.give, KEY), { test: TEST, refused: "ticket-lapsed" });
    assert.deepEqual(await world.tester.goesOn(TEST), refusal("key-absent"));
    assert.equal((await state.storage.list()).size, 0);
  },

  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "the key is destroyed when either side ends the test, and none can be given for it afterwards": async (state) => {
    for (const end of ["main", "tester"] as const) {
      const { main, tester, code, give, begun } = await tested(state);
      assert.deepEqual(await (end === "main" ? main.endTest(TEST) : tester.end(TEST)), { ok: true });
      assert.equal((await state.storage.list()).size, 0);
      assert.equal(await state.storage.getAlarm(), null);
      assert.equal(await code(), "key-absent");
      assert.deepEqual(await give(begun.give, KEY), { test: TEST, refused: "ticket-unknown" });
    }
  },

  // canon:rkzt3a — `fleet/keyholder`: the one program that can open an AI account's token
  "a call whose body is still coming when its test ends is not sent": async (state) => {
    const { main, call, seen } = await tested(state);
    const reading = event();
    const rest = event();
    const body = new ReadableStream({
      async pull(controller) {
        reading.happen();
        await rest.happened;
        controller.enqueue(new TextEncoder().encode("{}"));
        controller.close();
      },
    });
    const called = call(CALLED, { body });
    await reading.happened;
    assert.deepEqual(await main.endTest(TEST), { ok: true });
    rest.happen();
    assert.deepEqual(await called, refusal("key-absent"));
    assert.equal(seen.length, 0);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "the key of a test whose tester fell silent goes by itself, and no test keeps one past the longest": async (
    state,
  ) => {
    const lost = await tested(state);
    lost.pass(29 * MINUTE);
    assert.deepEqual(await lost.tester.goesOn(TEST), { ok: true, key: "held" });
    lost.pass(29 * MINUTE);
    await lost.testKey.alarm();
    assert.equal((await lost.call()).ok, true);
    lost.pass(30 * MINUTE);
    await lost.testKey.alarm();
    assert.equal((await state.storage.list()).size, 0);
    assert.equal(await lost.code(), "key-absent");

    const long = await tested(state);
    for (let hours = 0; hours < 26; hours += 0.25) {
      assert.deepEqual(await long.tester.goesOn(TEST), { ok: true, key: "held" });
      long.pass(HOUR / 4);
    }
    assert.equal(await long.code(), "key-absent");
    assert.equal((await state.storage.list()).size, 0);
  },

  "a key sealed under another sealing key is destroyed, and told as absent": async (state) => {
    const { run } = await tested(state);
    const later = run("t".repeat(32));
    const call = later.tester.call(TEST, new Request(CALLED, { method: "POST", body: "{}" }));
    assert.deepEqual(await call, refusal("key-absent"));
    assert.equal((await state.storage.list()).size, 0);
  },

  "a call too long, an AI that does not answer and a test named wrongly each have their code": async (state) => {
    const { main, tester, code, next, seen } = await tested(state);
    assert.equal(await code(CALLED, { body: new Uint8Array(32 * 1024 * 1024 + 1) }), "body-too-large");
    assert.equal(seen.length, 0);
    next(() => Promise.reject(new Error("refused")));
    assert.equal(await code(), "provider-unavailable");
    // As the platform answers for a name that leads to a private address.
    next(() => new Response("error code: 1016", { status: 530 }));
    assert.equal(await code(), "provider-unavailable");
    const wrong = "a test" as TestName;
    const no = refusal("test-malformed");
    assert.deepEqual(await main.beginTest({ test: wrong, address: CALLED, credential: "bearer" }), no);
    assert.deepEqual(await main.endTest(wrong), no);
    assert.deepEqual(await tester.call(wrong, new Request(CALLED, { method: "POST" })), no);
    assert.deepEqual(await tester.goesOn(wrong), no);
    assert.deepEqual(await tester.end(wrong), no);
  },
});
