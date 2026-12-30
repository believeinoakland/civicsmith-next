import assert from "node:assert/strict";
import { test } from "node:test";
import type { TestAsked } from "../contract.ts";
import { plain, provider } from "./provider.ts";
import { asked, CALLS, only, small, world } from "./world.ts";

const usd = (amount: string) => ({ amount, currency: "USD" });

/** Asks with a ceiling, of an AI that charges for the most it was let write. */
async function under(amount: string, over: Partial<TestAsked> = {}) {
  const charged = { calls: 0, micros: 0 };
  const ai = provider("openai-chat", (heard, call) => {
    const input = Math.ceil(JSON.stringify(heard.body.messages).length / 2);
    charged.calls += 1;
    charged.micros += input * 2 + heard.most * 10;
    return { ...plain(heard, call), input, output: heard.most };
  });
  const { tester, over: ended } = world(ai);
  await tester.start({ ...asked(ai.form, only("case_account", "ask")), withKey: false, ceiling: usd(amount), ...over });
  const state = await ended();
  return { state, charged };
}

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
test("a test stops before its spending passes the ceiling, however dear each answer, and says what it spent", async () => {
  const { state, charged } = await under("3");
  assert.ok(state?.state === "found");
  const { spent, endedEarly, measure } = state.found;
  assert.equal(endedEarly, "ceiling");
  assert.ok(charged.micros <= 3_000_000, String(charged.micros));
  // It goes on while there is room for one more call at the most it may cost.
  assert.ok(charged.micros > 2_500_000, String(charged.micros));
  assert.deepEqual(spent.money, [usd(String(charged.micros / 1_000_000))]);
  assert.deepEqual([spent.calls, spent.callsWithoutMoney, spent.callsWithoutTokens], [charged.calls, 0, 0]);
  // What was not asked is said to be unfinished, so that nothing is judged by a part of it.
  assert.ok((measure.parts.ask?.unfinished ?? 0) > 0);
  assert.equal(state.found.parts.ask.because, "unfinished");
});

test("a ceiling below the first call's most asks nothing and spends nothing", async () => {
  const { state, charged } = await under("0.01");
  assert.deepEqual(state, {
    state: "failed",
    because: "ceiling",
    spent: { calls: 0, tokens: 0, callsWithoutTokens: 0, money: [], callsWithoutMoney: 0 },
    disclosure: null,
  });
  assert.equal(charged.calls, 0);
});

test("calls whose cost is not stated count against the ceiling at the most they may have cost", async () => {
  const ai = provider("openai-chat", () => ({ text: "{}", uncounted: true }));
  const { tester, over } = world(ai);
  await tester.start({ ...asked(ai.form), withKey: false, ceiling: usd("1") });
  const state = await over();
  assert.ok(state?.state === "found");
  // Each may have cost 16,384 tokens written at 10 dollars a million, and what was sent: six fit in a dollar at most.
  assert.ok(ai.heard.length <= 6 && ai.heard.length >= 4, String(ai.heard.length));
  assert.equal(state.found.endedEarly, "ceiling");
});

test("a use of nothing stated for an answer that says something is not believed, and counts at the most", async () => {
  const ai = provider("openai-chat", () => ({ text: "{}", input: 0, output: 0 }));
  const { tester, over } = world(ai);
  await tester.start({ ...asked(ai.form), withKey: false, ceiling: usd("1") });
  const state = await over();
  assert.ok(state?.state === "found");
  assert.equal(state.found.endedEarly, "ceiling");
  const { calls, callsWithoutMoney, callsWithoutTokens } = state.found.spent;
  assert.deepEqual([callsWithoutMoney, callsWithoutTokens], [calls, calls]);
  const [first] = state.found.holds?.runs[0]?.replies ?? [];
  assert.deepEqual([first?.input, first?.output], [null, null]);
});

test("nor is a use of nothing stated for an answer cut at its length, which wrote all it was let", async () => {
  const ai = provider("openai-chat", () => ({ stopped: "length", output: 0 }));
  const { tester, over } = world(ai);
  await tester.start({ ...asked(ai.form), withKey: false, ceiling: usd("1") });
  const state = await over();
  assert.ok(state?.state === "found");
  assert.equal(state.found.endedEarly, "ceiling");
  assert.equal(state.found.spent.callsWithoutMoney, state.found.spent.calls);
});

test("a call is priced by its length, by what was cached, and by the price stated for each", async () => {
  const ai = provider("openai-chat", () => ({ text: "{}", input: 300_000, cached: 100_000, output: 10 }));
  const { tester, found } = world(ai);
  const given = asked(ai.form);
  const line = (metered: string, amount: string, aboveInput: number | null) => ({
    metered,
    units: 1_000_000,
    price: usd(amount),
    aboveInput,
  });
  const value = [
    line("input", "2", null),
    line("input", "4", 272_000),
    line("cache_read", "0.2", null),
    line("output", "10", null),
    line("search", "99", null),
  ];
  await tester.start({ ...given, withKey: false, ai: { ...given.ai, prices: { known: true, value } }, own: small() });
  const { spent } = await found();
  // 200,000 at 4 dollars a million, 100,000 at 20 cents, and 10 at 10 dollars, in each call.
  assert.deepEqual(spent, {
    calls: CALLS,
    tokens: CALLS * 300_010,
    callsWithoutTokens: 0,
    money: [usd(String((CALLS * 8201) / 10_000))],
    callsWithoutMoney: 0,
  });
});

test("what a provider wrote to a cache for long is priced by its own price, that of long text too, and else as any write", async () => {
  const line = (metered: string, amount: string, aboveInput: number | null) => ({
    metered,
    units: 1_000_000,
    price: usd(amount),
    aboveInput,
  });
  const others = [
    line("input", "2", null),
    line("input", "4", 272_000),
    line("cache_write", "2.5", null),
    line("cache_write", "5", 272_000),
    line("output", "10", null),
  ];
  const own = [line("cache_write_long", "4", null), line("cache_write_long", "8", 272_000)];
  // Of what was sent, 50,000 was written as is usual, 100,000 for long, and the rest not at all; 10 came back.
  for (const [input, value, tenThousandths] of [
    [200_000, [...others, ...own], 1_000 + 1_250 + 4_000 + 1],
    [300_000, [...others, ...own], 6_000 + 2_500 + 8_000 + 1],
    [200_000, others, 1_000 + 1_250 + 2_500 + 1],
  ] as const) {
    const ai = provider("anthropic-messages", () => ({ text: "{}", input, written: [50_000, 100_000], output: 10 }));
    const { tester, found } = world(ai);
    const given = asked(ai.form);
    await tester.start({ ...given, withKey: false, ai: { ...given.ai, prices: { known: true, value } }, own: small() });
    const { spent } = await found();
    assert.deepEqual([spent.calls, spent.tokens], [CALLS, CALLS * (input + 10)]);
    assert.deepEqual(spent.money, [usd(String((CALLS * tenThousandths) / 10_000))]);
  }
});

test("an AI stated to cost nothing is tested under any ceiling", async () => {
  const ai = provider("openai-chat");
  const { tester, found } = world(ai);
  const given = asked(ai.form);
  const free = (metered: string) => ({ metered, units: 1, price: usd("0"), aboveInput: null });
  const prices = { known: true, value: [free("input"), free("output")] } as const;
  await tester.start({ ...given, ai: { ...given.ai, prices }, ceiling: usd("0.01"), own: small() });
  const { spent, endedEarly } = await found();
  assert.equal(endedEarly, null);
  assert.deepEqual(spent.money, [usd("0")]);
});
