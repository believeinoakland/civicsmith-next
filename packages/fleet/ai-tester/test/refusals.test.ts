import assert from "node:assert/strict";
import { test } from "node:test";
import type { TestFailed } from "../contract.ts";
import type { AdapterName } from "../src/adapters.ts";
import { type Behaves, KEY, plain, provider, refusal } from "./provider.ts";
import { asked, only, small, world } from "./world.ts";

/** Runs a test of a few items against an AI. */
function trying(behaves: Behaves, form: AdapterName = "openai-chat", ...parts: Parameters<typeof only>) {
  const ai = provider(form, behaves);
  const made = world(ai);
  const start = made.tester.start({
    ...asked(form, only(...(parts.length === 0 ? (["case_account"] as const) : parts))),
    own: small(),
  });
  const over = () => start.then(() => made.over());
  const found = () => start.then(() => made.found());
  return { ...made, heard: ai.heard, over, found };
}

const ENDS: readonly (readonly [
  says: string,
  form: AdapterName,
  status: number,
  error: object,
  because: TestFailed,
])[] = [
  [
    "a key not taken",
    "openai-responses",
    401,
    { code: "invalid_api_key", message: "Incorrect API key" },
    "key_refused",
  ],
  ["a key not for this", "anthropic-messages", 403, { type: "permission_error", message: "No" }, "key_refused"],
  ["no credit", "openai-responses", 429, { code: "insufficient_quota", message: "You exceeded" }, "credit_spent"],
  ["no credit, in words", "anthropic-messages", 400, { message: "Your credit balance is too low" }, "credit_spent"],
  ["payment due", "openai-chat", 402, {}, "credit_spent"],
  ["no such model", "openai-chat", 404, { message: "The model `m` does not exist" }, "model_unknown"],
  ["no such model, as a bad request", "openai-chat", 400, { code: "model_not_found", message: "m" }, "model_unknown"],
  ["a form not taken", "openai-chat", 400, { message: "Unrecognized request argument" }, "form_refused"],
];
for (const [says, form, status, error, because] of ENDS)
  test(`${says} ends the test at once, with nothing spent`, async () => {
    const { over, heard, pauses } = trying(() => refusal(status, error as Record<string, unknown>), form);
    const state = await over();
    assert.ok(state?.state === "failed", JSON.stringify(state));
    assert.deepEqual([state.because, state.spent.calls], [because, 0]);
    assert.ok(heard.length <= 6, String(heard.length));
    assert.deepEqual(pauses, []);
  });

test("a redirect is not followed, so the key goes to the address given alone", async () => {
  const moved = new Map([["location", "https://elsewhere.example/"]]);
  const { over, reached } = trying(() => new Response(null, { status: 307, headers: Object.fromEntries(moved) }));
  const state = await over();
  assert.ok(state?.state === "failed" && state.because === "model_unknown");
  assert.equal(
    reached.some((url) => url.includes("elsewhere")),
    false,
  );
});

test("a busy AI is waited for as long as it asks, and what it then answers counts as any answer", async () => {
  const times = [
    refusal(429, {}, { "retry-after": "7" }),
    refusal(429, { message: "check your billing" }),
    refusal(503, {}),
  ];
  const { found, pauses } = trying((heard, call) => times[call] ?? plain(heard, call));
  const { measure, endedEarly, spent } = await found();
  assert.deepEqual([measure.parts.case_account?.unfinished, endedEarly], [0, null]);
  assert.deepEqual(pauses, [7_000, 4_000, 8_000]);
  // Nothing is charged for a refusal: the disclosure, and two askings of two calls.
  assert.equal(spent.calls, 5);
});

test("an AI that never answers is given up, and that is never its failure at the work", async () => {
  const { over } = trying(() => refusal(500, {}));
  const state = await over();
  assert.ok(state?.state === "failed");
  assert.equal(state.because, "provider_unreachable");
});

test("an asking the AI was not reached for is made once more at the end of its part", async () => {
  let down = 0;
  const { found } = trying((heard, call) => (call > 0 && down++ < 8 ? refusal(503, {}) : plain(heard, call)));
  const { measure } = await found();
  assert.deepEqual([measure.parts.case_account?.asked, measure.parts.case_account?.unfinished], [2, 0]);
});

test("one that falls silent part way leaves what it answered, and the rest unfinished", async () => {
  const { found } = trying(
    (heard, call) => (call < 5 ? plain(heard, call) : refusal(503, {})),
    "openai-chat",
    "case_account",
    "explain_rule",
  );
  const { measure, parts, endedEarly } = await found();
  assert.equal(endedEarly, "provider_unreachable");
  assert.equal(measure.parts.case_account?.unfinished, 0);
  assert.ok((measure.parts.explain_rule?.unfinished ?? 0) > 0);
  assert.deepEqual([parts.explain_rule.verdict, parts.explain_rule.because], ["not_rated", "unfinished"]);
});

test("a call broken off, or an answer that cannot be read, may have been charged and is counted so", async () => {
  const broken = [
    () => new Response("<html>", { status: 200 }),
    () => {
      throw new Error("terminated");
    },
    () => {
      throw new TypeError("fetch failed", { cause: { code: "ECONNREFUSED" } });
    },
  ];
  const { found } = trying((heard, call) => broken[call]?.() ?? plain(heard, call));
  const { spent } = await found();
  assert.deepEqual([spent.calls, spent.callsWithoutMoney, spent.callsWithoutTokens], [7, 2, 2]);
});

test("a text too long for the AI is its own failure, once room to write is given up for it", async () => {
  const long = refusal(400, { code: "context_length_exceeded", message: "maximum context length" });
  const { found, heard } = trying((one, call) =>
    call === 0 ? { text: "" } : one.most > 2048 ? long.clone() : long.clone(),
  );
  const { holds, measure } = await found();
  assert.deepEqual(
    holds?.runs.map(({ cut }) => cut),
    ["too_long", "too_long"],
  );
  assert.equal(measure.parts.case_account?.unfinished, 0);
  assert.deepEqual([...new Set(heard.slice(1).map(({ most }) => most))], [16_384, 8_192, 4_096, 2_048]);

  const fits = trying((one, call) => (call === 0 || one.most <= 4096 ? plain(one, call) : long.clone()));
  assert.deepEqual(
    (await fits.found()).holds?.runs.map(({ cut }) => cut),
    [null, null],
  );
});

test("an AI that writes less at most is let less, for the rest of the test", async () => {
  const less = { message: "max_tokens is too large: 16384. This model supports at most 4096 completion tokens" };
  const { found, heard } = trying((one, call) => (one.most > 4096 ? refusal(400, less) : plain(one, call)));
  assert.equal((await found()).endedEarly, null);
  assert.deepEqual(heard.map(({ most }) => most).slice(0, 4), [16_384, 8_192, 4_096, 4_096]);
  assert.ok(heard.slice(3).every(({ most }) => most === 4_096));
});

test("an AI that takes no pictures is not judged on them, and the other parts go on", async () => {
  const { found } = trying(
    (heard, call) =>
      heard.pictures > 0 ? refusal(400, { message: "This model takes no images" }) : plain(heard, call),
    "openai-chat",
    "transcribe",
    "case_account",
  );
  const { parts, measure, holds } = await found();
  assert.equal(parts.transcribe.verdict, "not_tested");
  assert.deepEqual([holds?.leftOut, Object.keys(measure.parts)], [["transcribe"], ["case_account"]]);
});

test("what a provider's own filter stops is the AI's refusal", async () => {
  const { found } = trying((heard, call) =>
    call === 1 ? refusal(400, { code: "content_filter", message: "filtered" }) : plain(heard, call),
  );
  const { holds, measure } = await found();
  assert.equal(holds?.runs[0]?.replies[0]?.stopped, "refused");
  assert.equal(measure.parts.case_account?.unfinished, 0);
});

test("an answer past what any item asks for is cut, so that no AI can keep its results from being sent", async () => {
  const deep = JSON.parse(`${"[".repeat(40)}${"]".repeat(40)}`);
  const { found } = trying(
    (heard, call) =>
      call === 0
        ? { text: "" }
        : heard.results === 0 && heard.tools.length > 0
          ? { calls: [["read", deep]] }
          : { text: "x".repeat(500_000) },
    "openai-responses",
    "explore",
  );
  const { holds } = await found();
  assert.deepEqual(
    [
      holds?.runs[0]?.replies[0]?.calls[0]?.takes,
      holds?.runs[0]?.replies[1]?.text.length,
      holds?.runs[0]?.replies[1]?.stopped,
    ],
    [null, 20_000, "length"],
  );
});

test("a key too short to be a secret, as a server that asks for none is given, changes nothing in an answer", async () => {
  const ai = provider("openai-chat", () => ({ text: "none of them" }));
  const { tester, found } = world(ai);
  await tester.start({ ...asked(ai.form), key: "none", own: small() });
  assert.equal((await found()).holds?.runs[0]?.replies[0]?.text, "none of them");
});

test("a provider's words about a refusal, which may repeat the key, are nowhere", async () => {
  const { over, stored } = trying(() => refusal(401, { message: `Incorrect API key provided: ${KEY}` }));
  assert.equal(JSON.stringify([await over(), [...stored]]).includes(KEY), false);
});
