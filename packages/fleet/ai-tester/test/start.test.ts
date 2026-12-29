import assert from "node:assert/strict";
import { test } from "node:test";
import { aiTester, type Started, type TestAsked } from "../contract.ts";
import { FORM } from "./keyholder.ts";
import { provider, refusal } from "./provider.ts";
import { AT_ONCE, asked, CALLS, PRICES, small, world } from "./world.ts";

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
  [
    "a name of a private network, with no key",
    "address_refused",
    { ...at("https://printer.local/v1"), withKey: false },
  ],
  ["a host that is a pattern of hosts", "address_refused", at("https://*.example/v1")],
  ["prices not known", "prices_unstated", priced({ known: false })],
  ["no price for what is written", "prices_unstated", priced({ known: true, value: [input] })],
  [
    "a price from some length on alone",
    "prices_unstated",
    priced({ known: true, value: [input, { ...output, aboveInput: 9 }] }),
  ],
  ["another currency's ceiling", "prices_unstated", { ...given, ceiling: { amount: "5", currency: "EUR" } }],
  [
    "a price of what no call is weighed by",
    "prices_unstated",
    priced({ known: true, value: [input, output, { ...input, metered: "request" }] }),
  ],
  ["a setting that multiplies what is written", "test_malformed", { ...given, own: small({ settings: { n: 8 } }) }],
  [
    "a setting that lifts the most written",
    "test_malformed",
    { ...given, own: small({ settings: { max_completion_tokens: 99_999 } }) },
  ],
  [
    "a setting that has the provider keep what is said",
    "test_malformed",
    { ...given, own: small({ settings: { store: true } }) },
  ],
  [
    "a setting that names another model",
    "test_malformed",
    { ...given, own: small({ settings: { model: "another" } }) },
  ],
  ["a ceiling of nothing", "test_malformed", { ...given, ceiling: { amount: "0.00", currency: "USD" } }],
  ["no part", "test_malformed", { ...given, parts: [] }],
  ["a part twice", "test_malformed", { ...given, parts: ["ask", "ask"] }],
  ["a part there is not", "test_malformed", { ...given, parts: ["cook"] }],
  ["a key in the place of whether there is one", "test_malformed", { ...given, withKey: "sk-made-up" }],
  ["an id that is a path", "test_malformed", { ...given, test: "../other" }],
  ["a secret that could be guessed", "test_malformed", { ...given, own: small({ secret: "short" }) }],
  ["nothing", "test_malformed", null],
];
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
for (const [says, code, wrong] of REFUSED)
  test(`${says} is refused before anything is started or sent`, async () => {
    const { tester, reached, allowed, keyholder } = world(provider("openai-chat"));
    assert.deepEqual(await tester.start(wrong as TestAsked), { ok: false, code });
    assert.deepEqual([reached, allowed, keyholder.asked], [[], [], []]);
    assert.equal(await tester.read("AITEST-1"), null);
  });

test("a copy without a tester, or whose tester has no container or does not take the test, says it is unavailable", async () => {
  const refused = { ok: false, code: "tester_unavailable" };
  const none = aiTester(null, null);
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
  // Nothing is left waiting for a key that no test would use.
  assert.deepEqual([bare.keyholder.tests.size, full.keyholder.tests.size], [0, 0]);
});

test("what is no answer of the tester's is not taken for one", async () => {
  const says = (body: unknown, by: string | null) =>
    aiTester({ fetch: async () => ({ headers: { get: () => by }, json: async () => body }) }, null);
  const found = { state: "found", found: { parts: {}, sealed: null } };
  assert.deepEqual(await says(found, "ai-tester").read("AITEST-1"), { state: "unreachable" });
  assert.deepEqual(await says({ state: "none" }, null).read("AITEST-1"), { state: "unreachable" });
  assert.deepEqual(await says({ ok: true }, null).start({ ...given, withKey: false }), {
    ok: false,
    code: "start_unknown",
  });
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
  assert.deepEqual(await tester.start({ ...given, own }), { ok: true, value: null });
  await settled();
  assert.equal(ai.heard.length, calls);
  const state = await tester.read("AITEST-1");
  assert.ok(state?.state === "running");
  // Three were answered, and the rest are under way, whose cost nobody knows yet.
  assert.deepEqual([state.partsDone, state.spent.calls, state.spent.callsWithoutMoney], [[], 3 + AT_ONCE, AT_ONCE]);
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
  // Those that were under way may have been charged.
  assert.equal(ai.heard.length, 3 + AT_ONCE);
  assert.deepEqual(
    [state.because, state.spent.calls, state.spent.callsWithoutMoney],
    ["stopped", 3 + AT_ONCE, AT_ONCE],
  );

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
  assert.deepEqual(
    [state.because, state.spent.calls, state.spent.callsWithoutMoney],
    ["tester_lost", 3 + AT_ONCE, AT_ONCE],
  );
  assert.equal(allowed.length, 1, "no other container is started for it");
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a container that takes what it is asked and never answers is waited for a minute, and given up after fifteen", async () => {
  const MINUTE = 60_000;
  const frozen = async () => {
    const made = world(held().ai);
    await made.tester.start({ ...given, own: small() });
    await settled();
    await made.tester.read("AITEST-1");
    made.freeze();
    /** What an asking comes to, once the minute it may take has passed. */
    const after = async <T>(asking: Promise<T>): Promise<T> => {
      await settled();
      made.pass(MINUTE);
      return asking;
    };
    return { ...made, after };
  };
  const one = await frozen();
  assert.equal((await one.after(one.tester.read("AITEST-1")))?.state, "running");
  one.pass(15 * MINUTE);
  const lost = await one.after(one.tester.read("AITEST-1"));
  assert.ok(lost?.state === "failed");
  // What it had asked by then stays charged, the calls under way at the most they could cost.
  const charged = [3 + AT_ONCE, AT_ONCE];
  assert.deepEqual([lost.because, lost.spent.calls, lost.spent.callsWithoutMoney], ["tester_lost", ...charged]);
  assert.equal(one.isUp(), false);

  const two = await frozen();
  await two.after(two.tester.stop("AITEST-1"));
  const stopped = await two.tester.read("AITEST-1");
  assert.ok(stopped?.state === "failed");
  assert.deepEqual([stopped.because, stopped.spent.calls, two.isUp()], ["stopped", charged[0], false]);
});

test("where the platform is about to stop the container, the test ends with what it has", async () => {
  const none = held();
  const early = world(none.ai);
  await early.tester.start({ ...given, own: small() });
  await settled();
  early.interrupt();
  const state = await early.over();
  // Neither asking had run to its end.
  assert.ok(state?.state === "failed");
  assert.equal(state.because, "interrupted");

  // One part is done, and the next is under way.
  const ai = provider("openai-chat", (_, call) => (call < 1 + CALLS ? { text: "{}" } : new Promise<never>(() => {})));
  const { tester, found, interrupt } = world(ai);
  await tester.start({ ...given, parts: ["case_account", "extract"], own: small() });
  await settled();
  interrupt();
  const { endedEarly, measure, parts } = await found();
  assert.equal(endedEarly, "interrupted");
  assert.equal(measure.parts.case_account?.unfinished, 0);
  assert.deepEqual([parts.extract.verdict, parts.extract.because], ["not_rated", "unfinished"]);
});

test("a test runs for a day at most, whatever is under way then", async () => {
  const time: { pass: (ms: number) => void } = { pass: () => {} };
  let calls = 0;
  // Busy for as long as it may be before it is given up, and slow each time, all through one part's askings.
  const made = world(
    provider("openai-chat", (_, call) => {
      if (call < 5) return { text: "{}" };
      time.pass(2 * 60_000);
      calls += 1;
      return calls % 8 === 0 ? { text: "{}" } : refusal(429, {}, { "retry-after": "300" });
    }),
  );
  time.pass = made.pass;
  const began = made.now();
  await made.tester.start({ ...given, parts: ["case_account", "ask"], own: small({ each: 10 }) });
  const { endedEarly, measure } = await made.found();
  assert.equal(endedEarly, "out_of_time");
  assert.ok((measure.parts.ask?.unfinished ?? 0) > 0);
  // Not a call later than the one that the day ended in.
  assert.ok(made.now() - began <= 24 * 60 * 60_000 + 4 * 5 * 60_000, String((made.now() - began) / 3_600_000));
});

test("a test stopped while its container starts asks nothing, and stays stopped with its key destroyed", async () => {
  for (const comes of [true, false]) {
    let up = (): void => {};
    const comesUp = new Promise<void>((resolve, reject) => {
      up = comes ? resolve : () => reject(new Error("no instance"));
    });
    const ai = provider("openai-chat");
    const { tester, reached, isUp, keyholder } = world(ai, { comesUp });
    const started = tester.start({ ...given, own: small() });
    await settled();
    assert.equal(await tester.stop("AITEST-1"), true);
    up();
    assert.deepEqual(await started, { ok: true, value: FORM });
    assert.equal(keyholder.tests.size, 0);
    await settled();
    const state = await tester.read("AITEST-1");
    assert.ok(state?.state === "failed");
    assert.deepEqual([state.because, state.spent.calls, reached, isUp()], ["stopped", 0, [], false]);
  }
});

test("a start whose answer is lost is asked after, and said to be unknown where that is lost too", async () => {
  const first = world(provider("openai-chat"), { isLost: (path) => path === "/start" });
  assert.deepEqual(await first.tester.start({ ...given, own: small() }), { ok: true, value: FORM });
  assert.equal((await first.over())?.state, "found");

  const both = world(provider("openai-chat"), { isLost: () => true });
  assert.deepEqual(await both.tester.start({ ...given, own: small() }), { ok: false, code: "start_unknown" });

  const never = world(provider("openai-chat"), {
    answers: () => new Response("", { status: 500 }),
    isLost: (path) => path === "/start",
  });
  assert.deepEqual(await never.tester.start(given), { ok: false, code: "tester_unavailable" });
});

test("what a test found is kept for 30 days, and then it and the hosts it reached are forgotten", async () => {
  const day = 24 * 60 * 60_000;
  const { tester, over, pass, alarm, stored, allowed } = world(provider("openai-chat"));
  await tester.start({ ...given, own: small() });
  assert.equal((await over())?.state, "found");
  for (const days of [2, 27.9]) {
    pass(days * day);
    await alarm();
    assert.equal((await tester.read("AITEST-1"))?.state, "found");
  }
  pass(day);
  await alarm();
  assert.equal(await tester.read("AITEST-1"), null);
  assert.deepEqual([stored.size, allowed.at(-1)], [0, null]);
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a test whose container is lost with nobody asking is ended, and forgotten in its turn", async () => {
  const day = 24 * 60 * 60_000;
  const { ai } = held();
  const { tester, lose, pass, alarm, stored } = world(ai);
  await tester.start({ ...given, own: small() });
  await settled();
  lose();
  pass(2 * day);
  await alarm();
  pass(29 * day);
  await alarm();
  assert.equal((await tester.read("AITEST-1"))?.state, "failed");
  pass(2 * day);
  await alarm();
  assert.equal(stored.size, 0);
});

test("a failure of the program's own ends every asking, and all that was sent is counted", async () => {
  const ai = provider("openai-chat", (_, call) =>
    call < 3 ? { text: "{}" } : call === 3 ? refusal(503, {}) : new Promise<never>(() => {}),
  );
  const { tester, over, broken } = world(ai, {
    pause: async () => {
      throw new Error("a fault");
    },
  });
  await tester.start({ ...given, parts: ["ask"], own: small() });
  const state = await over();
  assert.ok(state?.state === "failed");
  assert.equal(state.because, "tester_lost");
  // All were charged, or may have been, but the one refused.
  assert.equal(state.spent.calls, ai.heard.length - 1);
  assert.equal(broken.length, 1);
  const { length } = ai.heard;
  await settled();
  assert.equal(ai.heard.length, length);
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("it says which build answers, and what it was installed with", async () => {
  const seals = "x".repeat(42);
  const made = (resultsKey?: string) => world(provider("openai-chat"), resultsKey === undefined ? {} : { resultsKey });
  const said = { build: "build-3", container: true, keyholder: true, service: true };
  assert.deepEqual(await made().tester.version(), { ...said, seals: "no_results_key" });
  assert.deepEqual(await made(seals).tester.version(), { ...said, seals: "results_key_malformed" });
  assert.deepEqual(await made(`${seals}A`).tester.version(), { ...said, seals: "ready" });
});
