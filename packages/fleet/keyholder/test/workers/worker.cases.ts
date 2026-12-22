import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type KeyholderBinding,
  keyholder,
  type ProviderId,
  type Receipt,
  workerConfiguration,
} from "../../contract.ts";
import * as program from "../../src/worker.ts";
import { ADDRESS, NAME, RETURN_TO } from "./world.ts";

type Env = program.Env;

/** The program as deployed over a case's object, with its two doors. The binding names the entrypoint and the class by
 *  the configuration, as an installation does. */
function deployed(state: DurableObjectState, settings: Partial<Record<keyof Env, unknown>> = {}) {
  const env = {
    SEALING_KEY: "s".repeat(32),
    ADDRESS,
    RETURN_TO,
    VERSION: "1.2.3",
    REGISTRATIONS: JSON.stringify({ "openai-chatgpt": { by: "client", client: "oaiapp_team" } }),
    CONNECTIONS: { idFromName: (name: string) => name, get: () => object },
    ...settings,
  } as unknown as Env;
  const exported = program as unknown as Record<string, { prototype: { fetch(request: Request): Promise<Response> } }>;
  const Connection = program[workerConfiguration.connectionClass as "Connection"];
  const object = "SEALING_KEY" in settings ? null : new Connection(state, env);
  const door = exported[workerConfiguration.entrypoint]?.prototype;
  assert.ok(door);
  const binding: KeyholderBinding = {
    fetch: (url, init) => door.fetch.call({ env }, new Request(url, init)),
  };
  const browser = async (request: Request) =>
    program.default.fetch(request as Parameters<typeof program.default.fetch>[0], env);
  return { main: keyholder(binding), binding, browser };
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
    });
    const bare = deployed(state, { REGISTRATIONS: undefined, VERSION: undefined });
    const answer = await bare.main.version();
    assert.ok(answer.ok);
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

  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  "the public address answers nothing the main program may ask, and serves no page": async (state) => {
    const { browser } = deployed(state);
    const asked = { method: "POST", body: JSON.stringify({ connection: NAME, route: "models", body: null }) };
    for (const name of ["version", "begin", "confirm", "state", "call", "disconnect"]) {
      const answer = await browser(new Request(`${ADDRESS}/${name}`, asked));
      assert.deepEqual([answer.status, await answer.text()], [404, ""]);
    }
    for (const path of ["/", "/give", "/return/", "/return/nobody"]) {
      assert.equal((await browser(new Request(`${ADDRESS}${path}`))).status, 404);
    }
    const other = { method: "POST", body: "{}", headers: { "content-type": "application/json" } };
    assert.equal((await browser(new Request(`${ADDRESS}/give`, other))).status, 400);
  },

  "a keyholder installed without what it needs names the setting, and its public address is closed": async (state) => {
    const wrong: readonly [keyof Env, unknown][] = [
      ["CONNECTIONS", undefined],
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
      const { main, browser } = deployed(state, settings);
      assert.deepEqual(await main.version(), { ok: false, code: "not-installed", setting });
      assert.equal((await browser(new Request(`${ADDRESS}/return/openrouter?code=c`))).status, 503);
    }
  },

  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "a request this build does not know is refused by its first part found wrong": async (state) => {
    const { main, binding } = deployed(state);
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
    assert.deepEqual(await ask("call", JSON.stringify({ connection: NAME, route: "models" })), unknown("body"));
  },
});
