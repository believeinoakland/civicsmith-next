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
      assert.equal(body.stream, false);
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
    assert.deepEqual(spent, { calls: 4, tokens: 0, callsWithoutTokens: 4, money: [], callsWithoutMoney: 4 });
  });
}

test("a model's own reasoning goes back with its call, and the field that asks for it is dropped where it is refused", async () => {
  const takes = provider("openai-responses");
  const first = world(takes);
  await first.tester.start({ ...asked(takes.form, only("explore")), withKey: false, own: small() });
  await first.found();
  const later = takes.heard.find(({ results }) => results > 0);
  assert.ok(JSON.stringify(later?.body.input).includes("thought-"));

  const refuses = provider("openai-responses", (heard, call) =>
    heard.body.include === undefined
      ? plain(heard, call)
      : new Response(JSON.stringify({ error: { message: "Encrypted content is not supported with this model." } }), {
          status: 400,
        }),
  );
  const second = world(refuses);
  await second.tester.start({ ...asked(refuses.form, only("explore")), withKey: false, own: small() });
  const { measure } = await second.found();
  assert.equal(measure.parts.explore?.unfinished, 0);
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
