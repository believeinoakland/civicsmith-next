import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type GatewayProvider,
  type KeyholderBinding,
  keyholder,
  type ProgramSignInName,
  type ProviderId,
  programDoor,
  programSignIns,
  type Receipt,
  type StorePlace,
  type TestName,
  testCalls,
  workerConfiguration,
} from "../../contract.ts";
import * as program from "../../src/worker.ts";
import { ADDRESS, NAME, RETURN_TO } from "./world.ts";

type Env = program.Env;
const KEY_STORE = JSON.stringify({ account: "a", gateway: "g", store: "s" });

/** The program as deployed over a case's object, with its doors. The binding names the entrypoint and the class by
 *  the configuration, as an installation does. */
function deployed(state: DurableObjectState, settings: Partial<Record<keyof Env, unknown>> = {}) {
  const env = {
    SEALING_KEY: "s".repeat(32),
    ADDRESS,
    RETURN_TO,
    VERSION: "1.2.3",
    REGISTRATIONS: JSON.stringify({ "openai-chatgpt": { by: "client", client: "oaiapp_team" } }),
    CONNECTIONS: { idFromName: (name: string) => name, get: () => object },
    TEST_KEYS: { idFromName: (name: string) => name, get: () => testKey },
    PLACES: { idFromName: (name: string) => name, get: () => place },
    PROGRAM_SIGN_INS: { idFromName: (name: string) => name, get: () => programSignIn },
    ...settings,
  } as unknown as Env;
  const exported = program as unknown as Record<string, { prototype: { fetch(request: Request): Promise<Response> } }>;
  const Connection = program[workerConfiguration.connectionClass as "Connection"];
  const TestKey = program[workerConfiguration.testKeyClass as "TestKey"];
  const Place = program[workerConfiguration.placeClass as "Place"];
  const object = "SEALING_KEY" in settings ? null : new Connection(state, env);
  const testKey = "SEALING_KEY" in settings ? null : new TestKey(state, env);
  const place = "SEALING_KEY" in settings ? null : new Place(state, env);
  const ProgramSignIn = program[workerConfiguration.programSignInClass as "ProgramSignIn"];
  const programSignIn = "SEALING_KEY" in settings ? null : new ProgramSignIn(state, env);
  const door = exported[workerConfiguration.entrypoint]?.prototype;
  assert.ok(door);
  const binding: KeyholderBinding = {
    fetch: (url, init) => door.fetch.call({ env }, new Request(url, init)),
  };
  const testers = exported[workerConfiguration.testerEntrypoint]?.prototype;
  assert.ok(testers);
  const testerDoor = (request: Request) => testers.fetch.call({ env }, request);
  const tester = testCalls({ fetch: testerDoor });
  const browser = async (request: Request) =>
    program.default.fetch(request as Parameters<typeof program.default.fetch>[0], env);
  const hosts = exported[workerConfiguration.programSignInsEntrypoint]?.prototype;
  const programs = exported[workerConfiguration.programDoorEntrypoint]?.prototype;
  assert.ok(hosts && programs);
  const host = programSignIns({ fetch: (url, init) => hosts.fetch.call({ env }, new Request(url, init)) });
  const out = (name: string, request: Request) =>
    programs.fetch.call({ env, ctx: { props: { program: name } } }, request);
  return { main: keyholder(binding), binding, browser, tester, testerDoor, host, out };
}

export const Cases = casesObject({
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "the keyholder says which build answers, and which ways this installation can take each provider's token": async (
    state,
  ) => {
    const { main } = deployed(state);
    assert.deepEqual(await main.version(), {
      ok: true,
      build: "1.2.3",
      providers: [
        { id: "openai-chatgpt", ways: ["sign-in"] },
        { id: "openrouter", ways: ["sign-in"] },
        { id: "huggingface", ways: ["entered"] },
      ],
      keyStore: false,
    });
    const bare = deployed(state, { REGISTRATIONS: undefined, VERSION: undefined, KEY_STORE, KEY_STORE_TOKEN: "t" });
    const answer = await bare.main.version();
    assert.ok(answer.ok);
    assert.equal(answer.keyStore, true);
    assert.equal(answer.build, null);
    assert.deepEqual(answer.providers[0], { id: "openai-chatgpt", ways: [] });
  },

  "a connection is made through the program's own two doors": async (state) => {
    const { main, browser } = deployed(state);
    const begun = await main.begin({ connection: NAME, provider: "huggingface" as ProviderId, way: "entered" });
    assert.ok(begun.ok && begun.way === "entered");
    const { action, ticket, ticketField, givenField } = begun.give;
    const body = new URLSearchParams({ [ticketField]: ticket, [givenField]: "hf_entered_token" });
    const answered = await browser(new Request(action, { method: "POST", body }));
    assert.equal(answered.headers.get("cache-control"), "no-store");
    const location = new URL(answered.headers.get("location") ?? "");
    const receipt = (location.searchParams.get("receipt") ?? "") as Receipt;
    assert.ok((await main.confirm({ connection: NAME, receipt })).ok);
    const standing = await main.state(NAME);
    assert.ok(standing.ok && standing.state === "held");
    assert.deepEqual(await main.disconnect(NAME), { ok: true, withdrawn: "not-offered" });
  },

  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "a test's key is given at the public address, and its calls and its end come by the tester's own door": async (
    state,
  ) => {
    const { main, browser, tester } = deployed(state);
    const test = "AITEST-1" as TestName;
    const begun = await main.beginTest({ test, address: "https://ai.example/v1/messages", credential: "x-api-key" });
    assert.ok(begun.ok);
    const { action, ticket, ticketField, givenField } = begun.give;
    const body = new URLSearchParams({ [ticketField]: ticket, [givenField]: "sk-made-up-0123" });
    const answered = await browser(new Request(action, { method: "POST", body }));
    assert.equal(new URL(answered.headers.get("location") ?? "").searchParams.get("given"), "true");
    assert.deepEqual(await tester.goesOn(test), { ok: true, key: "held" });
    const sent: Request[] = [];
    const real = globalThis.fetch;
    globalThis.fetch = (async (request: Request) => {
      sent.push(request);
      return new Response("hello");
    }) as typeof fetch;
    try {
      const request = new Request("https://ai.example/v1/messages", { method: "POST", body: "{}" });
      const called = await tester.call(test, request);
      assert.ok(called.ok);
      assert.equal(await called.response.text(), "hello");
    } finally {
      globalThis.fetch = real;
    }
    assert.deepEqual([sent.length, sent[0]?.headers.get("x-api-key")], [1, "sk-made-up-0123"]);
    assert.deepEqual(await tester.end(test), { ok: true });
    assert.equal((await state.storage.list()).size, 0);
  },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "a key for the gateway's store goes from the public address to Cloudflare, by the object of its place": async (
    state,
  ) => {
    const { main, browser } = deployed(state, { KEY_STORE, KEY_STORE_TOKEN: "t" });
    const place = `key-${"0a".repeat(16)}` as StorePlace;
    const begun = await main.beginKey({ place, provider: "openai" as GatewayProvider });
    assert.ok(begun.ok);
    const { action, ticket, ticketField, givenField } = begun.give;
    const body = new URLSearchParams({ [ticketField]: ticket, [givenField]: "sk-made-up-0123" });
    const sent: string[] = [];
    const real = globalThis.fetch;
    globalThis.fetch = (async (request: Request) => {
      sent.push(request.method);
      return Response.json({ success: true, result: request.method === "GET" ? [] : {} });
    }) as typeof fetch;
    try {
      const answered = await browser(new Request(action, { method: "POST", body }));
      const query = new URL(answered.headers.get("location") ?? "").searchParams;
      assert.deepEqual([query.get("place"), query.get("given")], [place, "true"]);
    } finally {
      globalThis.fetch = real;
    }
    assert.deepEqual(sent, ["GET", "POST"]);
    assert.equal((await state.storage.list()).size, 0);
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a sign-in in a provider's own program is begun by the program host's door, and its files come by the program's":
    async (state) => {
      const { host, out, browser } = deployed(state);
      const signIn = "program-1" as ProgramSignInName;
      const ref = { signIn, member: "m", holder: "h" };
      const begun = await host.begin({ ...ref, program: "copilot", code: false });
      assert.deepEqual(begun, { ok: true, give: null });
      const { headers, host: name, files } = programDoor;
      const given = { [headers.signIn]: signIn, [headers.member]: "m", [headers.holder]: "h" };
      const form = new FormData();
      form.set("f", new File(["a sign-in"], ".copilot/config"));
      const put = new Request(`http://${name}${files}`, { method: "POST", body: form, headers: given });
      assert.deepEqual(await (await out("copilot", put)).json(), { ok: true });
      assert.deepEqual(await host.state(signIn), { ok: true, code: false, files: true });
      const list = new Request(`${ADDRESS}${files}`, { headers: given });
      assert.equal((await browser(list)).status, 404);
      assert.deepEqual(await host.end(signIn), { ok: true });
      assert.equal((await state.storage.list()).size, 0);
    },

  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  "the public address answers nothing the main program may ask, and serves no page": async (state) => {
    const { browser } = deployed(state);
    const asked = { method: "POST", body: JSON.stringify({ connection: NAME, route: "models", body: null }) };
    const names = ["version", "begin", "confirm", "state", "call", "disconnect"];
    for (const name of [...names, "begin-key", "key-held", "drop-key", "begin-test", "end-test"]) {
      const answer = await browser(new Request(`${ADDRESS}/${name}`, asked));
      assert.deepEqual([answer.status, await answer.text()], [404, ""]);
    }
    const asTester = { "x-keyholder-asks": "end", "x-keyholder-test": "AITEST-1" };
    assert.equal((await browser(new Request(`${ADDRESS}/end`, { method: "POST", headers: asTester }))).status, 404);
    for (const path of ["/", "/give", "/give-key", "/give-test", "/give-code", "/return/", "/return/nobody"]) {
      assert.equal((await browser(new Request(`${ADDRESS}${path}`))).status, 404);
    }
    const other = { method: "POST", body: "{}", headers: { "content-type": "application/json" } };
    assert.equal((await browser(new Request(`${ADDRESS}/give`, other))).status, 400);
  },

  "a keyholder installed without what it needs names the setting, and its public address is closed": async (state) => {
    const wrong: readonly [keyof Env, unknown][] = [
      ["CONNECTIONS", undefined],
      ["TEST_KEYS", undefined],
      ["PLACES", undefined],
      ["PROGRAM_SIGN_INS", undefined],
      ["KEY_STORE", "{"],
      ["KEY_STORE", JSON.stringify({ account: "a/b", gateway: "g", store: "s" })],
      ["SEALING_KEY", undefined],
      ["SEALING_KEY", "s".repeat(31)],
      ["ADDRESS", "http://keyholder.example"],
      ["ADDRESS", "https://keyholder.example/under"],
      ["RETURN_TO", undefined],
      ["REGISTRATIONS", "{"],
      ["REGISTRATIONS", JSON.stringify({ huggingface: { by: "client" } })],
      ["CLIENT_SECRETS", "[]"],
      ["CLIENT_SECRETS", JSON.stringify({ "openai-chatgpt": 5 })],
      ["CLIENT_SECRETS", JSON.stringify({ huggingface: 5 })],
    ];
    for (const [setting, value] of wrong) {
      const settings = { SEALING_KEY: "s".repeat(32), [setting]: value };
      const { main, browser, tester, host } = deployed(state, settings);
      assert.deepEqual(await host.end("p" as ProgramSignInName), { ok: false, code: "not-installed", setting });
      assert.deepEqual(await main.version(), { ok: false, code: "not-installed", setting });
      assert.deepEqual(await tester.goesOn("AITEST-1" as TestName), { ok: false, code: "not-installed", setting });
      assert.equal((await browser(new Request(`${ADDRESS}/return/openrouter?code=c`))).status, 503);
    }
    const sealed = { SEALING_KEY: "s".repeat(32) };
    const halves: readonly [Partial<Record<keyof Env, string>>, string][] = [
      [{ KEY_STORE }, "KEY_STORE_TOKEN"],
      [{ KEY_STORE_TOKEN: "t" }, "KEY_STORE"],
    ];
    for (const [half, setting] of halves) {
      const { main } = deployed(state, { ...sealed, ...half });
      assert.deepEqual(await main.version(), { ok: false, code: "not-installed", setting });
    }
  },

  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "a request this build does not know is refused by its first part found wrong": async (state) => {
    const { main, binding, testerDoor } = deployed(state);
    const ask = async (name: string, body: string) =>
      (await binding.fetch(`https://keyholder/${name}`, { method: "POST", headers: {}, body })).json();
    const unknown = (field: string | null) => ({ ok: false, code: "request-unknown", field, build: "1.2.3" });
    assert.deepEqual(await main.begin({ connection: NAME, provider: 5 as unknown as ProviderId, way: "entered" }), {
      ...{ ok: false, code: "request-unknown", field: "provider", build: "1.2.3" },
    });
    assert.deepEqual(await ask("tokens", "{}"), unknown(null));
    assert.deepEqual(await ask("state", "[]"), unknown(null));
    assert.deepEqual(
      await ask("begin", JSON.stringify({ connection: NAME, provider: "p", way: "mail" })),
      unknown("way"),
    );
    const tested = { test: "AITEST-1", address: "https://ai.example/", credential: "basic" };
    assert.deepEqual(await ask("begin-test", JSON.stringify(tested)), unknown("credential"));
    const asks = { "x-keyholder-asks": "look", "x-keyholder-test": "AITEST-1" };
    const said = await testerDoor(new Request("https://keyholder/look", { method: "POST", headers: asks }));
    assert.deepEqual(await said.json(), unknown(null));
    assert.deepEqual(await ask("begin-key", JSON.stringify({ place: "p" })), unknown("provider"));
    assert.deepEqual(await ask("call", JSON.stringify({ connection: NAME, route: "models" })), unknown("body"));
  },
});
