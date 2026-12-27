// Each way an account presents itself, and one question asked once.

import assert from "node:assert/strict";
import type { ConnectionName, GatewayProvider, ProviderCall, ProviderId } from "@civicsmith/fleet-keyholder";
import type { AnswerEvent, ProgramId, SignInRef } from "@civicsmith/fleet-provider-programs";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ADAPTERS,
  type Adapter,
  type AiAsked,
  type Asking,
  CALL_MINUTES,
  type OneAsk,
  type Presents,
  type Unread,
} from "../../contract.ts";
import { accountsIn } from "../../src/worker/accounts.ts";
import { Once } from "../../src/worker/once.ts";
import { type SendDeps, type Sent, sender, settingsOf, type ToSend } from "../../src/worker/send.ts";
import { toldOf } from "../../src/worker/told.ts";
import { AI, DONE, desk, gateway, LEAVE, only, says, signal, type World, world } from "./world.ts";

const adapterOf = (name: string): Adapter => ADAPTERS.find((one) => one.name === name) as Adapter;
const PROGRAM = "codex" as ProgramId;
const SIGN_IN = { signIn: "s1", member: "m1", holder: "planted-holder" } as unknown as SignInRef;
const KEYHOLDER: Presents = {
  by: "keyholder",
  provider: "openai-chatgpt" as ProviderId,
  connection: "conn-1" as ConnectionName,
};

const deps = (more: Partial<SendDeps> = {}): SendDeps => ({
  fetch: async () => Response.json(says(DONE)),
  ai: null,
  gateway: null,
  keyholder: { call: async () => ({ ok: false, code: "keyholder-absent" }) },
  programs: { ask: async () => ({ ok: false, code: "worker-absent" }) },
  accounts: new Map(),
  now: () => 0,
  limit: () => new AbortController().signal,
  claim: async () => true,
  release: async () => undefined,
  ...more,
});
const toSend = (presents: Presents, ai: Partial<AiAsked> = {}): ToSend => {
  const asked = { ...AI, ...ai };
  const adapter = adapterOf(asked.adapter.name);
  const asking: Asking = {
    model: asked.model,
    settings: settingsOf(asked),
    told: "TOLD",
    tools: [],
    answer: null,
    turns: [{ from: "us", messages: [{ kind: "words", text: "ASKED" }] }],
    endUser: null,
    mostWritten: 9,
    mostSearches: 0,
  };
  const outgoing = adapter.write(asking);
  return {
    call: "call-1",
    ai: asked,
    adapter,
    presents,
    outgoing,
    turns: asking.turns,
    conversation: "steady",
    until: Number.POSITIVE_INFINITY,
  };
};
const sent = async (given: Partial<SendDeps>, call: ToSend): Promise<Sent> => {
  const came = await sender(deps(given)).send(call);
  assert.ok(came !== "busy");
  return came;
};
const textOf = ({ got }: Sent) => (got !== null && "text" in got ? got.text : got);
const chat = (name: string, door: string | null): Partial<AiAsked> => ({
  adapter: { name, settings: {} },
  door: door as AiAsked["door"],
});

type Reached = { url: string; init: RequestInit };
const fetches = () => {
  const reached: Reached[] = [];
  const fetch = async (url: string, init: RequestInit) => {
    reached.push({ url, init });
    return Response.json(says(DONE));
  };
  return { reached, fetch };
};

/** A question asked once, over the object's own storage. */
const once = (w: World, more: Partial<SendDeps>) => {
  const make = () =>
    new Once({
      storage: w.storage,
      sender: sender(deps({ now: () => w.clock.ms, ...more })),
      adapters: ADAPTERS,
      now: () => w.clock.ms,
      draw: () => "drawn",
      pause: async (ms) => void (w.clock.ms += ms),
      schedule: (also) => w.stretch.schedule(also),
    });
  return { make, one: make() };
};
const ASK: OneAsk = {
  call: "call-1",
  ai: AI,
  leave: LEAVE,
  told: "TOLD",
  messages: [{ kind: "words", text: "ASKED" }],
  answer: null,
};

export const Cases = casesObject({
  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "at a door the gateway is asked for its provider by the door's own path, bound and conversation": async () => {
    const { ai, heard } = gateway(() => says(DONE));
    const by: Presents = { by: "gateway", place: "key-1" };
    const given = { ai, gateway: "team" };
    await sent(given, toSend(by, chat("openai-chat", "opencode-go")));
    await sent(given, toSend(by, chat("openai-chat", "cerebras")));
    await sent(given, toSend(by, chat("anthropic-messages", "deepseek")));
    assert.deepEqual(
      heard.map(({ provider, endpoint }) => [provider, endpoint]),
      [
        ["custom-civicsmith-opencode", "inference/go/openai/v1/chat/completions"],
        ["cerebras", "chat/completions"],
        ["deepseek", "anthropic/v1/messages"],
      ],
    );
    assert.deepEqual(
      heard.map(({ headers }) => headers["x-opencode-session"]),
      ["steady", undefined, undefined],
    );
    assert.deepEqual(
      heard.map(({ body }) => [body.max_tokens, body.max_completion_tokens]),
      [
        [undefined, undefined],
        [undefined, 9],
        [9, undefined],
      ],
    );
    assert.equal(textOf(await sent(given, toSend(by, chat("anthropic-messages", "openai")))) !== DONE, true);
    assert.equal(heard.length, 3);
  },

  // canon:jg6v82 — Test an AI that isn't listed
  "a team's own AI with a key at the gateway is asked for the path of its own address, by the gateway's name for its host":
    async () => {
      const { ai, heard } = gateway(() => says(DONE));
      const own = { ...chat("openai-responses", null), door: { gateway: "custom-ours" as GatewayProvider } };
      const ask = (address: string | null) =>
        sent({ ai, gateway: "team" }, toSend({ by: "gateway", place: "key-1" }, { ...own, address }));
      for (const address of ["https://ai.example.org/v1", "https://ai.example.org/v1/responses?team=1"])
        assert.equal(textOf(await ask(address)), DONE);
      assert.deepEqual(
        heard.map(({ provider, endpoint }) => [provider, endpoint]),
        [
          ["custom-ours", "v1/responses"],
          ["custom-ours", "v1/responses?team=1"],
        ],
      );
      assert.deepEqual((await ask(null)).got, { what: "form_refused" });
    },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "by the keyholder a call names the connection and a route of its provider, one at a time to a sign-in": async () => {
    const asked: ProviderCall[] = [];
    const held = new Set<string>();
    const given: Partial<SendDeps> = {
      keyholder: {
        call: async (request) => {
          asked.push(request);
          assert.equal(held.size, 1);
          const body = `data: ${JSON.stringify({ type: "response.completed", response: says(DONE) })}\n\n`;
          return {
            ok: true,
            status: 200,
            headers: { "content-type": "text/event-stream" },
            body: new Response(body).body,
          };
        },
      },
      claim: async (name) => !held.has(name) && held.add(name).size > 0,
      release: async (name) => void held.delete(name),
    };
    const call = toSend(KEYHOLDER, chat("openai-chatgpt", null));
    const came = await sent(given, call);
    assert.deepEqual([textOf(came), came.charged], [DONE, "account"]);
    assert.deepEqual([asked[0]?.connection, asked[0]?.route], ["conn-1", "responses"]);
    assert.equal(held.size, 0);
    held.add("openai-chatgpt:conn-1");
    assert.equal(await sender(deps(given)).send(call), "busy");
    assert.equal(asked.length, 1);
  },

  "a keyholder that made no call says why, and what was never sent took nothing": async () => {
    for (const [code, what, reached] of [
      ["token-lapsed", "credential_refused", false],
      ["not-connected", "credential_refused", false],
      ["body-too-large", "too_long", false],
      ["route-not-offered", "form_refused", false],
      ["provider-unavailable", "down", true],
      ["answer-unreadable", null, true],
    ] as const) {
      const came = await sent(
        { keyholder: { call: async () => ({ ok: false, code }) } },
        toSend(KEYHOLDER, chat("openai-chatgpt", null)),
      );
      assert.deepEqual([came.got, came.reached], [what === null ? null : { what }, reached], code);
    }
  },

  "a provider's program is asked with its sign-in, and its words, use and failures are read": async () => {
    const by: Presents = { by: "program", program: PROGRAM, signIn: SIGN_IN };
    const ai = chat("program-codex", null);
    const heard: unknown[] = [];
    const through = (...events: readonly AnswerEvent[]): Partial<SendDeps> => ({
      programs: {
        ask: async (request) => {
          heard.push(request);
          return {
            ok: true,
            version: "1",
            events: (async function* () {
              yield* events;
            })(),
          };
        },
      },
    });
    const use = { input: 10, cached: 4, output: 3 };
    const came = await sent(
      through({ kind: "text", text: "Hel" }, { kind: "text", text: "lo" }, { kind: "done", whole: true, use }),
      toSend(by, ai),
    );
    assert.ok(came.got !== null && "text" in came.got);
    const { text, stopped, metered } = came.got;
    assert.deepEqual(
      [text, stopped, metered.input, metered.cache_read, metered.output, metered.search],
      ["Hello", "finished", 6, 4, 3, null],
    );
    assert.deepEqual(Object.keys(heard[0] as object).sort(), ["ask", "holder", "member", "signIn"]);
    for (const [code, got] of [
      ["signed-out", { what: "credential_refused" }],
      ["plan-limit", { what: "limit", until: null }],
      ["model-refused", { what: "model_gone" }],
      ["time-limit", { what: "down" }],
      ["tool-tried", null],
      ["cut-off", null],
    ] as const)
      assert.deepEqual((await sent(through({ kind: "failed", code, use: null }), toSend(by, ai))).got, got, code);
    const refuses = (code: "busy" | "sign-in-unknown" | "prompt-too-long" | "answer-unreadable") => ({
      programs: { ask: async () => ({ ok: false, code }) as const },
    });
    assert.equal(await sender(deps(refuses("busy"))).send(toSend(by, ai)), "busy");
    assert.deepEqual((await sent(refuses("sign-in-unknown"), toSend(by, ai))).got, { what: "credential_refused" });
    assert.deepEqual((await sent(refuses("prompt-too-long"), toSend(by, ai))).got, { what: "too_long" });
    // It may have been asked: of what it took nothing is known, and no trouble of the account's is made up.
    const unreadable = await sent(refuses("answer-unreadable"), toSend(by, ai));
    assert.deepEqual([unreadable.got, unreadable.reached], [null, true]);
    // What a program states of an answer that failed is told.
    const failed = await sent(through({ kind: "failed", code: "cut-off", use }), toSend(by, ai));
    const told = toldOf({ call: "call-1", connecting: 7, at: "" }, failed);
    assert.deepEqual(
      [told.ended, told.metered.input, told.metered.cache_read, told.metered.output],
      ["failed", 6, 4, 3],
    );
    assert.equal(told.metered.search, null);
  },

  "a program that goes on past the longest a call may take is left, and its work is ended": async () => {
    const limit = new AbortController();
    let isLeft = false;
    const events: AsyncIterable<AnswerEvent> = {
      [Symbol.asyncIterator]: () => ({
        next: () => new Promise(() => undefined),
        return: async () => {
          isLeft = true;
          return { done: true, value: undefined };
        },
      }),
    };
    const given = {
      programs: { ask: async () => ({ ok: true, version: "1", events }) as const },
      limit: () => limit.signal,
    };
    const sending = sent(
      given,
      toSend({ by: "program", program: PROGRAM, signIn: SIGN_IN }, chat("program-codex", null)),
    );
    setTimeout(() => limit.abort(), 5);
    assert.deepEqual((await sending).got, { what: "down" });
    assert.ok(isLeft);
  },

  "a call by the keyholder, or to a program, that is not answered within the longest a call may take is left":
    async () => {
      const over = AbortSignal.abort();
      let isLeft = false;
      const never = new Promise<never>(() => undefined);
      const body = new ReadableStream({
        cancel: () => {
          isLeft = true;
        },
      });
      const byKeyholder = toSend(KEYHOLDER, chat("openai-chatgpt", null));
      const byProgram = toSend({ by: "program", program: PROGRAM, signIn: SIGN_IN }, chat("program-codex", null));
      const released: string[] = [];
      const release = async (name: string) => void released.push(name);
      for (const [given, call] of [
        [{ keyholder: { call: () => never }, release }, byKeyholder],
        [{ keyholder: { call: async () => ({ ok: true, status: 200, headers: {}, body }) }, release }, byKeyholder],
        [{ programs: { ask: () => never } }, byProgram],
      ] as const satisfies readonly (readonly [Partial<SendDeps>, ToSend])[]) {
        const came = await sent({ ...given, limit: () => over }, call);
        assert.deepEqual([came.got, came.reached], [{ what: "down" }, true]);
      }
      assert.equal(released.length, 2);
      await Promise.resolve();
      assert.ok(isLeft);

      // A body that begins and never ends is left once the time is over.
      const limit = new AbortController();
      const reading = signal();
      const endless = new ReadableStream({ pull: () => (reading.on(), never) }, { highWaterMark: 0 });
      const sending = sent(
        {
          keyholder: { call: async () => ({ ok: true, status: 200, headers: {}, body: endless }) },
          limit: () => limit.signal,
        },
        byKeyholder,
      );
      await reading.came;
      limit.abort();
      assert.deepEqual((await sending).got, { what: "down" });
    },

  "an answer stands though its sign-in could not be let go, and nothing goes out where none could be held":
    async () => {
      let calls = 0;
      const keyholder: SendDeps["keyholder"] = {
        call: async () => {
          calls += 1;
          const body = `data: ${JSON.stringify({ type: "response.completed", response: says(DONE) })}\n\n`;
          const headers = { "content-type": "text/event-stream" };
          return { ok: true, status: 200, headers, body: new Response(body).body };
        },
      };
      const fails = async () => Promise.reject(new Error("no object"));
      const call = toSend(KEYHOLDER, chat("openai-chatgpt", null));
      assert.equal(textOf(await sent({ keyholder, release: fails }, call)), DONE);
      const unheld = await sent({ keyholder, claim: fails }, call);
      assert.deepEqual([unheld.got, unheld.reached, calls], [{ what: "down" }, false, 1]);
    },

  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  "the gateway's name for a call is kept though the answer breaks off": async () => {
    const broken = new ReadableStream({ start: (given) => given.error(new Error("broke")) });
    const { ai } = gateway(() => new Response(broken, { headers: { "cf-aig-log-id": "log-1" } }));
    const came = await sent({ ai, gateway: "team" }, toSend({ by: "gateway", place: "key-1" }));
    assert.deepEqual([came.got, came.log, came.charged], [{ what: "down" }, "log-1", "not_said"]);
  },

  "an account's own binding is called only where the installation lists it for that, and a store is told the secret's name":
    async () => {
      const federated = fetches();
      const store = fetches();
      const env = {
        TEAM_OPENAI: federated,
        VAULT: store,
        DESK: fetches(),
        OTHER: fetches(),
        PLAIN: fetches(),
        BROKEN: fetches(),
      };
      const setting = JSON.stringify({
        TEAM_OPENAI: { by: "federated" },
        VAULT: { by: "reference", address: "https://eu.api.example/v1" },
        // An address that can't be used, which is never passed over for the provider's usual one.
        PLAIN: { by: "reference", address: "http://eu.api.example/v1" },
        BROKEN: { by: "federated", address: "https://" },
        DESK: { by: "federated" },
        ABSENT: { by: "federated" },
      });
      const accounts = accountsIn(setting, env);
      assert.deepEqual([...accounts.keys()], ["TEAM_OPENAI", "VAULT"]);
      for (const wrong of [undefined, "{", "[]", '{"VAULT":1}']) assert.equal(accountsIn(wrong, env).size, 0);

      const byName = (name: string): Presents => ({ by: "federated", name });
      assert.equal(textOf(await sent({ accounts }, toSend(byName("TEAM_OPENAI")))), DONE);
      const [{ url, init } = { url: "", init: {} }] = federated.reached;
      assert.deepEqual([url, init.method, init.redirect], ["https://api.openai.com/v1/responses", "POST", "manual"]);
      await sent({ accounts }, toSend({ by: "reference", reference: { store: "VAULT", name: "openai-key" } }));
      const [{ url: at, init: how } = { url: "", init: {} }] = store.reached;
      assert.deepEqual(
        [at, new Headers(how.headers).get("x-secret-name")],
        ["https://eu.api.example/v1/responses", "openai-key"],
      );
      // One of the other kind, one not listed, the desk's, and one that is not there.
      for (const name of ["VAULT", "OTHER", "DESK", "ABSENT", "BROKEN"]) {
        const came = await sent({ accounts }, toSend(byName(name)));
        assert.deepEqual([came.got, came.reached], [{ what: "credential_refused" }, false], name);
      }
      assert.equal(store.reached.length, 1);
    },

  "the hosting platform's own AI is asked by its binding, and a team's own that needs no key at its own address":
    async () => {
      const run: unknown[] = [];
      const ai = {
        ...gateway(() => ({})).ai,
        run: async (model: string, inputs: Record<string, unknown>) => {
          run.push([model, "messages" in inputs]);
          return Response.json({ response: "Hello." });
        },
      };
      const builtIn = await sent(
        { ai },
        toSend({ by: "built_in" }, { model: "@cf/some/model", ...chat("workers-ai", null) }),
      );
      assert.deepEqual([textOf(builtIn), run], ["Hello.", [["@cf/some/model", true]]]);
      const own = fetches();
      await sent(
        { ai, fetch: own.fetch },
        toSend({ by: "built_in" }, { address: "https://ai.team.example/v1?api-version=2" }),
      );
      await sent(
        { ai, fetch: own.fetch },
        toSend({ by: "built_in" }, { address: "https://ai.team.example/x/responses" }),
      );
      assert.deepEqual(
        own.reached.map(({ url }) => url),
        ["https://ai.team.example/v1/responses?api-version=2", "https://ai.team.example/x/responses"],
      );
    },

  "where what a call needs is not installed no call goes out, and it is told of as failed": async () => {
    for (const presents of [
      { by: "gateway", place: "key-1" },
      KEYHOLDER,
      { by: "program", program: PROGRAM, signIn: SIGN_IN },
      { by: "federated", name: "X" },
      { by: "reference", reference: { store: "X", name: "y" } },
      { by: "built_in" },
    ] as const satisfies readonly Presents[]) {
      const name =
        presents.by === "program"
          ? "program-codex"
          : presents.by === "keyholder"
            ? "openai-chatgpt"
            : presents.by === "built_in"
              ? "workers-ai"
              : AI.adapter.name;
      const came = await sent({}, toSend(presents, { ...chat(name, "openai") }));
      assert.deepEqual([came.got, came.reached], [{ what: "credential_refused" }, false], presents.by);
    }
  },

  "an answer that breaks off, or is longer than any, is none, and nothing throws": async () => {
    const by: Presents = { by: "built_in" };
    const at = { address: "https://ai.team.example/v1" };
    const failing = async (response: () => Response | Promise<Response>) =>
      (await sent({ fetch: async () => response() }, toSend(by, at))).got;
    assert.deepEqual(await failing(() => Promise.reject(new Error("lost"))), { what: "down" });
    const broken = new ReadableStream({ start: (given) => given.error(new Error("broke")) });
    assert.deepEqual(await failing(() => new Response(broken)), { what: "down" });
    const endless = new ReadableStream({ pull: (given) => given.enqueue(new Uint8Array(4 * 1024 * 1024)) });
    assert.equal(await failing(() => new Response(endless)), null);
    assert.deepEqual(
      await failing(() => new Response(null, { status: 302, headers: { location: "https://x.example" } })),
      { what: "form_refused" },
    );
  },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  "one question is asked once under its id, however often it is asked for, and its answer is kept ten minutes": async (
    state,
  ) => {
    const { ai, heard } = gateway(() => says("Hello."));
    const { as, asked } = desk([]);
    const w = world(state, { desk: as, ai });
    const { make, one } = once(w, { ai, gateway: "team" });
    const [first, second] = await Promise.all([one.ask(ASK), one.ask(ASK)]);
    assert.deepEqual(first, second);
    assert.deepEqual(first.answer, { text: "Hello.", stopped: "finished", model: "model-1" });
    assert.deepEqual(
      first.calls.map(({ call, ended }) => [call, ended]),
      [["call-1", "answered"]],
    );
    w.clock.ms += 9 * 60_000;
    // The program woken again has it still.
    assert.deepEqual(await make().ask(ASK), first);
    assert.equal(heard.length, 1);
    // Told of besides, should the answer have been lost on the way.
    await w.wake();
    assert.ok(only(asked, "toldLater").some(({ call }) => call.call === "call-1" && call.metered.output === 5));
    w.clock.ms += 60_000;
    assert.equal(await one.tend(), null);
    assert.deepEqual(
      (await w.keys()).filter((key) => key.startsWith("once")),
      [],
    );
    assert.equal(w.written.join("").includes("key") || w.written.join("").includes("ASKED"), false);
  },

  "one question fails once and is not tried again, and its statement goes before it": async (state) => {
    const { as } = desk([]);
    const leave = { ...LEAVE, opening: { for: "one_member", statement: "S" } } as const;
    const answering = async (status: readonly number[]) => {
      await state.storage.deleteAll();
      const { ai, heard } = gateway((_, n) =>
        status[n] === 200 ? says('{"objects":false,"words":""}') : new Response("{}", { status: status[n] ?? 500 }),
      );
      const w = world(state, { desk: as, ai });
      const came = await once(w, { ai, gateway: "team" }).one.ask({ ...ASK, leave });
      return { came, calls: heard.length };
    };
    const { came, calls } = await answering([200, 503]);
    assert.deepEqual([came.answer, calls], [{ what: "down" }, 2]);
    assert.deepEqual(
      came.calls.map(({ call, opening }) => [call, opening?.objected]),
      [
        ["call-1:opening", false],
        ["call-1", undefined],
      ],
    );
    const refused = await answering([401]);
    assert.deepEqual([(refused.came.answer as Unread).what, refused.calls], ["credential_refused", 1]);
    assert.deepEqual(
      refused.came.calls.map(({ call, metered }) => [call, metered.input]),
      [
        ["call-1:opening", null],
        ["call-1", 0],
      ],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a call and the statement before it may each last as long as the contract says, and a call over it is told of as failed":
    async (state) => {
      const { ai } = gateway((_, n) =>
        n === 0 ? says('{"objects":false,"words":""}') : new Promise<object>(() => undefined),
      );
      const { as } = desk([]);
      const given: number[] = [];
      const limit = (ms: number) => (given.push(ms) === 1 ? new AbortController().signal : AbortSignal.timeout(5));
      const leave = { ...LEAVE, opening: { for: "one_member", statement: "S" } } as const;
      const { one } = once(world(state, { desk: as, ai }), { ai, gateway: "team", limit });
      const { answer, calls } = await one.ask({ ...ASK, leave });
      assert.deepEqual(given, [CALL_MINUTES * 60_000, CALL_MINUTES * 60_000]);
      assert.deepEqual([answer, calls.map(({ ended }) => ended)], [{ what: "down" }, ["answered", "failed"]]);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what leave was given for is over twice as long after it as one call may last, a busy sign-in waited for or not":
    async (state) => {
      const { as } = desk([]);
      const w = world(state, { desk: as, ai: null });
      const minute = 60_000;
      const began = w.clock.ms;
      const ends: number[] = [];
      const { one } = once(w, {
        claim: async (_, call) => w.clock.ms >= began + (call.endsWith(":opening") ? 4 : 18) * minute,
        limit: (ms) => {
          ends.push(w.clock.ms + ms - began);
          return new AbortController().signal;
        },
        keyholder: {
          call: async () => {
            if (ends.length === 1) w.clock.ms += CALL_MINUTES * minute;
            const answer = { type: "response.completed", response: says('{"objects":false,"words":""}') };
            const body = new Response(`data: ${JSON.stringify(answer)}\n\n`).body;
            return { ok: true, status: 200, headers: { "content-type": "text/event-stream" }, body };
          },
        },
      });
      const opening = { for: "one_member", statement: "S" } as const;
      const ai = { ...AI, ...chat("openai-chatgpt", null) };
      const { calls } = await one.ask({ ...ASK, ai, leave: { ...LEAVE, presents: KEYHOLDER, opening } });
      assert.deepEqual(ends, [(4 + CALL_MINUTES) * minute, 2 * CALL_MINUTES * minute]);
      assert.equal(calls.length, 2);
    },

  "a question under way when the platform stopped the program is not asked again, and its call is told as lost": async (
    state,
  ) => {
    const { ai, heard, heardOf } = gateway(() => new Promise<object>(() => undefined));
    const { as } = desk([]);
    const w = world(state, { desk: as, ai });
    const { make, one } = once(w, { ai, gateway: "team" });
    await heardOf(1, one.ask(ASK));
    const { answer, calls } = await make().ask(ASK);
    assert.deepEqual(
      [answer, calls.map(({ ended, metered }) => [ended, metered.input])],
      [{ what: "down" }, [["failed", null]]],
    );
    assert.equal(heard.length, 1);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "stopped between any two of its writings, a question's calls are told of all the same, and who paid": async (
    state,
  ) => {
    const leave = { ...LEAVE, opening: { for: "one_member", statement: "S" } } as const;
    const isStoppedAfter = async (stopAfter: number): Promise<boolean> => {
      await state.storage.deleteAll();
      const { ai, heard, logs } = gateway(() => says('{"objects":false,"words":""}'));
      logs.of = () => "written";
      const { as, asked } = desk([]);
      const w = world(state, { desk: as, ai, stopAfter });
      let isStopped = false;
      const whenStopped = w.stopped.then(() => {
        isStopped = true;
      });
      let isAnswered = false;
      /** The question asked, and what the object does afterward, by one program. */
      const whole = async () => {
        const { one } = once(w, { ai, gateway: "team" });
        if (!isAnswered) await one.ask({ ...ASK, leave });
        isAnswered = true;
        w.clock.ms += 30 * 60_000;
        await one.tend();
        await w.stretch.schedule();
        await w.run(12 * 60);
      };
      await Promise.race([whole(), whenStopped]);
      if (isStopped) {
        w.anew();
        await whole();
      }
      const all = only(asked, "toldLater").map(({ call }) => call);
      const ids = new Set(all.map(({ call }) => call));
      assert.ok(ids.size >= heard.length, `${stopAfter}`);
      for (const id of ids) {
        const tellings = all.filter(({ call }) => call === id);
        const isKnown = tellings.some(({ ended }) => ended === "answered");
        const isPaid = tellings.some(({ charged }) => charged === "gateway_credits");
        assert.equal(isPaid, isKnown, `${stopAfter} ${id}`);
      }
      return isStopped;
    };
    let writings = 0;
    while (await isStoppedAfter(writings)) writings += 1;
    assert.ok(writings >= 3, `${writings}`);
  },

  "a busy sign-in is waited for, and not for ever; a picture is asked of no AI that reads none": async (state) => {
    const { as } = desk([]);
    const w = world(state, { desk: as, ai: null });
    let busy = 2;
    const programs = {
      ask: async () => {
        if (busy-- > 0) return { ok: false, code: "busy" } as const;
        const events = (async function* () {
          yield { kind: "text", text: "Hello." } as const;
          yield { kind: "done", whole: true, use: null } as const;
        })();
        return { ok: true, version: "1", events } as const;
      },
    };
    const presents: Presents = { by: "program", program: PROGRAM, signIn: SIGN_IN };
    const ask = { ...ASK, ai: { ...AI, ...chat("program-codex", null) }, leave: { ...LEAVE, presents } };
    const { answer } = await once(w, { programs }).one.ask(ask);
    assert.equal("text" in answer && answer.text, "Hello.");
    assert.equal(w.written.join("").includes("planted-holder"), false);
    await state.storage.deleteAll();
    busy = Number.POSITIVE_INFINITY;
    assert.deepEqual((await once(w, { programs }).one.ask(ask)).answer, { what: "down" });
    await state.storage.deleteAll();
    const pictured = {
      ...ask,
      messages: [{ kind: "picture", bytes: new Uint8Array(1), mediaType: "image/png" }],
    } as const;
    assert.deepEqual((await once(w, { programs }).one.ask(pictured)).answer, { what: "form_refused" });
  },
});
