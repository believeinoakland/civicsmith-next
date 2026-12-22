import assert from "node:assert/strict";
import { test } from "node:test";
import { aiTester, type Started, type TestAsked } from "../contract.ts";
import { provider } from "./provider.ts";
import { asked, PRICES, small, world } from "./world.ts";

const given = asked("openai-chat");
const at = (address: string): TestAsked => ({ ...given, ai: { ...given.ai, address } });
const priced = (value: unknown): TestAsked => ({ ...given, ai: { ...given.ai, prices: value } }) as TestAsked;
const [input, output] = PRICES;

type Code = Extract<Started, { ok: false }>["code"];
const REFUSED: readonly (readonly [says: string, code: Code, given: unknown])[] = [
  ["an adapter it has not", "adapter_unknown", { ...given, ai: { ...given.ai, adapter: "telegraph" } }],
  ["an address without https", "address_refused", at("http://ai.provider.example/v1")],
  ["an address with a sign-in", "address_refused", at("https://me:secret@ai.provider.example/")],
  ["an address of numbers", "address_refused", at("https://10.0.0.7/v1")],
  ["the machine itself", "address_refused", at("https://localhost/v1")],
  ["a host that is a pattern of hosts", "address_refused", at("https://*.example/v1")],
  ["prices not known", "prices_unstated", priced({ known: false })],
  ["no price for what is written", "prices_unstated", priced({ known: true, value: [input] })],
  [
    "a price from some length on alone",
    "prices_unstated",
    priced({ known: true, value: [input, { ...output, aboveInput: 9 }] }),
  ],
  ["another currency's ceiling", "prices_unstated", { ...given, ceiling: { amount: "5", currency: "EUR" } }],
  ["a ceiling of nothing", "test_malformed", { ...given, ceiling: { amount: "0.00", currency: "USD" } }],
  ["no part", "test_malformed", { ...given, parts: [] }],
  ["a part twice", "test_malformed", { ...given, parts: ["ask", "ask"] }],
  ["a part there is not", "test_malformed", { ...given, parts: ["cook"] }],
  ["a key with a line's end", "test_malformed", { ...given, key: "sk-one\r\nx: y" }],
  ["an id that is a path", "test_malformed", { ...given, test: "../other" }],
  ["a secret that could be guessed", "test_malformed", { ...given, own: small({ secret: "short" }) }],
  ["nothing", "test_malformed", null],
];
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
for (const [says, code, wrong] of REFUSED)
  test(`${says} is refused before anything is started or sent`, async () => {
    const { tester, reached, allowed } = world(provider("openai-chat"));
    assert.deepEqual(await tester.start(wrong as TestAsked), { ok: false, code });
    assert.deepEqual([reached, allowed], [[], []]);
    assert.equal(await tester.read("AITEST-1"), null);
  });

test("a copy without a tester, or whose tester has no container or does not take the test, says it is unavailable", async () => {
  const refused = { ok: false, code: "tester_unavailable" };
  const none = aiTester(null);
  assert.deepEqual(await none.start(given), refused);
  assert.deepEqual(await none.read("AITEST-1"), { state: "unreachable" });
  assert.deepEqual([await none.stop("AITEST-1"), await none.version()], [false, null]);

  const bare = world(provider("openai-chat"), { container: false });
  assert.deepEqual(await bare.tester.start(given), refused);
  assert.equal(await bare.tester.read("AITEST-1"), null);

  const full = world(provider("openai-chat"), { answers: () => new Response("no instance", { status: 503 }) });
  assert.deepEqual(await full.tester.start(given), refused);
  assert.equal(await full.tester.read("AITEST-1"), null);
  assert.equal(full.stored.size, 0);
});

test("what is no answer of the tester's is not taken for one", async () => {
  const says = (body: unknown, by: string | null) =>
    aiTester({ fetch: async () => ({ headers: { get: () => by }, json: async () => body }) });
  const found = { state: "found", found: { parts: {}, sealed: null } };
  assert.deepEqual(await says(found, "ai-tester").read("AITEST-1"), { state: "unreachable" });
  assert.deepEqual(await says({ state: "none" }, null).read("AITEST-1"), { state: "unreachable" });
  assert.deepEqual(await says({ ok: true }, null).start(given), { ok: false, code: "tester_unavailable" });
  assert.equal(await says({ build: 7 }, "ai-tester").version(), null);
});

/** An AI that answers only once it is let. */
function held() {
  let go = (): void => {};
  const gate = new Promise<void>((resolve) => {
    go = resolve;
  });
  const ai = provider("openai-chat", async (_, call) => {
    if (call > 2) await gate;
    return { text: "{}" };
  });
  return { ai, go };
}
const settled = () => new Promise((resolve) => setTimeout(resolve, 20));

// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
test("a running test says how far it is, and started again it is the same one", async () => {
  const { ai, go } = held();
  const { tester, found } = world(ai);
  const own = small();
  await tester.start({ ...given, parts: ["case_account", "extract"], own });
  await settled();
  const calls = ai.heard.length;
  assert.deepEqual(await tester.start({ ...given, own }), { ok: true, value: true });
  await settled();
  assert.equal(ai.heard.length, calls);
  const state = await tester.read("AITEST-1");
  assert.ok(state?.state === "running");
  assert.deepEqual([state.partsDone, state.spent.calls], [[], 3]);
  go();
  await found();
  assert.equal((await tester.read("AITEST-1"))?.state, "found");
});

test("a stopped test ends with what it had spent, and one that ended keeps what it found", async () => {
  const { ai } = held();
  const { tester } = world(ai);
  await tester.start({ ...given, own: small() });
  await settled();
  assert.equal(await tester.stop("AITEST-1"), true);
  const state = await tester.read("AITEST-1");
  assert.ok(state?.state === "failed");
  assert.deepEqual([state.because, state.spent.calls], ["stopped", 3]);

  const done = world(provider("openai-chat"));
  await done.tester.start({ ...given, own: small() });
  await done.found();
  await done.tester.stop("AITEST-1");
  assert.equal((await done.tester.read("AITEST-1"))?.state, "found");
  assert.equal(await done.tester.stop("AITEST-9"), true);
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a test whose container is lost is over, with what it was last known to have spent", async () => {
  const { ai } = held();
  const { tester, lose, allowed } = world(ai);
  await tester.start({ ...given, own: small() });
  await settled();
  await tester.read("AITEST-1");
  lose();
  const state = await tester.read("AITEST-1");
  assert.ok(state?.state === "failed");
  assert.deepEqual([state.because, state.spent.calls], ["tester_lost", 3]);
  assert.equal(allowed.length, 1, "no other container is started for it");
});

test("where the platform is about to stop the container, the test ends with what it has", async () => {
  const { ai } = held();
  const { tester, found, interrupt } = world(ai);
  await tester.start({ ...given, own: small() });
  await settled();
  interrupt();
  const done = await found().catch((error: Error) => error.message);
  // Neither asking had run to its end.
  assert.match(String(done), /"because":"interrupted"/);
});

test("a test that has run for a day ends there", async () => {
  const slow: { pass: (ms: number) => void } = { pass: () => {} };
  const made = world(
    provider("openai-chat", () => {
      slow.pass(3 * 60 * 60_000);
      return { text: "{}" };
    }),
  );
  slow.pass = made.pass;
  await made.tester.start({ ...given, parts: ["case_account", "extract", "ask"], own: small() });
  const { endedEarly, measure } = await made.found();
  assert.equal(endedEarly, "out_of_time");
  assert.deepEqual([(measure.parts.ask?.unfinished ?? 0) > 0, measure.parts.extract], [true, undefined]);
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("it says which build answers, and what it was installed with", async () => {
  const seals = "x".repeat(42);
  const made = (resultsKey?: string) => world(provider("openai-chat"), resultsKey === undefined ? {} : { resultsKey });
  const said = { build: "build-3", container: true, service: true };
  assert.deepEqual(await made().tester.version(), { ...said, seals: "no_results_key" });
  assert.deepEqual(await made(seals).tester.version(), { ...said, seals: "results_key_malformed" });
  assert.deepEqual(await made(`${seals}A`).tester.version(), { ...said, seals: "ready" });
});
