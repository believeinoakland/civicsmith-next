import assert from "node:assert/strict";
import { test } from "node:test";
import { TEST_ADAPTERS } from "../contract.ts";
import type { AdapterName } from "../src/adapters.ts";
import { aiTester } from "../src/client.ts";
import { sentWithKey } from "../src/keyed.ts";
import { FORM } from "./keyholder.ts";
import { KEY, PATHS, plain, provider } from "./provider.ts";
import { asked, CALLS, small, world } from "./world.ts";

const given = { ...asked("openai-chat"), own: small() };
/** Lets everything else have its turn, as a real pause does. */
const turn = () => new Promise<void>((resolve) => setImmediate(resolve));

// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
test("a key is bound before it is given to the one address the test's calls go to, and to how its form carries it", async () => {
  for (const { name } of TEST_ADAPTERS) {
    const { tester, keyholder, found } = world(provider(name as AdapterName));
    await tester.start({ ...asked(name), own: small() });
    const credential = name === "anthropic-messages" ? "x-api-key" : "bearer";
    assert.equal(keyholder.asked[0], `begin https://ai.provider.example/v1${PATHS[name as AdapterName]} ${credential}`);
    assert.equal((await found()).endedEarly, null);
  }
});

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("neither what starts a test, nor what its container sends, nor anything kept or found of it holds the key", async () => {
  const ai = provider("openai-chat");
  const { tester, found, stored, asOut } = world(ai);
  assert.deepEqual(await tester.start(given), { ok: true, value: FORM });
  const came = await found();
  assert.ok(ai.heard.length > 0 && ai.heard.every(({ headers }) => headers.authorization === `Bearer ${KEY}`));
  assert.equal(asOut.length, ai.heard.length);
  for (const held of [asOut, came, [...stored]]) assert.equal(JSON.stringify(held).includes(KEY), false);
  assert.ok(asOut.every(({ headers }) => !("authorization" in headers)));
});

test("a test waits for its key before it asks the AI anything, and what it waits costs nothing", async () => {
  let waits = 0;
  const ai = provider("openai-chat");
  const made = world(ai, {
    gives: false,
    pause: async () => {
      await turn();
      if (++waits === 20) {
        const state = await made.tester.read("AITEST-1");
        assert.ok(state?.state === "running");
        assert.deepEqual([state.spent.calls, ai.heard.length], [0, 0]);
        made.keyholder.give();
      }
    },
  });
  await made.tester.start(given);
  const { spent } = await made.found();
  assert.deepEqual([made.pauses.length, new Set(made.pauses)], [20, new Set([5_000])]);
  assert.deepEqual([spent.calls, spent.callsWithoutMoney], [ai.heard.length, 0]);
});

test("a test whose key is never given, or is destroyed while it runs, ends saying so", async () => {
  let waits = 0;
  const ai = provider("openai-chat");
  const never = world(ai, {
    gives: false,
    pause: async () => {
      await turn();
      if (++waits === 3) never.keyholder.tests.clear();
    },
  });
  await never.tester.start(given);
  const state = await never.over();
  assert.ok(state?.state === "failed");
  assert.deepEqual([state.because, state.spent.calls, ai.heard.length], ["key_absent", 0, 0]);

  const half = provider("openai-chat", (heard, call) => {
    // The first part is done, and the next has begun.
    if (call === 1 + CALLS) gone.keyholder.tests.clear();
    return plain(heard, call);
  });
  const gone = world(half);
  await gone.tester.start({ ...given, parts: ["case_account", "extract"] });
  assert.equal((await gone.found()).endedEarly, "key_absent");
});

test("a keyholder that does not answer is tried for minutes, and what may have been charged meanwhile is counted", async () => {
  const back = provider("openai-chat");
  let pauses = 0;
  const brief = world(back, {
    pause: async () => {
      if (++pauses === 3) brief.keyholder.isUp = true;
    },
  });
  await brief.tester.start(given);
  brief.keyholder.isUp = false;
  assert.equal((await brief.found()).endedEarly, null);

  const down = world(provider("openai-chat"), {
    gives: false,
    pause: async () => {
      down.keyholder.isUp = false;
    },
  });
  await down.tester.start(given);
  const state = await down.over();
  assert.ok(state?.state === "failed");
  assert.deepEqual([state.because, state.spent.calls, state.spent.callsWithoutMoney], ["keyholder_unreachable", 8, 8]);
});

test("a call the keyholder will not send is not tried again, and is not counted as charged", async () => {
  for (const code of ["address-refused", "test-malformed"] as const) {
    const made = world(provider("openai-chat"));
    made.keyholder.refuses = code;
    await made.tester.start(given);
    const state = await made.over();
    assert.ok(state?.state === "failed");
    assert.deepEqual([state.because, state.spent.calls, made.pauses], ["key_absent", 0, []]);
  }
  const ai = provider("openai-chat", (heard, call) => {
    long.keyholder.refuses = "body-too-large";
    return plain(heard, call);
  });
  const long = world(ai);
  await long.tester.start(given);
  const { spent, holds, endedEarly } = await long.found();
  assert.deepEqual([spent.calls, ai.heard.length, long.pauses, endedEarly], [1, 1, [], null]);
  assert.ok(holds?.runs.every(({ cut }) => cut === "too_long"));
});

test("a test that has ended is given no form and holds no key when it is started again", async () => {
  const isLost = { start: false };
  const made = world(provider("openai-chat"), { isLost: (path) => isLost.start && path === "/start" });
  await made.tester.start(given);
  await made.found();
  for (const lost of [false, true]) {
    isLost.start = lost;
    assert.deepEqual(await made.tester.start(given), { ok: true, value: null });
    assert.equal(made.keyholder.tests.size, 0);
  }
  assert.equal((await made.tester.read("AITEST-1"))?.state, "found");
});

test("the AI itself not answering is told as that, with the keyholder up", async () => {
  const made = world(provider("openai-chat", () => Promise.reject(new Error("refused"))));
  await made.tester.start(given);
  const state = await made.over();
  assert.ok(state?.state === "failed");
  assert.equal(state.because, "provider_unreachable");
});

// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
test("the keyholder is told that a test goes on, and has its key destroyed when it ends, is stopped or is lost", async () => {
  const waiting = () =>
    world(provider("openai-chat", (heard, call) => (call < 2 ? plain(heard, call) : new Promise(() => {}))));
  const done = world(provider("openai-chat"));
  await done.tester.start(given);
  await done.found();
  assert.equal(done.keyholder.tests.size, 0);

  const stopped = waiting();
  await stopped.tester.start(given);
  await turn();
  await stopped.tester.read("AITEST-1");
  assert.equal(stopped.keyholder.asked.at(-1), "goes on");
  assert.equal(stopped.keyholder.tests.size, 1);
  assert.equal(await stopped.tester.stop("AITEST-1"), true);
  assert.equal(stopped.keyholder.tests.size, 0);

  const lost = waiting();
  await lost.tester.start(given);
  await turn();
  lost.lose();
  lost.pass(26 * 60 * 60_000);
  await lost.alarm();
  assert.equal(lost.keyholder.tests.size, 0);
});

test("a stop destroys the key though the tester can't be reached", async () => {
  const ended: string[] = [];
  const keyholder = {
    beginTest: async () => ({ ok: true, lapsesAt: FORM.lapses, give: FORM.form }) as const,
    endTest: async (name: string) => {
      ended.push(name);
      return { ok: true } as const;
    },
  };
  const gone = aiTester({ fetch: () => Promise.reject(new Error("lost")) }, keyholder);
  assert.equal(await gone.stop("AITEST-1"), false);
  assert.deepEqual(ended, ["AITEST-1"]);
  // A start of which nothing is known leaves the key to be waited for, since the test may have begun.
  assert.deepEqual(await gone.start(given), { ok: false, code: "start_unknown" });
  assert.deepEqual(ended, ["AITEST-1"]);
});

test("without a keyholder no test under a key is started, and one without a key runs", async () => {
  const no = { ok: false, code: "key_route_unavailable" };
  const ai = provider("openai-chat");
  const none = world(ai, { keyholder: false });
  assert.deepEqual(await none.tester.start(given), no);
  assert.deepEqual([none.allowed, none.reached], [[], []]);
  assert.equal((await none.tester.version())?.keyholder, false);
  assert.deepEqual(await none.tester.start({ ...given, withKey: false }), { ok: true, value: null });
  await none.found();
  assert.equal(none.allowed[0]?.key, null);

  const down = world(ai);
  down.keyholder.isUp = false;
  assert.deepEqual(await down.tester.start(given), no);
  assert.deepEqual(down.allowed, []);
});

test("a tester of its own bound to no keyholder refuses the test, and the key is awaited no more", async () => {
  const made = world(provider("openai-chat"), { isBound: false });
  assert.deepEqual(await made.tester.start(given), { ok: false, code: "key_route_unavailable" });
  assert.equal(made.keyholder.tests.size, 0);
});

test("an address the keyholder will not bind a key to is refused, and a test begun again is given no second form", async () => {
  const says = (code: "address-not-public" | "test-taken") =>
    aiTester(
      { fetch: async () => ({ headers: { get: () => "ai-tester" }, json: async () => ({ ok: true }) }) },
      { beginTest: async () => ({ ok: false, code }), endTest: async () => ({ ok: true }) },
    ).start(given);
  assert.deepEqual(await says("address-not-public"), { ok: false, code: "address_refused" });
  assert.deepEqual(await says("test-taken"), { ok: true, value: null });
});

test("an AI can't pass its answer off as the keyholder's word", async () => {
  const answered = new Response("{}", { status: 503, headers: { "x-key-says": "absent", "retry-after": "1" } });
  const call = async () => ({ ok: true, response: answered }) as const;
  const response = await sentWithKey({ call }, "AITEST-1", new Request("https://ai.example/", { method: "POST" }));
  assert.deepEqual([response.status, response.headers.get("x-key-says")], [503, null]);
  assert.equal(response.headers.get("retry-after"), "1");
});
