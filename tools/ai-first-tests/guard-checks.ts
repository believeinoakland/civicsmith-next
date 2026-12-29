// The guard by itself, over ledgers that are whole, gone, broken, locked, spent or stopped.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmodSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { guard, newLedger, statedCost } from "./guard.ts";
import { overHttps, sent } from "./send.ts";
import { FULL_TRIAL, lowered, MODEL, MODELS } from "./settings.ts";

const body = (more: object = {}) => JSON.stringify({ model: MODEL, input: "chairs", max_output_tokens: 1000, ...more });

export function checkGuard(folder: string, say: (line: string) => void): void {
  let made = 0;
  const fresh = (ceilings?: { step: number; all: number }) => {
    made += 1;
    const ledger = join(folder, `guard-${made}`);
    newLedger(ledger);
    const stop = `${ledger}.stop`;
    return { ledger, stop, guard: guard({ ledger, stop, ...(ceilings === undefined ? {} : { ceilings }) }) };
  };
  const why = (held: ReturnType<ReturnType<typeof guard>["hold"]>) => (held.ok ? "sent" : held.why);

  assert.match(why(guard({ ledger: join(folder, "gone"), stop: join(folder, "no") }).hold("A", body())), /can't be used/);
  for (const broken of ["{", "{}\n", '{"at":"","call":"1","took":5}\n']) {
    const one = fresh();
    writeFileSync(one.ledger, broken);
    assert.match(why(one.guard.hold("A", body())), /can't be used/);
    assert.equal(readFileSync(one.ledger, "utf8"), broken);
  }
  const locked = fresh();
  writeFileSync(`${locked.ledger}.lock`, "");
  const since = performance.now();
  assert.match(why(locked.guard.hold("A", body())), /can't be used/);
  assert.ok(performance.now() - since < 10_000, "it is waited for a few seconds");
  // Another program has the ledger for a moment.
  const busy = fresh();
  writeFileSync(`${busy.ledger}.lock`, "");
  spawn("sh", ["-c", 'sleep 0.4; rm "$0"', `${busy.ledger}.lock`], { stdio: "ignore" });
  assert.equal(why(busy.guard.hold("A", body())), "sent");
  // One that can be read and not written. Root may write anything, so where the tests run as root it is tried as nobody.
  const sealed = fresh();
  chmodSync(sealed.ledger, 0o444);
  chmodSync(folder, 0o777);
  const isRoot = process.getuid?.() === 0;
  if (isRoot) process.seteuid?.(65_534);
  try {
    assert.equal(sealed.guard.spent(), 0);
    assert.match(why(sealed.guard.hold("A", body())), /can't be used.*(EACCES|EROFS|permission)/);
  } finally {
    if (isRoot) process.seteuid?.(0);
  }
  const stopped = fresh();
  writeFileSync(stopped.stop, "");
  assert.match(why(stopped.guard.hold("A", body())), /stop/);
  assert.equal(stopped.guard.spent(), 0);
  say("nothing is sent with a ledger gone, broken, locked, not whole or not to be written, nor once the stop is pressed");

  // A call of these holds a little over 500,000 billionths. One whose cost is never told goes on counting.
  const small = fresh({ step: 600_000, all: 1_100_000 });
  assert.equal(why(small.guard.hold("A", body())), "sent");
  assert.match(why(small.guard.hold("A", body())), /ceiling for a step/);
  const second = small.guard.hold("B", body());
  assert.ok(second.ok);
  assert.match(why(small.guard.hold("C", body())), /ceiling for all/);
  assert.equal(small.guard.settle(second.call, { usage: { input_tokens: 10, output_tokens: 10 } }), 7_500);
  assert.equal(why(small.guard.hold("C", body())), "sent");
  // One turned away for coming too fast cost nothing. One refused for another reason goes on counting.
  const fast = fresh();
  const [away, other] = [fast.guard.hold("A", body()), fast.guard.hold("A", body())];
  assert.ok(away.ok && other.ok);
  const both = fast.guard.spent();
  assert.equal(fast.guard.settle(away.call, { error: { code: "rate_limit_exceeded" } }, 429), 0);
  assert.equal(fast.guard.settle(other.call, { error: { code: "server_error" } }, 500), null);
  assert.equal(fast.guard.spent(), both / 2);
  const dear = fresh();
  const one = dear.guard.hold("A", body());
  assert.ok(one.ok);
  dear.guard.settle(one.call, { usage: { input_tokens: 10, output_tokens: 90_000 } });
  assert.match(why(dear.guard.hold("B", body())), /cost more than it could/);
  say("the ceilings of a step and of all calls hold, each call's worst cost before it is sent, over programs too");

  const never: readonly object[] = [
    { model: "gpt-6.2-sol" },
    { max_output_tokens: undefined },
    { max_output_tokens: 2_001 },
    { tools: [{ type: "web_search" }] },
    { previous_response_id: "one" },
    { service_tier: "priority" },
    { input: [{ role: "user", content: [{ type: "input_image", image_url: "https://example.org/a.png" }] }] },
    { input: "x".repeat(60_000) },
    { stream: true },
    { input: [{ type: "function_call_output", call_id: "one", output: [{ type: "input_file", file_id: "a" }] }] },
  ];
  for (const more of never) assert.notEqual(why(fresh().guard.hold("A", body(more))), "sent", JSON.stringify(more).slice(0, 80));
  say("another model, no bound or too long a one, a tool, picture, tier or earlier answer of the provider's: not sent");

  // Anthropic's form, and each model by its own prices.
  const HAIKU = "claude-haiku-5-5";
  const of = (model: string, ceilings = { step: 10e9, all: 10e9 }) => {
    made += 1;
    const ledger = join(folder, `guard-${made}`);
    newLedger(ledger);
    return guard({ ledger, stop: `${ledger}.stop`, model, ceilings, mostBytes: 1_000_000, pictures: true });
  };
  const says = (content: unknown, role = "user") => ({ messages: [{ role, content }] });
  const asked = (more: object = {}) =>
    JSON.stringify({ model: HAIKU, system: "Look.", ...says([{ type: "text", text: "chairs" }]), max_tokens: 1000, stream: false, ...more });
  const picture = (source: object) => says([{ type: "image", source }]);
  const whole = { type: "base64", media_type: "image/png", data: "iVBORw0KGgo=" };
  const taken: readonly object[] = [
    {},
    { tools: [{ name: "search", description: "Finds.", input_schema: { type: "object" } }] },
    says([{ type: "tool_result", tool_use_id: "one", content: "none" }]),
    says([{ type: "thinking", thinking: "", signature: "a" }, { type: "tool_use", id: "one", name: "search", input: {} }], "assistant"),
    picture(whole),
  ];
  for (const more of taken) assert.equal(why(of(HAIKU).hold("A", asked(more))), "sent", JSON.stringify(more));
  const refused: readonly object[] = [
    { model: "claude-opus-5-6" },
    { model: MODEL },
    { max_tokens: undefined },
    { max_tokens: 2_001 },
    { stream: true },
    { tools: [{ type: "web_search_20250305", name: "web_search" }] },
    ...["service_tier", "speed", "inference_geo", "container", "mcp_servers", "thinking"].map((field) => ({ [field]: "any" })),
    { system: [{ type: "text", text: "Look." }] },
    { messages: "chairs" },
    says([{ type: "text", text: "chairs", cache_control: { type: "ephemeral" } }]),
    says([{ type: "document", source: { type: "file", file_id: "a" } }]),
    says([{ type: "tool_result", tool_use_id: "one", content: [{ type: "image", source: whole }] }]),
    says([{ type: "server_tool_use", id: "one", name: "web_search", input: {} }], "assistant"),
    says("chairs", "system"),
    picture({ type: "url", url: "https://example.org/a.png" }),
    picture({ type: "file", file_id: "a" }),
    picture({ ...whole, media_type: "image/jpeg" }),
    picture({ ...whole, data: "https://example.org/a.png" }),
    says([{ type: "text", text: "x".repeat(1_000_000) }]),
  ];
  for (const more of refused) assert.notEqual(why(of(HAIKU).hold("A", asked(more))), "sent", JSON.stringify(more).slice(0, 80));
  assert.notEqual(why(guard({ ledger: join(folder, "guard-1"), stop: "no", model: HAIKU }).hold("A", asked(picture(whole)))), "sent");
  assert.throws(() => guard({ ledger: "", stop: "", model: "gpt-7" }), /none of the models/);
  assert.throws(() => guard({ ledger: "", stop: "", model: "toString" }), /none of the models/);

  // What a call holds and what it took, in billionths, by each model's own prices: 1,000 tokens written at the most.
  const holding = (model: string, body: string): number => {
    const one = of(model);
    assert.equal(why(one.hold("A", body)), "sent", model);
    return one.spent();
  };
  for (const [model, read, wrote] of [["gpt-6-luna", 250, 500], ["gpt-6.1-terra", 2_500, 5_000], ["gpt-6.2-sol", 5_000, 10_000]] as const)
    assert.equal(holding(model, body({ model })), body({ model }).length * read + 1000 * wrote);
  assert.equal(holding(HAIKU, asked()), (asked().length + 500) * 200 + 1000 * 500);
  const pictured = asked(picture(whole));
  assert.equal(holding(HAIKU, pictured), (pictured.length - whole.data.length + 30_000 + 500) * 200 + 1000 * 500);
  const longer = asked(says([{ type: "text", text: "x".repeat(100_000) }]));
  assert.equal(holding(HAIKU, longer), (longer.length + 500) * 1_000 + 1000 * 2_500);
  const longest = body({ input: "x".repeat(272_000) });
  assert.equal(holding(MODEL, longest), longest.length * 500 + 1000 * 750);

  const took = (model: string, sends: string, usage: object | undefined): number | null => {
    const one = of(model);
    const it = one.hold("A", sends);
    assert.ok(it.ok);
    return one.settle(it.call, { usage });
  };
  const use = { input_tokens: 10, cache_creation_input_tokens: 40, cache_read_input_tokens: 50, output_tokens: 10 };
  const kept = { ...use, cache_creation: { ephemeral_5m_input_tokens: 10, ephemeral_1h_input_tokens: 30 } };
  assert.equal(took(HAIKU, asked(), use), 100 * 200 + 10 * 500);
  assert.equal(statedCost(HAIKU, { usage: use }), 10 * 100 + 40 * 125 + 50 * 10 + 10 * 500);
  assert.equal(statedCost(HAIKU, { usage: kept }), 10 * 100 + 10 * 125 + 30 * 200 + 50 * 10 + 10 * 500);
  assert.equal(took(HAIKU, longer, { ...use, cache_read_input_tokens: 99_951 }), 100_001 * 1_000 + 10 * 2_500, "what comes from the cache counts to the length");
  for (const odd of [undefined, {}, { input_tokens: 10 }, { ...use, cache_read_input_tokens: "50" }, { ...use, cache_creation_input_tokens: -1 }])
    assert.equal(took(HAIKU, asked(), odd), null, "a use that isn't whole goes on counting as all it could");
  const cached = { input_tokens: 100, input_tokens_details: { cached_tokens: 50, cache_write_tokens: 40 }, output_tokens: 10 };
  assert.equal(took("gpt-6.1-terra", body({ model: "gpt-6.1-terra" }), cached), 100 * 2_500 + 10 * 5_000);
  assert.equal(statedCost("gpt-6.1-terra", { usage: cached }), 10 * 1_000 + 40 * 1_250 + 50 * 50 + 10 * 5_000);
  const quick = of(HAIKU);
  const [early, broken] = [quick.hold("A", asked()), quick.hold("A", asked())];
  assert.ok(early.ok && broken.ok);
  assert.equal(quick.settle(early.call, { type: "error", error: { type: "rate_limit_error" } }, 429), 0);
  assert.equal(quick.settle(broken.call, { type: "error", error: { type: "overloaded_error" } }, 529), null);
  assert.match(why(of(HAIKU, { step: 600_000, all: 10e9 }).hold("A", asked())), /ceiling for a step/);
  assert.deepEqual([undefined, "0.5", "900"].map((most) => lowered(FULL_TRIAL, most)), [FULL_TRIAL, 0.5e9, FULL_TRIAL]);
  for (const most of ["", "0", "-1", "much"]) assert.throws(() => lowered(FULL_TRIAL, most));
  for (const [model, { prices, long }] of Object.entries(MODELS))
    for (const metered of Object.keys(prices) as (keyof typeof prices)[])
      assert.ok(Number((long?.prices ?? prices)[metered]) >= Number(prices[metered]) && Number(prices[metered]) > 0, `${model} ${metered}`);
  say("Anthropic's form is held to as strictly, and each model to its own prices, a long call to its dearer ones");

  // The chat form, as Google's AIs are asked in it.
  const HELIUM = "gemini-helium";
  const chat = (more: object = {}) =>
    JSON.stringify({ model: HELIUM, messages: [{ role: "system", content: "Look." }, { role: "user", content: "chairs" }], max_tokens: 1000, stream: false, ...more });
  const only = (message: object) => ({ messages: [message] });
  const drawn = (image_url: unknown, more: object = {}) => only({ role: "user", content: [{ type: "image_url", image_url, ...more }] });
  const url = `data:image/png;base64,${whole.data}`;
  const signed = { extra_content: { google: { thought_signature: "a" } } };
  const call = { id: "one", type: "function", function: { name: "search", arguments: "{}" } };
  const search = { type: "function", function: { name: "search", description: "Finds.", parameters: { type: "object" } } };
  const goes: readonly object[] = [
    {},
    { tools: [search] },
    drawn({ url }),
    only({ role: "user", content: [{ type: "text", text: "chairs" }] }),
    only({ role: "tool", tool_call_id: "one", content: "none" }),
    only({ role: "assistant", tool_calls: [{ ...call, ...signed }, call] }),
    only({ role: "assistant", content: "Seven.", refusal: null, audio: null, ...signed }),
  ];
  for (const more of goes) assert.equal(why(of(HELIUM).hold("A", chat(more))), "sent", JSON.stringify(more));
  const stays: readonly object[] = [
    { model: "gemini-4-carbon" },
    { model: "gemini-3.5-flash-lite" },
    { model: MODEL },
    { max_tokens: undefined },
    { max_tokens: 0 },
    { max_tokens: 2_001 },
    { max_tokens: undefined, max_completion_tokens: 1000 },
    { stream: true },
    ...["service_tier", "extra_body", "google", "cached_content", "reasoning_effort", "web_search_options", "n", "modalities", "store", "stream_options"].map((field) => ({ [field]: "any" })),
    { tools: [{ type: "google_search" }] },
    { tools: [{ google_search: {} }] },
    { tools: [{ ...search, google_search: {} }] },
    { tools: [{ type: "function" }] },
    { messages: "chairs" },
    { messages: ["chairs"] },
    only({ role: "developer", content: "chairs" }),
    only({ role: "system", content: [{ type: "text", text: "Look." }] }),
    only({ role: "user", content: "chairs", name: "a" }),
    only({ role: "user", content: [{ type: "text", text: "chairs", cache_control: {} }] }),
    only({ role: "user", content: [{ type: "input_audio", input_audio: { data: "a", format: "wav" } }] }),
    only({ role: "user", content: [{ type: "file", file: { file_id: "a" } }] }),
    only({ role: "tool", tool_call_id: "one", content: [{ type: "image_url", image_url: { url } }] }),
    only({ role: "assistant", content: [{ type: "image_url", image_url: { url } }] }),
    only({ role: "assistant", content: "Seven.", audio: { id: "a" } }),
    only({ role: "assistant", tool_calls: [{ ...call, type: "custom" }] }),
    only({ role: "assistant", tool_calls: [{ ...call, extra_content: { google: { file: { uri: "a" } } } }] }),
    drawn({ url: "https://example.org/a.png" }),
    drawn({ url: "data:image/jpeg;base64,iVBORw0KGgo=" }),
    drawn({ url, detail: "high" }),
    drawn({ url }, { media_resolution: "ultra_high" }),
    drawn(url),
    only({ role: "user", content: "x".repeat(1_000_000) }),
  ];
  for (const more of stays) assert.notEqual(why(of(HELIUM).hold("A", chat(more))), "sent", JSON.stringify(more).slice(0, 80));
  assert.notEqual(why(guard({ ledger: join(folder, "guard-1"), stop: "no", model: HELIUM }).hold("A", chat(drawn({ url })))), "sent");
  const LITE = "gemini-3.5-flash-lite";
  assert.equal(holding(HELIUM, chat()), (chat().length + 2_000) * 1_875 + 1000 * 7_500);
  assert.equal(holding(LITE, chat({ model: LITE })), (chat({ model: LITE }).length + 2_000) * 300 + 1000 * 2_500);
  assert.equal(holding(HELIUM, chat(drawn({ url }))), (chat(drawn({ url })).length - url.length + 30_000 + 2_000) * 1_875 + 1000 * 7_500);
  // What was thought is charged as written, whether it is in the total alone or in what was said too.
  const apart = { prompt_tokens: 100, completion_tokens: 10, total_tokens: 150, prompt_tokens_details: { cached_tokens: 60 } };
  assert.equal(took(HELIUM, chat(), apart), 100 * 1_875 + 50 * 7_500);
  assert.equal(statedCost(HELIUM, { usage: apart }), 40 * 1_500 + 60 * 75 + 50 * 7_500);
  assert.equal(took(HELIUM, chat(), { ...apart, completion_tokens: 50, completion_tokens_details: { reasoning_tokens: 40 } }), 100 * 1_875 + 50 * 7_500);
  const unsure: readonly object[] = [
    { total_tokens: undefined },
    { completion_tokens: undefined },
    { prompt_tokens: "100" },
    { total_tokens: 105 },
    { total_tokens: 90 },
    { completion_tokens_details: { reasoning_tokens: 60 } },
    { prompt_tokens_details: { cached_tokens: 101 } },
  ];
  for (const more of unsure) assert.equal(took(HELIUM, chat(), { ...apart, ...more }), null, JSON.stringify(more));
  // Its own word for a call over a limit is let off, by itself or in a list of one, and nothing else.
  const limit = { error: { code: 429, message: "Slow down.", status: "RESOURCE_EXHAUSTED" } };
  const turned = (answer: unknown, status: number) => {
    const one = of(HELIUM);
    const it = one.hold("A", chat());
    assert.ok(it.ok);
    return one.settle(it.call, answer, status);
  };
  assert.deepEqual([turned(limit, 429), turned([limit], 429)], [0, 0]);
  for (const [answer, status] of [
    [limit, 503],
    [[limit, limit], 429],
    [{ error: { code: 429 } }, 429],
    [{ success: false, error: [{ code: 2003, message: "Rate limited" }] }, 429],
    [{ error: { code: 400, status: "INVALID_ARGUMENT" } }, 400],
    [null, 429],
  ] as const)
    assert.equal(turned(answer, status), null, JSON.stringify(answer));
  say("the chat form of Google's AIs is held to as strictly, and what the AI thought counts as written");
}

/** An answer that comes while the ledger can't be written: it is paid for and kept, and all that was held for it counts. */
export async function checkKept(folder: string, say: (line: string) => void): Promise<void> {
  const ledger = join(folder, "guard-kept");
  newLedger(ledger);
  const held = guard({ ledger, stop: `${ledger}.stop` });
  const told: string[] = [];
  const call = { step: "A", provider: "openai", endpoint: "responses", headers: {}, query: JSON.parse(body()) };
  const said = JSON.stringify({ usage: { input_tokens: 10, output_tokens: 10 } });
  let holds = 0;
  const answer = await sent(held, async () => {
    holds = held.spent();
    writeFileSync(`${ledger}.lock`, "");
    return new Response(said);
  }, call, (line) => told.push(line));
  rmSync(`${ledger}.lock`);
  assert.equal(await answer.text(), said);
  assert.match(told.join("\n"), /^sent: status 200, its cost can't be written down \(EEXIST.*\), all it could counts$/);
  assert.ok(holds > 500_000);
  assert.equal(held.spent(), holds);
  say("a ledger that another program has is waited for a little, and an answer whose cost can't be written is kept and counts whole");
}

/** What goes out by HTTPS, with nothing let out: each provider's one door, and no header but those named. */
export async function checkDoors(say: (line: string) => void): Promise<void> {
  const real = globalThis.fetch;
  const went: { url: string; headers: Record<string, string> }[] = [];
  globalThis.fetch = (async (url: string, { headers }: { headers: Record<string, string> }) => {
    went.push({ url, headers });
    return new Response("{}");
  }) as never;
  try {
    const send = overHttps({ account: "an-account", gateway: "a-gateway", key: "an-alias" });
    const headers = { "anthropic-version": "2023-06-01", "x-api-key": "none", authorization: "none" };
    const call = { step: "A", headers, query: {} };
    await send({ ...call, provider: "openai", endpoint: "responses" }, "{}");
    await send({ ...call, provider: "anthropic", endpoint: "v1/messages" }, "{}");
    await send({ ...call, provider: "google-ai-studio", endpoint: "v1beta/openai/chat/completions" }, "{}");
    for (const [provider, endpoint] of [["google-ai-studio", "v1beta/openai/images/generations"], ["compat", "chat/completions"], ["anthropic", "responses"], ["openai", "v1/messages"], ["anthropic", "v1/messages/batches"], ["toString", ""]] as const)
      assert.throws(() => send({ ...call, provider, endpoint }, "{}"), /another door/);
  } finally {
    globalThis.fetch = real;
  }
  assert.deepEqual(went.map(({ url }) => new URL(url).pathname), ["/v1/an-account/a-gateway/openai/responses", "/v1/an-account/a-gateway/anthropic/v1/messages", "/v1/an-account/a-gateway/google-ai-studio/v1beta/openai/chat/completions"]);
  assert.deepEqual(went[1]?.headers, { "anthropic-version": "2023-06-01", "content-type": "application/json", "cf-aig-byok-alias": "an-alias" });
  assert.deepEqual(Object.keys(went[2]?.headers ?? {}).filter((name) => /key|auth/i.test(name)), []);
  say("each provider has one door at the gateway, and no key goes with a call");
}
