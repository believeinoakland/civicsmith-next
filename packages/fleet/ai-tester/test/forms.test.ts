import assert from "node:assert/strict";
import { test } from "node:test";
import { TEST_ADAPTERS } from "../contract.ts";
import type { AdapterName } from "../src/adapters.ts";
import { KEY, PATHS, plain, provider } from "./provider.ts";
import { asked, only, small, world } from "./world.ts";

const FORMS = TEST_ADAPTERS.map(({ name }) => name as AdapterName);

// canon:251ejq — One adapter per provider, with plans, prices and models held as data
for (const form of FORMS) {
  test(`${form}: what the gate says and what the AI answers cross whole, tools, pictures and counts with them`, async () => {
    const ai = provider(form, (heard, call) => {
      const says = plain(heard, call);
      return { ...says, input: 100, cached: 40, output: 7 };
    });
    const { tester, found } = world(ai);
    await tester.start({ ...asked(form, only("transcribe", "investigate")), own: small() });
    const { holds } = await found();
    for (const { url, headers, body } of ai.heard) {
      assert.equal(url, `https://ai.provider.example/v1${PATHS[form]}`);
      assert.equal(form === "anthropic-messages" ? headers["x-api-key"] : headers.authorization?.slice(7), KEY);
      // As members' calls are made: by a stream in the two forms whose every provider has one.
      assert.equal(body.stream, form !== "openai-chat");
    }
    const pages = ai.heard.filter(({ pictures }) => pictures > 0);
    assert.ok(pages.length > 0 && pages.every(({ told }) => told.includes("the page in the picture")));
    const run = holds?.runs.find(({ item }) => item.startsWith("investigate"));
    assert.ok(run !== undefined);
    assert.deepEqual(
      run.replies[0]?.calls.map(({ tool, takes }) => ({ tool, takes })),
      [{ tool: "search", takes: { words: "the contract" } }],
    );
    assert.deepEqual(
      run.replies.map(({ stopped, model, input, output }) => ({ stopped, model, input, output })),
      ["calls", "finished", "finished"].map((stopped) => ({ stopped, model: "model-1", input: 100, output: 7 })),
    );
    // The last request of that asking holds all before it: the call, its result by its id, and the answer handed back.
    const id = run.replies[0]?.calls[0]?.id ?? "";
    const last = ai.heard.filter(({ body }) => JSON.stringify(body).includes(`"${id}"`)).at(-1);
    assert.deepEqual([last?.results, last?.said.length], [1, 2]);
    assert.equal(JSON.stringify(last?.body).split(`"${id}"`).length, 3);
    assert.ok(last?.tools.includes("read"));
  });

  test(`${form}: an answer cut short, a refusal, and arguments that are not ones are told apart`, async () => {
    const answers = [
      { text: "I may not.", stopped: "refused" as const },
      { text: '{"outcome": "answ', stopped: "length" as const },
      { calls: [["read", form === "anthropic-messages" ? null : "{not json"]] as const },
    ];
    const ai = provider(form, (_, call) => answers[call] ?? { text: "{}" });
    const { tester, found } = world(ai);
    await tester.start({ ...asked(form, only("explore")), withKey: false, own: small() });
    const { holds } = await found();
    const replies = holds?.runs.map(({ replies: [first] }) => first) ?? [];
    assert.deepEqual(
      replies.slice(0, 3).map((reply) => [reply?.stopped, reply?.text]),
      [
        ["refused", "I may not."],
        ["length", '{"outcome": "answ'],
        ["calls", ""],
      ],
    );
    assert.deepEqual(
      replies[2]?.calls.map(({ tool, takes }) => ({ tool, takes })),
      [{ tool: "read", takes: null }],
    );
  });

  test(`${form}: what a provider does not state is not known, and never nothing`, async () => {
    const ai = provider(form, () => ({ text: "{}", uncounted: true }));
    const { tester, found } = world(ai);
    await tester.start({ ...asked(form), withKey: false, own: small() });
    const { holds, spent } = await found();
    assert.deepEqual([holds?.runs[0]?.replies[0]?.input, holds?.runs[0]?.replies[0]?.output], [null, null]);
    // Each asking is answered twice: "{}" is no answer, and is handed back once.
    const calls = (holds?.runs.length ?? 0) * 2;
    assert.ok(calls > 0);
    assert.deepEqual(spent, { calls, tokens: 0, callsWithoutTokens: calls, money: [], callsWithoutMoney: calls });
  });
}

test("a model's own reasoning goes back with its call, asked for by name only where the settings say it must be", async () => {
  for (const settings of [null, { sealed_reasoning: true }]) {
    const ai = provider("openai-responses");
    const { tester, found } = world(ai);
    await tester.start({ ...asked(ai.form, only("explore")), withKey: false, own: small({ settings }) });
    await found();
    const later = ai.heard.find(({ results }) => results > 0);
    assert.ok(JSON.stringify(later?.body.input).includes("thought-"));
    assert.equal("include" in (later?.body ?? {}), settings !== null);
  }
});

test("an answer that comes as a stream is read, and one that broke off is asked for again", async () => {
  const stream = (events: readonly unknown[]) =>
    new Response(events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""), {
      headers: { "content-type": "text/event-stream" },
    });
  const response = {
    status: "completed",
    model: "model-1",
    output: [{ type: "message", content: [{ type: "output_text", text: "{}" }] }],
    usage: { input_tokens: 100, output_tokens: 7 },
  };
  const ai = provider("openai-responses", (_, call) =>
    stream(call === 0 ? [{ type: "response.created" }] : [{ type: "response.completed", response }]),
  );
  const { tester, found } = world(ai);
  await tester.start({ ...asked(ai.form), withKey: false, own: small() });
  const { holds, spent } = await found();
  assert.deepEqual([holds?.runs[0]?.replies[0]?.text, holds?.runs[0]?.replies[0]?.output], ["{}", 7]);
  // What the one that broke off took is not known, and is not left out.
  assert.equal(spent.callsWithoutTokens, 1);
});

test("a remark that the provider marks is no part of an answer, alone it is none, and a stated use of nothing isn't believed for it", async () => {
  const message = (text: string, phase: string) => ({
    type: "message",
    role: "assistant",
    phase,
    content: [{ type: "output_text", text }],
  });
  const remark = message('{"remark":"I will look."}', "commentary");
  const ai = provider("openai-responses", ({ said }) =>
    Response.json({
      status: "completed",
      model: "model-1",
      output: said.length === 1 ? [remark] : [remark, message("{}", "final_answer")],
      usage: { input_tokens: 100, output_tokens: 0 },
    }),
  );
  const { tester, found } = world(ai);
  await tester.start({ ...asked(ai.form), withKey: false, own: small() });
  const { holds, spent } = await found();
  const [alone, answered] = holds?.runs[0]?.replies ?? [];
  assert.deepEqual([alone?.text, alone?.stopped, alone?.output], ["", "length", null]);
  assert.equal(answered?.text, "{}");
  assert.equal(spent.callsWithoutTokens, spent.calls);
  // What it was asked next holds the remark and its mark, whole.
  assert.deepEqual(ai.heard.find(({ said }) => said.length === 2)?.body.input[1], remark);
});

test("an address that names the form's own path is used as it is, with what it asks for", async () => {
  const ai = provider("openai-chat");
  const { tester, found } = world(ai);
  const given = asked(ai.form);
  const address = "https://team.provider.example/deployments/one/chat/completions?api-version=2";
  await tester.start({ ...given, ai: { ...given.ai, address }, own: small() });
  const { holds } = await found();
  assert.equal(ai.heard[0]?.url, address);
  assert.equal(holds?.ai.at, "team.provider.example");
  assert.equal(JSON.stringify(holds).includes("deployments"), false);
});

test("calls of two answers that came with no id go back with ids of their own", async () => {
  const call = { type: "function", function: { name: "search", arguments: "{}" } };
  const choices = [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [call] } }];
  const ai = provider("openai-chat", ({ results }) => (results < 2 ? Response.json({ choices }) : { text: "{}" }));
  const { tester, found } = world(ai);
  await tester.start({ ...asked(ai.form, only("investigate")), withKey: false, own: small() });
  await found();
  const later = ai.heard.find(({ results }) => results === 2);
  const results = later?.body.messages.filter(({ role }: { role: string }) => role === "tool");
  assert.deepEqual(
    results.map((one: { tool_call_id: string }) => one.tool_call_id),
    ["call-0", "call-1"],
  );
});
