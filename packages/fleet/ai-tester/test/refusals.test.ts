import assert from "node:assert/strict";
import { test } from "node:test";
import type { TestFailed } from "../contract.ts";
import type { AdapterName } from "../src/adapters.ts";
import { type Behaves, KEY, plain, provider, refusal } from "./provider.ts";
import { ACCOUNTS, AT_ONCE, asked, CALLS, only, small, world } from "./world.ts";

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
  ["no credit, by a code in digits", "openai-chat", 429, { code: "1113", message: "Please recharge" }, "credit_spent"],
  ["a key not taken, by a code in digits", "openai-chat", 429, { code: "1309", message: "Renew" }, "key_refused"],
  ["a key not taken, as a bad request", "openai-chat", 400, { message: "API key not valid." }, "key_refused"],
  ["no such model any more", "openai-chat", 410, { message: "Gone" }, "model_unknown"],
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

test("a refusal that comes as an answer, or in a list, is known for what it is", async () => {
  const cases: readonly (readonly [status: number, body: unknown, because: TestFailed])[] = [
    [200, { choices: null, base_resp: { status_code: 1008, status_msg: "insufficient balance" } }, "credit_spent"],
    [200, { choices: null, base_resp: { status_code: 2049, status_msg: "invalid api key" } }, "key_refused"],
    [400, [{ error: { code: 400, message: "API key not valid. Please pass a valid API key." } }], "key_refused"],
  ];
  for (const [status, body, because] of cases) {
    const { over, pauses } = trying(() => Response.json(body, { status }));
    const state = await over();
    assert.ok(state?.state === "failed", JSON.stringify(state));
    assert.deepEqual([state.because, pauses], [because, []]);
  }
});

test("a code does not make a refusal of the form a busy server, nor a busy server one without the model", async () => {
  const odd = trying(() => refusal(400, { type: "api_error", message: "Unrecognized request argument" }));
  const refused = await odd.over();
  assert.ok(refused?.state === "failed" && refused.because === "form_refused");
  assert.deepEqual(odd.pauses, []);
  const down = trying((heard, call) =>
    call === 0 ? refusal(503, { code: "model_not_found", message: "No channel" }) : plain(heard, call),
  );
  assert.equal((await down.found()).endedEarly, null);
});

test("a provider that is busy and says to wait no time is waited for all the same", async () => {
  const { over, pauses } = trying(() => refusal(429, {}, { "retry-after": "0" }));
  await over();
  assert.ok(
    pauses.every((ms) => ms >= 2_000),
    String(pauses),
  );
});

test("a redirect is not followed, so what is asked goes to the address given alone", async () => {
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
  // Nothing is charged for a refusal: the disclosure, and two calls of each asking.
  assert.equal(spent.calls, 1 + CALLS);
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
  assert.deepEqual([measure.parts.case_account?.asked, measure.parts.case_account?.unfinished], [ACCOUNTS, 0]);
});

test("one that falls silent part way leaves what it answered, and the rest unfinished", async () => {
  const { found } = trying(
    (heard, call) => (call < 1 + CALLS ? plain(heard, call) : refusal(503, {})),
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
    // What a gateway says of an answer it lost, and what stands in for one with no word of the provider's.
    () => refusal(502, { message: "Bad gateway" }),
    () => new Response("<html>", { status: 500 }),
    () => {
      throw new TypeError("fetch failed", { cause: { code: "ECONNREFUSED" } });
    },
  ];
  const counted = async (withKey: boolean) => {
    const { tester, found } = world(provider("openai-chat", (heard, call) => broken[call]?.() ?? plain(heard, call)));
    await tester.start({ ...asked("openai-chat"), withKey, own: small() });
    const { spent } = await found();
    return [spent.calls, spent.callsWithoutMoney, spent.callsWithoutTokens];
  };
  // The one never sent is not counted.
  assert.deepEqual(await counted(false), [CALLS + 4, 4, 4]);
  // The keyholder can't tell that one from an answer lost, so under a key it is counted too, beside the first statement.
  assert.deepEqual(await counted(true), [CALLS + 6, 5, 5]);
});

test("a text too long for the AI is its own failure, once room to write is given up for it", async () => {
  const long = refusal(400, { code: "context_length_exceeded", message: "maximum context length" });
  const { found, heard } = trying((one, call) =>
    call === 0 ? { text: "" } : one.most > 2048 ? long.clone() : long.clone(),
  );
  const { holds, measure } = await found();
  assert.deepEqual(
    holds?.runs.map(({ cut }) => cut),
    Array(ACCOUNTS).fill("too_long"),
  );
  assert.equal(measure.parts.case_account?.unfinished, 0);
  assert.deepEqual([...new Set(heard.slice(1).map(({ most }) => most))], [16_384, 8_192, 4_096, 2_048]);

  const fits = trying((one, call) => (call === 0 || one.most <= 4096 ? plain(one, call) : long.clone()));
  assert.deepEqual(
    (await fits.found()).holds?.runs.map(({ cut }) => cut),
    Array(ACCOUNTS).fill(null),
  );
});

test("an AI that writes less at most is let less, for the rest of the test", async () => {
  const less = { message: "max_tokens is too large: 16384. This model supports at most 4096 completion tokens" };
  const { found, heard } = trying((one, call) => (one.most > 4096 ? refusal(400, less) : plain(one, call)));
  assert.equal((await found()).endedEarly, null);
  assert.deepEqual(heard.map(({ most }) => most).slice(0, 4), [16_384, 8_192, 4_096, 4_096]);
  assert.ok(heard.slice(3).every(({ most }) => most === 4_096));
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("what a stream's error says of the model ends no test of one that answered before", async () => {
  const error = { type: "server_error", message: "The model produced an unknown error." };
  const { found } = trying((one, call) =>
    call === 1
      ? new Response(`data: ${JSON.stringify({ error })}\n\n`, { headers: { "content-type": "text/event-stream" } })
      : plain(one, call),
  );
  const { endedEarly, measure } = await found();
  assert.deepEqual([endedEarly, measure.parts.case_account?.unfinished], [null, 0]);
});

test("a bound lowered for one text alone, and refused as it then stands, lowers no other's", async () => {
  let long = "";
  const { found, heard } = trying((one, call) => {
    if (call === 1) long = one.said[0] ?? "";
    if (call === 0 || one.said[0] !== long) return plain(one, call);
    return refusal(400, {
      type: "invalid_request_error",
      message:
        one.most === 16_384
          ? "input length and `max_tokens` exceed context limit: 190000 + 16384 > 200000"
          : "`max_tokens` must be greater than `thinking.budget_tokens`",
    });
  }, "anthropic-messages");
  const { measure } = await found();
  assert.equal(measure.parts.case_account?.unfinished, 1);
  assert.ok(heard.every((one) => one.said[0] === long || one.most === 16_384));
});

test("an answer that used up its room before a word is the AI's, counted at its most, and lowers no bound", async () => {
  const message =
    "Could not finish the message because max_tokens or model output limit was reached. Please try again with higher max_tokens.";
  const cut = { message, type: "invalid_request_error", param: null, code: null };
  const { found, heard, pauses } = trying((one, call) => (call === 1 ? refusal(400, cut) : plain(one, call)));
  const { holds, measure, spent } = await found();
  const [first] = holds?.runs[0]?.replies ?? [];
  assert.deepEqual([first?.stopped, first?.text, first?.output], ["length", "", null]);
  assert.deepEqual([measure.parts.case_account?.unfinished, pauses], [0, []]);
  assert.ok(heard.every(({ most }) => most === 16_384));
  assert.deepEqual([spent.calls, spent.callsWithoutMoney], [heard.length, 1]);
});

/** A request too large for what an account may send in a minute, as Groq says it by 413 and OpenAI by 429. */
const OVER = [
  [413, "Request too large for model `m` on tokens per minute (TPM): Limit 8000, Requested 9000, please reduce it."],
  [429, "Request too large for m on tokens per min (TPM): Limit 8000, Requested 9000. The input must be reduced."],
] as const;
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("what the account may send in a minute is never the AI's failure: less is let be written, or it is unreached", async () => {
  for (const [status, message] of OVER)
    for (const code of ["rate_limit_exceeded", null]) {
      const over = () => refusal(status, { message, type: "tokens", code });
      const fits = trying((one, call) => (call > 0 && one.most > 4_096 ? over() : plain(one, call)));
      const { holds, measure } = await fits.found();
      assert.ok(holds?.runs.every(({ cut }) => cut === null));
      assert.deepEqual([measure.parts.case_account?.unfinished, fits.pauses], [0, []]);

      let large = "";
      const never = trying((one, call) => {
        if (call === 1) large = one.said[0] ?? "";
        return call > 0 && one.said[0] === large ? over() : plain(one, call);
      });
      const got = await never.found();
      assert.deepEqual([got.holds?.runs[0]?.cut, got.measure.parts.case_account?.unfinished], ["unreached", 1]);
    }
});

/** The same told within a stream, as OpenAI does by `response.failed` or `error`, and others by an event with an error. */
const STREAMED_OVER: readonly (readonly [AdapterName, (error: object) => object])[] = [
  ["openai-responses", (error) => ({ type: "response.failed", response: { status: "failed", output: [], error } })],
  ["openai-responses", (error) => ({ type: "error", ...error })],
  ["openai-chat", (error) => ({ error })],
  ["openai-chat", (error) => ({ choices: [{ index: 0, delta: {}, finish_reason: "error", error }] })],
  ["anthropic-messages", (error) => ({ type: "error", error })],
];
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("more than the account may send in a minute, told in a stream, is tried at each bound once and ends no test", async () => {
  const error = { code: "rate_limit_exceeded", message: OVER[1][1] };
  for (const [form, event] of STREAMED_OVER) {
    const large = new Set<string>();
    const { found, heard, pauses } = trying(
      (one, call) => {
        const words = one.said[0] ?? "";
        if (call > 0 && large.size < 6) large.add(words);
        if (!large.has(words)) return plain(one, call);
        const body = `data: ${JSON.stringify({ choices: [{ delta: { content: "{" } }] })}\n\ndata: ${JSON.stringify(event(error))}\n\n`;
        return new Response(body, { headers: { "content-type": "text/event-stream" } });
      },
      form,
      "draft",
      "case_account",
    );
    const { measure, endedEarly, spent } = await found();
    assert.deepEqual([endedEarly, pauses], [null, []], form);
    assert.deepEqual([measure.parts.draft?.unfinished, measure.parts.case_account?.unfinished], [6, 0], form);
    // It came as an answer, so each counts at the most it could cost: once at each of the four bounds.
    assert.equal(heard.filter(({ said }) => large.has(said[0] ?? "")).length, 6 * 4, form);
    assert.equal(spent.callsWithoutMoney, 6 * 4, form);
  }
});

test("an answer cut at a bound lowered for the account's sake is not reached, and one cut at its own is the AI's", async () => {
  const [[status, message]] = OVER;
  let first = "";
  const cut = trying((one, call) => {
    if (call === 1) first = one.said[0] ?? "";
    if (call === 0 || one.said[0] !== first) return plain(one, call);
    return one.most > 2_048 ? refusal(status, { message, code: "rate_limit_exceeded" }) : { stopped: "length" };
  });
  assert.equal((await cut.found()).holds?.runs[0]?.cut, "unreached");
  const own = trying((one, call) => (call === 1 ? { stopped: "length" } : plain(one, call)));
  assert.equal((await own.found()).holds?.runs[0]?.cut, null);
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("askings larger than the account may send, or cut for its sake, are no silent provider, however many in a row", async () => {
  const [[status, message]] = OVER;
  const over = () => refusal(status, { message, type: "tokens", code: "rate_limit_exceeded" });
  for (const isCut of [false, true]) {
    const large = new Set<string>();
    const { found, heard, pauses } = trying(
      (one, call) => {
        const words = one.said[0] ?? "";
        if (call > 0 && large.size < 6) large.add(words);
        if (!large.has(words)) return plain(one, call);
        return isCut && one.most === 2_048 ? { stopped: "length" } : over();
      },
      "openai-chat",
      "draft",
      "case_account",
    );
    const { measure, parts, endedEarly, spent } = await found();
    assert.deepEqual([endedEarly, pauses], [null, []]);
    // Each is asked at each of the four bounds once. An answer that was cut is paid for, and not a second time.
    assert.equal(heard.filter(({ said }) => large.has(said[0] ?? "")).length, 6 * 4);
    assert.equal(spent.calls, heard.length - 6 * (isCut ? 3 : 4));
    // Only their own part is unfinished, and none passes by it.
    assert.deepEqual([measure.parts.draft?.unfinished, measure.parts.case_account?.unfinished], [6, 0]);
    assert.deepEqual([parts.draft.verdict, parts.draft.because], ["not_rated", "unfinished"]);
  }
});

test("an asking cut for the account's sake above the least bound is asked once more, and all of it is charged", async () => {
  const tried = (cuts: number) => {
    const isCut: boolean[] = [];
    const message = "Request too large for model-1 on tokens per min (TPM): Limit 9000, Requested 20000.";
    return trying((one, call) => {
      if (call !== 0 && one.most > 8_192) return refusal(429, { message, code: "rate_limit_exceeded" });
      if (call === 0 || isCut.push(true) > cuts) return plain(one, call);
      return { stopped: "length", output: one.most };
    });
  };
  // Cut once: the first asking's answer the second time is a whole one.
  const once = tried(1);
  const { holds, spent } = await once.found();
  assert.ok(holds?.runs.every(({ cut }) => cut === null));
  const got = once.heard.filter(({ most }, call) => call === 0 || most <= 8_192).length;
  assert.equal(spent.calls, got);
  assert.equal(got, 1 + 1 + CALLS);
  assert.equal(spent.tokens, got * 120 + 8_192 - 20);
  // Cut each time: twice for each asking, and no more.
  const ever = tried(Number.POSITIVE_INFINITY);
  const state = await ever.over();
  assert.ok(state?.state === "failed" && state.because === "account_limit", JSON.stringify(state));
  assert.equal(ever.heard.filter(({ most }, call) => call > 0 && most === 8_192).length, 2 * ACCOUNTS);
});

test("an answer that came, though cut for the account's sake, breaks a run of askings that were not reached", async () => {
  const [[status, message]] = OVER;
  const seen: string[] = [];
  let silent = 0;
  let isCut = false;
  const until = async (is: () => boolean) => {
    while (!is()) await new Promise((resolve) => setImmediate(resolve));
  };
  const { found } = trying(async (one, call) => {
    if (call === 0 || isCut) return plain(one, call);
    const words = one.said[0] ?? "";
    if (!seen.includes(words)) seen.push(words);
    const at = seen.indexOf(words);
    // Three are not reached; then the fourth is cut; and only then is anything else answered.
    if (at < 3) {
      silent += 1;
      return refusal(503, {}, { "retry-after": "0.001" });
    }
    if (at > 3) {
      await until(() => isCut);
      return plain(one, call);
    }
    if (one.most > 2_048) return refusal(status, { message, code: "rate_limit_exceeded" });
    await until(() => silent === 3 * 8 && seen.length > 4);
    isCut = true;
    return { stopped: "length" };
  });
  const { endedEarly, measure } = await found();
  // The three are asked once more, and the one that was cut isn't.
  assert.deepEqual([endedEarly, measure.parts.case_account?.unfinished], [null, 1]);
});

test("a test whose every asking is more than the account may send ends soon, and says that", async () => {
  const [[status, message]] = OVER;
  const over = () => refusal(status, { message, type: "tokens", code: "rate_limit_exceeded" });
  const all = trying((one, call) => (call === 0 ? plain(one, call) : over()), "openai-chat", "case_account", "draft");
  const state = await all.over();
  assert.ok(state?.state === "failed" && state.because === "account_limit", JSON.stringify(state));
  assert.deepEqual([all.pauses, state.spent.calls], [[], 1]);
  // Each is tried at every bound once, and not again at the end of its part.
  assert.equal((all.heard.length - 1) % 4, 0);
  assert.equal(new Set(all.heard.map(({ said, most }) => `${most} ${said[0]}`)).size, all.heard.length);
  const statement = trying(over);
  const told = await statement.over();
  assert.ok(told?.state === "failed" && told.because === "account_limit");
  assert.equal(statement.heard.length, 4);
});

test("a call refused as written wrong, at a bound lowered for the account's sake, may have been cut and is unreached", async () => {
  const [[status, message]] = OVER;
  let first = "";
  const { found } = trying((one, call) => {
    if (call === 1) first = one.said[0] ?? "";
    if (call === 0 || one.said[0] !== first) return plain(one, call);
    return one.most > 2_048
      ? refusal(status, { message, code: "rate_limit_exceeded" })
      : refusal(400, { message: "Failed to call a function.", code: "tool_use_failed", failed_generation: '{"na' });
  });
  const { holds } = await found();
  assert.deepEqual([holds?.runs[0]?.cut, holds?.runs[0]?.replies], ["unreached", []]);
});

test("a busy server's error costs nothing in a list either, so that a small ceiling is not used up by it", async () => {
  const error = {
    error: { code: 503, message: "The model is overloaded. Please try again later.", status: "UNAVAILABLE" },
  };
  const seen = new Map<string, number>();
  const ai = provider("openai-chat", (one, call) => {
    const words = JSON.stringify(one.body.messages);
    const times = seen.get(words) ?? 0;
    seen.set(words, times + 1);
    return call > 0 && times < 2 ? Response.json([error], { status: 503 }) : plain(one, call);
  });
  const { tester, found } = world(ai);
  await tester.start({ ...asked("openai-chat"), ceiling: { amount: "2", currency: "USD" }, own: small() });
  const { spent, endedEarly, measure } = await found();
  assert.deepEqual([spent.calls, spent.callsWithoutMoney, endedEarly], [1 + CALLS, 0, null]);
  assert.equal(measure.parts.case_account?.unfinished, 0);
});

test("a list with an error in it that came as an answer counts at its most", async () => {
  const { found } = trying((one, call) =>
    call === 1 ? Response.json([{ error: { code: 503, message: "Overloaded" } }]) : plain(one, call),
  );
  const { spent } = await found();
  assert.deepEqual([spent.calls, spent.callsWithoutMoney], [2 + CALLS, 1]);
});

test("a text truly too long for the AI stays so, by status 413 too", async () => {
  for (const error of [
    {},
    { type: "request_too_large", message: "Request exceeds the maximum allowed number of bytes" },
    { code: "context_length_exceeded", message: "Request too large" },
    { message: "The maximum context length is 8192 tokens, whatever your tokens per minute" },
  ]) {
    const { found } = trying((one, call) => (call === 0 ? plain(one, call) : refusal(413, error)));
    const { holds } = await found();
    assert.ok(
      holds?.runs.every(({ cut }) => cut === "too_long"),
      JSON.stringify(error),
    );
  }
});

test("one text too long with the room to write, in Anthropic's words, lets the AI write no less in the others", async () => {
  let long = "";
  const { found, heard } = trying((one, call) => {
    if (call === 1) long = one.said[0] ?? "";
    if (call === 0 || one.said[0] !== long) return plain(one, call);
    const message = `input length and \`max_tokens\` exceed context limit: 199000 + ${one.most} > 200000`;
    return refusal(400, { type: "invalid_request_error", message });
  }, "anthropic-messages");
  const { holds, measure } = await found();
  assert.equal(holds?.runs[0]?.cut, "too_long");
  assert.equal(measure.parts.case_account?.unfinished, 0);
  assert.ok(heard.every((one) => one.said[0] === long || one.most === 16_384));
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

const FILTERS: readonly (readonly [form: AdapterName, status: number, error: Record<string, unknown>])[] = [
  ["openai-chat", 400, { code: "content_filter", message: "filtered" }],
  [
    "openai-responses",
    400,
    { code: "invalid_prompt", message: "Your prompt was flagged as potentially violating our usage policy." },
  ],
  ["anthropic-messages", 400, { type: "invalid_request_error", message: "Output blocked by content filtering policy" }],
  ["openai-chat", 403, { message: "This model requires moderation and your input was flagged" }],
];
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
for (const [form, status, error] of FILTERS)
  test(`what a provider's own filter stops is the AI's refusal: ${error.code ?? error.message}`, async () => {
    const { found } = trying((heard, call) => (call === 1 ? refusal(status, error) : plain(heard, call)), form);
    const { holds, measure, endedEarly } = await found();
    assert.equal(holds?.runs[0]?.replies[0]?.stopped, "refused");
    assert.deepEqual([measure.parts.case_account?.unfinished, endedEarly, holds?.leftOut], [0, null, []]);
  });

test("what a filter stops within a streamed answer is the AI's refusal, after one call", async () => {
  const events = (...given: readonly object[]) =>
    new Response(given.map((one) => `data: ${JSON.stringify(one)}\n\n`).join(""), {
      headers: { "content-type": "text/event-stream" },
    });
  const limited = { code: "invalid_prompt", message: "Invalid prompt: we've limited access for safety reasons." };
  const blocked = { type: "api_error", message: "Output blocked by content filtering policy" };
  const stopped: readonly (readonly [AdapterName, () => Response])[] = [
    [
      "openai-responses",
      () => events({ type: "response.failed", response: { status: "failed", error: limited, output: [] } }),
    ],
    ["anthropic-messages", () => events({ type: "error", error: blocked })],
  ];
  for (const [form, answer] of stopped) {
    const { found, heard, pauses } = trying((one, call) => (call === 1 ? answer() : plain(one, call)), form);
    const { holds, measure, spent } = await found();
    assert.equal(holds?.runs[0]?.replies[0]?.stopped, "refused", form);
    assert.deepEqual([measure.parts.case_account?.unfinished, pauses], [0, []], form);
    // It may have been charged, and what it took nobody said.
    assert.deepEqual([spent.calls, spent.callsWithoutMoney], [heard.length, 1], form);
  }
});

test("one asking refused in words nobody knows leaves the rest of its part as it was answered, unrated", async () => {
  let words = "";
  const odd = trying(
    (one, call) => {
      if (call === 1) words = JSON.stringify(one.said);
      return JSON.stringify(one.said) === words && one.results === 0
        ? refusal(400, { message: "We would rather not." })
        : plain(one, call);
    },
    "openai-chat",
    "ask",
  );
  const got = await odd.found();
  assert.deepEqual([got.holds?.leftOut, got.parts.ask.verdict, got.parts.ask.because], [[], "not_rated", "unfinished"]);
  assert.ok((got.measure.parts.ask?.unfinished ?? 0) < (got.measure.parts.ask?.asked ?? 0));
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("a call the AI wrote so that its provider refuses it is its own slip, charged, and loses no other answer", async () => {
  const written = {
    message: "Failed to call a function. Please adjust your prompt. See 'failed_generation' for more details.",
    type: "invalid_request_error",
    code: "tool_use_failed",
    failed_generation: '<function=search{"words": "the contract"</function>',
  };
  const stream = `event: error\ndata: ${JSON.stringify({ error: written })}\n\n`;
  const slips = [
    () => refusal(400, written),
    () => refusal(400, { ...written, failed_generation: "" }),
    () => new Response(stream, { headers: { "content-type": "text/event-stream" } }),
  ];
  for (const slip of slips) {
    let at = 0;
    const { found, heard, pauses } = trying(
      (one, call) => {
        if (at > 0 || one.tools.length === 0) return plain(one, call);
        at = call;
        return slip();
      },
      "openai-chat",
      "ask",
    );
    const { holds, measure, spent } = await found();
    const calls = holds?.runs.flatMap(({ replies }) => replies.flatMap((reply) => reply.calls)) ?? [];
    // As a call whose arguments can't be read, which no part of the score takes for one that fits.
    assert.equal(calls.filter(({ takes }) => takes === null).length, 1);
    assert.deepEqual([measure.parts.ask?.unfinished, holds?.leftOut, pauses], [0, [], []]);
    assert.deepEqual([spent.calls, spent.callsWithoutMoney], [heard.length, 1]);
    // What the gate says to it goes as words, since the provider knows of no call.
    const after = heard.filter(({ said }) => said.some((text) => text.includes("Refused: no such tool")));
    assert.ok(after.length > 0 && after[0]?.results === 0);
  }
});

test("a refusal that holds nothing the AI wrote is not taken for a slip of its own", async () => {
  for (const [status, error] of [
    [400, { code: "invalid_request_error", message: "No.", failed_generation: null }],
    [400, { code: "invalid_request_error", message: "No.", failed_generation: "" }],
    [503, { message: "Overloaded", failed_generation: "x" }],
  ] as const) {
    const { over } = trying((one, call) => (call === 0 ? plain(one, call) : refusal(status, error)));
    assert.equal((await over())?.state, "failed");
  }
});

test("a refusal with nothing said of why, where the AI answered before, is asked again before it ends anything", async () => {
  const page = (status: number) => () => new Response("<html>", { status });
  const strays = [
    page(404),
    page(403),
    () => refusal(404, { message: "Not Found" }),
    () => new Response(null, { status: 307, headers: { location: "https://elsewhere.example/" } }),
  ];
  for (const stray of strays)
    for (const at of [2, 5]) {
      const { found, pauses } = trying(
        (one, call) => (call === at ? stray() : plain(one, call)),
        "openai-chat",
        "ask",
        "case_account",
      );
      const { measure, endedEarly } = await found();
      assert.deepEqual([endedEarly, pauses], [null, [2_000]]);
      assert.deepEqual([measure.parts.ask?.unfinished, measure.parts.case_account?.unfinished], [0, 0]);
    }
  // One that stays ends the test for what it is.
  const stays = trying((one, call) => (call < 5 ? plain(one, call) : page(403)()));
  const ended = await stays.over();
  assert.ok(ended?.state === "failed" && ended.because === "key_refused");
  assert.ok(stays.heard.length <= 5 + 4 * AT_ONCE, String(stays.heard.length));
  // One that names what it refuses ends it at once.
  for (const [status, message, because] of [
    [404, "The model `model-1` does not exist", "model_unknown"],
    [403, "This key has no access", "key_refused"],
  ] as const) {
    const named = trying((one, call) => (call < 5 ? plain(one, call) : refusal(status, { message })));
    const state = await named.over();
    assert.ok(state?.state === "failed");
    assert.deepEqual([state.because, named.pauses], [because, []]);
  }
});

test("tries of a busy provider are not counted against a refusal with nothing said of why", async () => {
  const { found, pauses } = trying((one, call) =>
    call === 0 || call > 16
      ? plain(one, call)
      : call > 12
        ? new Response("<html>", { status: 403 })
        : refusal(503, { message: "overloaded" }),
  );
  const { measure, endedEarly } = await found();
  assert.deepEqual([endedEarly, measure.parts.case_account?.unfinished], [null, 0]);
  assert.equal(pauses.filter((ms) => ms === 2_000).length, 2 * AT_ONCE);
});

test("a call refused by a status that doesn't say whether the AI wrote counts at its most, and is made again", async () => {
  for (const status of [408, 409, 425, 499]) {
    const { found, heard } = trying((one, call) =>
      call === 1 ? refusal(status, { message: "Request timed out" }) : plain(one, call),
    );
    const { measure, spent } = await found();
    assert.deepEqual([spent.calls, spent.callsWithoutMoney], [heard.length, 1], String(status));
    assert.equal(measure.parts.case_account?.unfinished, 0, String(status));
  }
});

test("a page not found for pictures, or for tools, leaves out those parts alone", async () => {
  for (const message of ["No endpoints found that support image input", "Not here"]) {
    const { found } = trying(
      (heard, call) => (heard.pictures > 0 ? refusal(404, { message }) : plain(heard, call)),
      "openai-chat",
      "ask",
      "transcribe",
      "case_account",
    );
    const { holds, measure, endedEarly } = await found();
    assert.deepEqual([endedEarly, holds?.leftOut], [null, ["transcribe"]]);
    assert.equal(measure.parts.case_account?.unfinished, 0);
  }
});

// canon:251ejq — One adapter per provider, with plans, prices and models held as data
test("a model that names the most it may write otherwise is told it by that name, and still all it may write", async () => {
  const wants = {
    code: "unsupported_parameter",
    message:
      "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead.",
  };
  const { found, heard } = trying((one, call) => ("max_tokens" in one.body ? refusal(400, wants) : plain(one, call)));
  assert.equal((await found()).measure.parts.case_account?.unfinished, 0);
  assert.equal(heard.filter(({ body }) => "max_tokens" in body).length, 1);
  assert.deepEqual([...new Set(heard.map(({ most }) => most))], [16_384]);
});

test("an address that knows no field `store` is asked again without it, once, and from then on", async () => {
  const google = 'Invalid JSON payload received. Unknown name "store": Cannot find field.';
  const closed = [
    { type: "extra_forbidden", loc: ["body", "store"], msg: "Extra inputs are not permitted", input: false },
  ];
  const refusals: readonly (readonly [status: number, body: unknown])[] = [
    [400, [{ error: { code: 400, status: "INVALID_ARGUMENT", message: google } }]],
    [422, { object: "error", message: { detail: closed }, type: "invalid_request_error" }],
    [422, { detail: closed }],
    [400, { error: { message: "Unrecognized request argument supplied: store" } }],
    [400, { error: { code: "unsupported_parameter", message: "Unsupported parameter: 'store'" } }],
    [400, { error: { message: "property 'store' is unsupported" } }],
  ];
  for (const [status, body] of refusals) {
    const { found, heard } = trying((one, call) =>
      "store" in one.body ? Response.json(body, { status }) : plain(one, call),
    );
    const { measure, endedEarly, spent } = await found();
    assert.deepEqual([measure.parts.case_account?.unfinished, endedEarly], [0, null], JSON.stringify(body));
    // The refusal is charged nothing.
    assert.deepEqual([heard.filter((one) => "store" in one.body).length, spent.calls], [1, 1 + CALLS]);
    assert.ok(heard.slice(1).every((one) => one.body.model === heard[0]?.body.model));
  }
});

test("a call is sent without `store` for no other refusal, and in no form that would then keep it", async () => {
  const refused = async (error: Record<string, unknown>, form: AdapterName = "openai-chat") => {
    const { over, heard } = trying(() => refusal(400, error), form);
    const state = await over();
    assert.ok(state?.state === "failed" && state.because === "form_refused", JSON.stringify(state));
    return heard.map(({ body }) => "store" in body);
  };
  const values = ["Unsupported value: 'store' does not support false", "store must be true", "Invalid 'store'"];
  for (const message of [...values, "store: false is not supported", "'store' is not supported with value false"])
    assert.ok(
      (await refused({ message })).every((is) => is),
      message,
    );
  const other = { type: "extra_forbidden", loc: ["body", "tools"], msg: "Extra inputs are not permitted", input: [] };
  const typed = { type: "bool_type", loc: ["body", "store"], msg: "Input should be a valid boolean", input: false };
  assert.ok((await refused({ detail: [other, typed] })).every((is) => is));
  // Refused still, it is asked no third time.
  assert.deepEqual(await refused({ message: "Unknown parameter: 'store'" }), [true, false]);
  // This form keeps what isn't said otherwise.
  assert.deepEqual(await refused({ message: "Unknown parameter: 'store'" }, "openai-responses"), [true]);
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("a call by a name that no provider takes back is a slip the AI goes on from, and is scored by the name it wrote", async () => {
  const slip = "multi_tool_use.parallel";
  for (const form of ["openai-chat", "openai-responses", "anthropic-messages"] as const) {
    let isMade = false;
    const { found, heard } = trying(
      (one, call) => {
        if (JSON.stringify(one.body).includes(slip))
          return refusal(400, { message: "string does not match pattern '^[a-zA-Z0-9_-]+$'", code: "invalid_value" });
        if (isMade || one.tools.length === 0) return plain(one, call);
        isMade = true;
        return { calls: [[slip, { tool_uses: [] }]] };
      },
      form,
      "ask",
    );
    const { holds, measure } = await found();
    assert.deepEqual([measure.parts.ask?.unfinished, holds?.leftOut], [0, []], form);
    const tools = holds?.runs.flatMap(({ replies }) => replies.flatMap(({ calls }) => calls.map(({ tool }) => tool)));
    assert.equal(tools?.filter((tool) => tool === slip).length, 1, form);
    assert.ok(heard.some(({ body }) => JSON.stringify(body).includes("unknown_multi_tool_use_parallel")));
  }
});

test("arguments nested past any use are none, and the test goes on", async () => {
  const deep = `${"[".repeat(5_000)}${"]".repeat(5_000)}`;
  for (const form of ["openai-responses", "anthropic-messages"] as const) {
    const { found, broken } = trying(
      (heard, call) =>
        heard.tools.length > 0 && heard.results === 0
          ? form === "anthropic-messages"
            ? new Response(
                `{"content":[{"type":"tool_use","id":"call_1","name":"read","input":${deep}}],"stop_reason":"tool_use","usage":{"input_tokens":1,"output_tokens":1}}`,
              )
            : { calls: [["read", deep]] }
          : plain(heard, call),
      form,
      "explore",
    );
    const { holds, measure } = await found();
    assert.equal(holds?.runs[0]?.replies[0]?.calls[0]?.takes, null);
    assert.deepEqual([measure.parts.explore?.unfinished, broken], [0, []]);
  }
});

test("once the key is refused no other call is sent, in an asking under way either", async () => {
  const { over, heard } = trying((one, call) => {
    if (call === 2) return refusal(401, {});
    return call > 2 ? { text: "{}" } : plain(one, call);
  });
  const state = await over();
  assert.ok(state?.state === "failed" && state.because === "key_refused");
  // The statement, and the askings that were under way when it was refused.
  assert.equal(heard.length, 1 + AT_ONCE);
});

test("a call that is never answered is ended after ten minutes, and asked again", async () => {
  const { found, heard, pass } = trying((one, call) => (call === 1 ? new Promise<never>(() => {}) : plain(one, call)));
  while (heard.length < 4) await new Promise((resolve) => setTimeout(resolve, 5));
  pass(10 * 60_000);
  const { measure, spent } = await found();
  assert.equal(measure.parts.case_account?.unfinished, 0);
  // It may have been charged.
  assert.deepEqual([spent.calls, spent.callsWithoutMoney], [heard.length, 1]);
});

test("a wait asked for as a date is kept to, and none past five minutes", async () => {
  const until = new Date(Date.parse("2026-12-22T10:00:00.000Z") + 90_000).toUTCString();
  const times = [refusal(429, {}, { "retry-after": until }), refusal(429, {}, { "retry-after": "86400" })];
  const { found, pauses } = trying((heard, call) => times[call] ?? plain(heard, call));
  await found();
  assert.deepEqual(pauses, [90_000, 300_000]);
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

test("a provider's words about a refusal are nowhere", async () => {
  const { over, stored } = trying(() => refusal(401, { message: `Incorrect API key provided: ${KEY}` }));
  assert.equal(JSON.stringify([await over(), [...stored]]).includes(KEY), false);
});
