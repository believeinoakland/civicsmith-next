// Each way an account presents itself, and one question asked once.

import assert from "node:assert/strict";
import type { ConnectionName, ProviderCall, ProviderId } from "@civicsmith/fleet-keyholder";
import type { AnswerEvent, ProgramId, SignInRef } from "@civicsmith/fleet-provider-programs";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ADAPTERS,
  type Adapter,
  type AiAsked,
  type Asking,
  type OneAsk,
  type Presents,
  type Unread,
} from "../../contract.ts";
import { accountsIn } from "../../src/worker/accounts.ts";
import { Once } from "../../src/worker/once.ts";
import { type SendDeps, type Sent, sender, settingsOf, type ToSend } from "../../src/worker/send.ts";
import { AI, DONE, desk, gateway, LEAVE, only, says, type World, world } from "./world.ts";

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
  return { call: "call-1", ai: asked, adapter, presents, outgoing: adapter.write(asking), conversation: "steady" };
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
      owe: (calls, due, log) => w.stretch.owe(calls, due, log),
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
    ] as const) {
      const came = await sent(
        { keyholder: { call: async () => ({ ok: false, code }) } },
        toSend(KEYHOLDER, chat("openai-chatgpt", null)),
      );
      assert.deepEqual([came.got, came.reached], [{ what }, reached], code);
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
    const refuses = (code: "busy" | "sign-in-unknown" | "prompt-too-long") => ({
      programs: { ask: async () => ({ ok: false, code }) as const },
    });
    assert.equal(await sender(deps(refuses("busy"))).send(toSend(by, ai)), "busy");
    assert.deepEqual((await sent(refuses("sign-in-unknown"), toSend(by, ai))).got, { what: "credential_refused" });
    assert.deepEqual((await sent(refuses("prompt-too-long"), toSend(by, ai))).got, { what: "too_long" });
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

  "an account's own binding is called only where the installation lists it for that, and a store is told the secret's name":
    async () => {
      const federated = fetches();
      const store = fetches();
      const env = { TEAM_OPENAI: federated, VAULT: store, DESK: fetches(), OTHER: fetches() };
      const setting = JSON.stringify({
        TEAM_OPENAI: { by: "federated" },
        VAULT: { by: "reference", address: "https://eu.api.example/v1" },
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
      for (const name of ["VAULT", "OTHER", "DESK", "ABSENT"]) {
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

  "a question under way when the platform stopped the program is not asked again, and its call is told as lost": async (
    state,
  ) => {
    const { ai, heard } = gateway(() => new Promise<object>(() => undefined));
    const { as } = desk([]);
    const w = world(state, { desk: as, ai });
    const { make, one } = once(w, { ai, gateway: "team" });
    void one.ask(ASK);
    while (heard.length === 0) await new Promise((resolve) => setTimeout(resolve, 1));
    const { answer, calls } = await make().ask(ASK);
    assert.deepEqual(
      [answer, calls.map(({ ended, metered }) => [ended, metered.input])],
      [{ what: "down" }, [["failed", null]]],
    );
    assert.equal(heard.length, 1);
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
    const pictured = { ...ask, messages: [{ kind: "picture", png: new Uint8Array(1) }] } as const;
    assert.deepEqual((await once(w, { programs }).one.ask(pictured)).answer, { what: "form_refused" });
  },
});
