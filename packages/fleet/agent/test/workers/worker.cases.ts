// The Worker's own entry, over objects of the class it exports, each with a case object's storage.

import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ADAPTERS, type AgentBinding, agent, answerDesk, CALL_MINUTES, type OneAsk } from "../../contract.ts";
import { Claim } from "../../src/worker/claim.ts";
import worker, { type Env, Stretch } from "../../src/worker/worker.ts";
import { AI, DONE, desk, gateway, HELD, LEAVE, only, order, says } from "./world.ts";

/** The Worker over one object, whichever is named; the names are remembered. */
function installed(state: DurableObjectState, more: Partial<Env> & Record<string, unknown> = {}) {
  const names: string[] = [];
  const env: Record<string, unknown> = { ...more };
  const object = new Stretch(state, env as Env);
  env.STRETCHES = {
    idFromName: (name: string) => name,
    get: (name: string) => {
      names.push(name);
      return object;
    },
  };
  const binding: AgentBinding = {
    fetch: (url, init) => worker.fetch(new Request(url, init) as Parameters<typeof worker.fetch>[0], env as Env),
  };
  return { client: agent(binding), binding, names, object };
}
const ASK: OneAsk = {
  call: "call-1",
  ai: AI,
  leave: LEAVE,
  told: "TOLD",
  messages: [{ kind: "picture", bytes: new Uint8Array([1, 2, 255]), mediaType: "image/jpeg" }],
  answer: null,
};

export const Cases = casesObject({
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "it says which build it is, its adapters and what it is bound to": async (state) => {
    const bare = await installed(state).client.version();
    assert.deepEqual(bare, {
      ok: true,
      build: null,
      adapters: ADAPTERS.map(({ name, version }) => ({ name, version })),
      bound: { desk: false, gateway: false, keyholder: false, federated: [], references: [] },
    });
    const fetcher = { fetch: async () => new Response(null) };
    const whole = await installed(state, {
      VERSION: "build-1",
      DESK: fetcher,
      AI: gateway(() => ({})).ai,
      GATEWAY_ID: "team",
      KEYHOLDER: fetcher as unknown as NonNullable<Env["KEYHOLDER"]>,
      ACCOUNTS: '{"TEAM":{"by":"federated"},"VAULT":{"by":"reference"},"GONE":{"by":"reference"}}',
      TEAM: fetcher,
      VAULT: fetcher,
    }).client.version();
    assert.ok(whole.ok);
    assert.equal(whole.build, "build-1");
    assert.deepEqual(whole.bound, {
      desk: true,
      gateway: true,
      keyholder: true,
      federated: ["TEAM"],
      references: ["VAULT"],
    });
  },

  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  "a run taken up is answered at once, walked in an object of its own by its alarm, and dropped there": async (
    state,
  ) => {
    const { ai, heard } = gateway(() => says(DONE));
    const { as, asked } = desk([order({ tools: [] })]);
    const DESK: NonNullable<Env["DESK"]> = { fetch: (url, init) => answerDesk(as, new Request(url, init)) };
    const { client, names, object } = installed(state, { DESK, AI: ai, GATEWAY_ID: "team" });
    assert.deepEqual(await client.takeUp(HELD), { ok: true });
    assert.equal(asked.length, 0);
    await object.alarm();
    assert.deepEqual([heard.length, only(asked, "next").length], [1, 2]);
    assert.deepEqual(await client.drop("RUN-1"), { ok: true });
    assert.deepEqual(names, ["run:RUN-1", "run:RUN-1"]);
  },

  "a question asked once crosses whole, its picture too, and is answered from an object of its own": async (state) => {
    const { ai, heard } = gateway(() => says("Hello."));
    const { client, names } = installed(state, { AI: ai, GATEWAY_ID: "team" });
    const came = await client.askOnce(ASK);
    assert.ok(came.ok);
    assert.deepEqual(came.answer, { text: "Hello.", stopped: "finished", model: "model-1" });
    assert.ok(JSON.stringify(heard[0]?.body).includes("data:image/jpeg;base64,AQL/"));
    assert.deepEqual(await client.askOnce(ASK), came);
    assert.deepEqual([heard.length, names], [1, ["once:call-1", "once:call-1"]]);
  },

  "a request it does not know, or that is in no form it takes, is said to be that and does nothing": async (state) => {
    const { binding, names, client } = installed(state);
    for (const [path, body] of [
      ["/elsewhere", "{}"],
      ["/take-up", "{"],
      ["/take-up", JSON.stringify({ ...HELD, bearer: "" })],
      ["/drop", "{}"],
      ["/ask-once", JSON.stringify({ ...ASK, leave: null })],
    ] as const) {
      const answer = await binding.fetch(`https://agent${path}`, { method: "POST", body });
      assert.deepEqual(
        [answer.status, await answer.json()],
        [404, { worker: "agent", ok: false, code: "request_unknown" }],
      );
    }
    // With no desk to ask, no run is taken up.
    assert.deepEqual(await client.takeUp(HELD), { ok: false, code: "other_build" });
    assert.deepEqual(names, []);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a claim on a sign-in lapses by itself, later than any call may last, and not before": async (state) => {
    // Ahead of the platform's own clock, which sets no alarm in the past.
    const clock = { ms: Date.UTC(2100, 0) };
    const claim = () => new Claim({ storage: state.storage, now: () => clock.ms });
    assert.equal(await claim().take("a"), true);
    clock.ms += CALL_MINUTES * 60_000;
    // By a program woken again, too.
    assert.equal(await claim().take("b"), false);
    const until = await claim().tend();
    assert.ok(until !== null && until > clock.ms);
    assert.equal(await state.storage.getAlarm(), until);
    clock.ms = until;
    assert.equal(await claim().take("b"), true);
    // The one whose time is over can't let go of what another holds.
    await claim().letGo("a");
    assert.equal(await claim().take("c"), false);
    clock.ms = (await claim().tend()) ?? 0;
    assert.equal(await claim().tend(), null);
    assert.equal((await state.storage.list()).size, 0);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a sign-in is held by one call at a time, and is free once that call lets it go": async (state) => {
    const { object } = installed(state);
    assert.equal(await object.claim("a"), true);
    assert.equal(await object.claim("a"), true);
    assert.equal(await object.claim("b"), false);
    await object.release("b");
    assert.equal(await object.claim("b"), false);
    await object.release("a");
    assert.equal(await object.claim("b"), true);
  },
});
