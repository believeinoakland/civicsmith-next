import assert from "node:assert/strict";
import { test } from "node:test";
import { type Agent, type AgentBinding, agent, agentConfiguration, type Held, type OneAsk } from "../contract.ts";

const HELD: Held = { run: "RUN-1", segment: "SEG-1", bearer: "bearer-1" };
const ASK: OneAsk = {
  call: "call-1",
  ai: { model: "m", adapter: { name: "openai-responses", settings: {} }, address: null, door: null, endUser: null },
  leave: { presents: { by: "built_in" }, connecting: 1, opening: null, mostWritten: 100, mostSearches: 0 },
  told: "Copy the page.",
  messages: [{ kind: "picture", bytes: new Uint8Array([1, 2, 255]), mediaType: "image/jpeg" }],
  answer: null,
};
const everyMethod = (client: Agent) =>
  Promise.all([client.version(), client.takeUp(HELD), client.drop("RUN-1"), client.askOnce(ASK)]);

const answering = (status: number, said: unknown) => {
  const heard: { url: string; method: string; body: unknown }[] = [];
  const binding: AgentBinding = {
    fetch: async (url, { method, body }) => {
      heard.push({ url, method, body: body === undefined ? null : JSON.parse(String(body)) });
      return { status, json: async () => (typeof said === "string" ? JSON.parse(said) : said) };
    },
  };
  return { heard, client: agent(binding) };
};

// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
test("a copy with no worker is told so by every method", async () => {
  for (const binding of [null, undefined])
    for (const answer of await everyMethod(agent(binding)))
      assert.deepEqual(answer, { ok: false, code: "worker_absent" });
});

test("no answer, the platform's in the worker's place, and one of another build are told apart, and nothing throws", async () => {
  const lost = agent({ fetch: () => Promise.reject(new Error("lost")) });
  for (const answer of await everyMethod(lost))
    assert.deepEqual(answer, { ok: false, code: "worker_unreachable", status: null });
  for (const said of ["<html>", { error: "x" }])
    for (const answer of await everyMethod(answering(503, said).client))
      assert.deepEqual(answer, { ok: false, code: "worker_unreachable", status: 503 });
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  for (const [status, said] of [
    [200, "<html>"],
    [200, { ok: true }],
    [404, { worker: "agent", ok: false, code: "request_unknown" }],
    [200, { worker: "agent", ok: false }],
  ] as const)
    for (const answer of await everyMethod(answering(status, said).client))
      assert.deepEqual(answer, { ok: false, code: "other_build" });
});

test("a run is taken up by its three parts and nothing else, and a picture crosses whole", async () => {
  const { heard, client } = answering(200, { worker: "agent", ok: true, more: 1 });
  assert.deepEqual(await client.takeUp({ ...HELD, other: 1 } as Held), { ok: true });
  assert.deepEqual(await client.drop("RUN-1"), { ok: true });
  assert.deepEqual(
    heard.map(({ body }) => body),
    [{ ...HELD }, { run: "RUN-1" }],
  );
  await client.askOnce(ASK);
  assert.deepEqual((heard[2]?.body as { messages: unknown }).messages, [
    { kind: "picture", bytes: "AQL/", mediaType: "image/jpeg" },
  ]);
});

// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
test("its configuration names the bindings it reads and keeps the platform's log of requests off", () => {
  assert.equal(agentConfiguration.invocationLogs, false);
  assert.equal(agentConfiguration.deskEntrypoint, "AssistantDesk");
});
