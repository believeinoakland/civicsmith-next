import assert from "node:assert/strict";
import {
  type ProgramId,
  programCatalog,
  programDoor,
  providerPrograms,
  readSignInRef,
} from "@civicsmith/fleet-provider-programs";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type GatewayProvider,
  type GiveForm,
  type KeyholderBinding,
  keyholder,
  type ProviderId,
  type Receipt,
  type StorePlace,
  type TestName,
  testCalls,
  workerConfiguration,
} from "../../contract.ts";
import { machineOf } from "../../src/machine.ts";
import { programSignInOver } from "../../src/program-sign-in.ts";
import { settingsOf } from "../../src/settings.ts";
import * as program from "../../src/worker.ts";
import { cloudflare } from "./cloudflare.ts";
import { ADDRESS, inMemory, NAME, RETURN_TO, STORE_AT, STORE_TOKEN } from "./world.ts";

type Env = program.Env;
const KEY_STORE = JSON.stringify({ account: STORE_AT.account, gateway: STORE_AT.gateway });

/** The platform's container, with a program host in it that does as it is told. */
function standInContainer(program: string, version: string) {
  const at = {
    running: false,
    images: { [program]: `image-of-${program}` },
    starts: [] as Parameters<Container["start"]>[0][],
    /** Each host intercepted, and what the door it was given to was made with. */
    doors: [] as [string, unknown][],
    finishes: async (_ref: Readonly<Record<string, string>>): Promise<void> => {},
    start(options: Parameters<Container["start"]>[0]) {
      at.starts.push(options);
      at.running = true;
    },
    monitor: () => new Promise<void>(() => {}),
    async destroy() {
      at.running = false;
    },
    async interceptOutboundHttp(host: string, door: unknown) {
      at.doors.push([host, door]);
    },
    async interceptOutboundHttps(host: string, door: unknown) {
      at.doors.push([host, door]);
    },
    async setInactivityTimeout() {},
    getTcpPort: () => ({
      async fetch(url: string, { body }: { readonly body: string }) {
        const { pathname } = new URL(url);
        if (pathname === "/health") return Response.json({ ok: true, program, version });
        if (pathname === "/finish") await at.finishes(JSON.parse(body));
        return Response.json({ ok: true, page: "https://provider.example/device", codeToType: null });
      },
    }),
  };
  return at;
}

/** The program as deployed over a case's object, with its doors. The binding names the entrypoint and the class by
 *  the configuration, as an installation does. */
function deployed(
  state: DurableObjectState,
  settings: Partial<Record<keyof Env, unknown>> = {},
  box: ReturnType<typeof standInContainer> | null = standInContainer("copilot", ""),
) {
  const env = {
    SEALING_KEY: "s".repeat(32),
    ADDRESS,
    RETURN_TO,
    VERSION: "1.2.3",
    REGISTRATIONS: JSON.stringify({ "openai-chatgpt": { by: "client", client: "oaiapp_team" } }),
    CONNECTIONS: { idFromName: (name: string) => name, get: () => object },
    TEST_KEYS: { idFromName: (name: string) => name, get: () => testKey },
    PLACES: { idFromName: (name: string) => name, get: () => place },
    LASTING_KEYS: { idFromName: (name: string) => name, get: () => lastingKey },
    PROGRAM_SIGN_INS: { idFromName: (name: string) => name, get: () => programSignIn },
    PROGRAM_CONTAINERS: { getByName: () => programContainer },
    ...settings,
  } as unknown as Env;
  const exported = program as unknown as Record<string, { prototype: { fetch(request: Request): Promise<Response> } }>;
  const Connection = program[workerConfiguration.connectionClass as "Connection"];
  const TestKey = program[workerConfiguration.testKeyClass as "TestKey"];
  const Place = program[workerConfiguration.placeClass as "Place"];
  const object = "SEALING_KEY" in settings ? null : new Connection(state, env);
  const testKey = "SEALING_KEY" in settings ? null : new TestKey(state, env);
  const place = "SEALING_KEY" in settings ? null : new Place(state, env);
  const LastingKey = program[workerConfiguration.lastingKeyClass as "LastingKey"];
  const lastingKey = "SEALING_KEY" in settings ? null : new LastingKey(state, env);
  const installed = settingsOf(env, (length) => crypto.getRandomValues(new Uint8Array(length)));
  const programSignIn = installed.ok
    ? programSignInOver(inMemory(), { sealer: installed.settings.sealer, now: () => Date.now() })
    : null;
  // The runtime's own state, given what it has none of here.
  Object.defineProperties(state, {
    container: { value: box ?? undefined, configurable: true },
    exports: { value: { ProgramDoor: ({ props }: { props: unknown }) => props }, configurable: true },
  });
  const ProgramContainer = program[workerConfiguration.programContainerClass as "ProgramContainer"];
  const programContainer = new ProgramContainer(state, env);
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
  // The one binding an installation gives serves both clients.
  const programs = providerPrograms({ fetch: (url, init) => door.fetch.call({ env }, new Request(url, init)) });
  const out = (name: string, request: Request): Promise<Response> =>
    program.ProgramDoor.prototype.fetch.call({ env, ctx: { props: { program: name } } } as never, request);
  return { main: keyholder(binding), binding, browser, tester, testerDoor, programs, out };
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
        { id: "brave-search", ways: ["entered"] },
      ],
      keyStore: false,
    });
    const bare = deployed(state, { REGISTRATIONS: undefined, VERSION: undefined, KEY_STORE });
    const answer = await bare.main.version();
    assert.ok(answer.ok);
    // The installation has a gateway, and the team has given no key to it.
    assert.equal(answer.keyStore, false);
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
  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "the team's lasting key and then a key for the gateway's store go from the public address to Cloudflare, each by its object":
    async (state) => {
      const { main, browser } = deployed(state, { KEY_STORE });
      const place = `key-${"0a".repeat(16)}` as StorePlace;
      const send = async (give: GiveForm, given: string) => {
        const body = new URLSearchParams({ [give.ticketField]: give.ticket, [give.givenField]: given });
        const answered = await browser(new Request(give.action, { method: "POST", body }));
        return Object.fromEntries(new URL(answered.headers.get("location") ?? "").searchParams);
      };
      const { answer, account } = cloudflare();
      const real = globalThis.fetch;
      globalThis.fetch = (async (request: Request) =>
        answer({
          url: request.url,
          method: request.method,
          headers: request.headers,
          body: await request.text(),
        })) as typeof fetch;
      try {
        const lasting = await main.beginLastingKey();
        assert.ok(lasting.ok);
        assert.deepEqual(await send(lasting.give, STORE_TOKEN), { from: "keyholder", lasting: "true", given: "true" });
        const version = await main.version();
        assert.equal(version.ok && version.keyStore, true);
        const begun = await main.beginKey({ place, provider: "openai" as GatewayProvider });
        assert.ok(begun.ok);
        assert.deepEqual(await send(begun.give, "sk-made-up-0123"), { from: "keyholder", place, given: "true" });
      } finally {
        globalThis.fetch = real;
      }
      assert.deepEqual(
        [account.keys, account.secrets].map((list) => list.length),
        [1, 1],
      );
      // The team's key alone is kept, and only sealed.
      const kept = await state.storage.list();
      assert.deepEqual([...kept.keys()], ["lasting-key"]);
      const text = JSON.stringify([...kept]);
      assert.ok(!text.includes(STORE_TOKEN) && !text.includes("sk-made-up-0123"));
      assert.deepEqual(await main.dropLastingKey(), { ok: true });
      assert.equal((await state.storage.list()).size, 0);
    },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "the keyholder starts a provider's own program itself, keeps its sign-in, and gives its container one door, its own":
    async (state) => {
      const version = programCatalog.find(({ program }) => program === "copilot")?.version;
      const box = standInContainer("copilot", version ?? "");
      const { programs, out, browser } = deployed(state, { PROGRAMS: JSON.stringify({ copilot: version }) }, box);
      const its = await programs.version();
      assert.ok(its.ok && its.keyholder);
      assert.deepEqual(its.installed, [{ program: "copilot", version }]);
      const opened = await programs.openSignIn({ program: "copilot" as ProgramId, member: "member-1" });
      assert.ok(opened.ok, JSON.stringify(opened));
      assert.deepEqual(box.doors, [
        [programDoor.host, { program: "copilot" }],
        ["*", { program: "copilot" }],
      ]);
      assert.equal(box.starts.length, 1);
      const [start] = box.starts;
      assert.deepEqual(Object.keys(start ?? {}).sort(), ["enableInternet", "env", "image", "instance"]);
      assert.equal(start?.enableInternet, false);

      // The program's own container brings the files, by the names it was told to finish with.
      const ref = readSignInRef({ ...opened, member: "member-1" }) ?? assert.fail("a sign-in opened has its form");
      const { headers, host: name, files } = programDoor;
      let given: Record<string, string> = {};
      box.finishes = async ({ signIn, member, holder }) => {
        given = { [headers.signIn]: signIn ?? "", [headers.member]: member ?? "", [headers.holder]: holder ?? "" };
        const form = new FormData();
        form.set("f", new File(["a sign-in"], ".copilot/config"));
        const put = new Request(`http://${name}${files}`, { method: "POST", body: form, headers: given });
        assert.deepEqual(await (await out("copilot", put)).json(), { ok: true });
      };
      assert.deepEqual(await programs.finishSignIn(ref), { ok: true });
      const list = () => new Request(`http://${name}${files}`, { headers: given });
      assert.equal(await (await out("copilot", list())).text(), ".copilot/config\n");
      assert.equal((await out("vibe", list())).status, 404);
      assert.equal((await browser(new Request(`${ADDRESS}${files}`, { headers: given }))).status, 404);
      assert.deepEqual(await programs.signOut(ref), { ok: true, programSignedOut: true });
      assert.equal(box.running, false);
      assert.equal((await out("copilot", list())).status, 404);
      assert.equal((await state.storage.list()).size, 0);
    },

  "no provider's program runs where none is installed, or where the keyholder was not installed whole": async (
    state,
  ) => {
    const open = { program: "copilot" as ProgramId, member: "member-1" };
    const { programs } = deployed(state);
    const its = await programs.version();
    assert.ok(its.ok && its.keyholder);
    assert.deepEqual(its.installed, []);
    assert.deepEqual(await programs.openSignIn(open), { ok: false, code: "program-not-installed" });
    const PROGRAMS = JSON.stringify({ copilot: programCatalog.find(({ program }) => program === "copilot")?.version });
    for (const [lacking, box] of [
      [{ SEALING_KEY: undefined }],
      [{ PROGRAM_CONTAINERS: undefined }],
      // The class is bound, and was given no containers.
      [{}, null],
    ] as const) {
      const at = deployed(state, { PROGRAMS, ...lacking }, box);
      const said = await at.programs.version();
      assert.ok(said.ok && !said.keyholder);
      assert.deepEqual(await at.programs.openSignIn(open), { ok: false, code: "keyholder-missing" });
    }
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "what the keyholder uses of a container has nothing that reaches the files in it": () => {
    const whole = new Proxy({} as Container, {
      get: (_, name) => (name === "images" ? {} : () => assert.fail(String(name))),
    });
    const names = ["destroy", "getTcpPort", "images", "interceptOutboundHttp", "interceptOutboundHttps", "monitor"];
    assert.deepEqual(Object.keys(machineOf({ container: whole }) ?? {}).sort(), [
      ...names,
      "running",
      "setInactivityTimeout",
      "start",
    ]);
    assert.equal(machineOf({}), undefined);
  },

  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  "the public address answers nothing the main program may ask, and serves no page": async (state) => {
    const { browser } = deployed(state);
    const asked = { method: "POST", body: JSON.stringify({ connection: NAME, route: "models", body: null }) };
    const names = ["version", "begin", "confirm", "state", "call", "disconnect"];
    for (const name of [
      ...names,
      "begin-key",
      "key-held",
      "drop-key",
      "lasting-key",
      "begin-lasting-key",
      "begin-test",
      "end-test",
    ]) {
      const answer = await browser(new Request(`${ADDRESS}/${name}`, asked));
      assert.deepEqual([answer.status, await answer.text()], [404, ""]);
    }
    const asTester = { "x-keyholder-asks": "end", "x-keyholder-test": "AITEST-1" };
    assert.equal((await browser(new Request(`${ADDRESS}/end`, { method: "POST", headers: asTester }))).status, 404);
    for (const path of [
      "/",
      "/give",
      "/give-key",
      "/give-test",
      "/give-code",
      "/give-lasting",
      "/return/",
      "/return/nobody",
    ]) {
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
      ["LASTING_KEYS", undefined],
      ["PROGRAM_SIGN_INS", undefined],
      ["KEY_STORE", "{"],
      ["KEY_STORE", JSON.stringify({ account: "a/b", gateway: "g" })],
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
      const { main, browser, tester } = deployed(state, settings);
      assert.deepEqual(await main.version(), { ok: false, code: "not-installed", setting });
      assert.deepEqual(await tester.goesOn("AITEST-1" as TestName), { ok: false, code: "not-installed", setting });
      assert.equal((await browser(new Request(`${ADDRESS}/return/openrouter?code=c`))).status, 503);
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
