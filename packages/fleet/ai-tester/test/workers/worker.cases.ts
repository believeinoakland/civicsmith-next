import assert from "node:assert/strict";
import { type TestCallsBinding, testCalls } from "@civicsmith/fleet-keyholder";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiTester, type TestAsked, type TesterBinding } from "../../contract.ts";
import { answerFor } from "../../src/handler.ts";
import { Holder, type Machine, type WayOut } from "../../src/holder.ts";
import { ANSWERED_BY, type Given, NOTHING_SPENT, type Said, STATE, TESTER } from "../../src/wire.ts";
import worker, { AiTest, type Env } from "../../src/worker.ts";

const usd = (amount: string) => ({ amount, currency: "USD" });
const given: TestAsked = {
  test: "AITEST-1",
  ai: {
    name: "The team's own",
    address: "https://ai.provider.example/v1",
    model: "model-1",
    adapter: "openai-chat",
    host: "Provider, Inc.",
    prices: {
      known: true,
      value: ["input", "output"].map((metered) => ({ metered, units: 1, price: usd("1"), aboveInput: null })),
    },
  },
  withKey: true,
  parts: ["ask"],
  ceiling: usd("9"),
};

const answers = (said: Said) =>
  new Response(JSON.stringify(said), { headers: { [ANSWERED_BY]: TESTER, [STATE]: said.state } });

/** A container that says what it is told to. */
function machine() {
  const made = { runs: false, says: { state: "none" } as Said | null, handed: [] as Given[], ways: [] as WayOut[] };
  const as: Machine = {
    running: () => made.runs,
    allow: async (way) => void made.ways.push(way),
    ask: async (path, init) => {
      made.runs = true;
      if (path === "/start") made.handed.push(JSON.parse(init?.body ?? "") as Given);
      return made.says === null ? new Response("broken", { status: 500 }) : answers(made.says);
    },
    destroy: async () => {
      made.runs = false;
    },
  };
  return { made, as };
}

/** The Worker's own entry, over a namespace whose every object is `holder`. */
const over = (holder: Holder, env: Omit<Env, "TESTS"> = {}) => entry((request) => answerFor(holder, request), env);

function entry(object: (request: Request) => Promise<Response>, env: Omit<Env, "TESTS"> = {}) {
  const names: string[] = [];
  const TESTS = {
    idFromName: (name: string) => name,
    get: (name: string) => {
      names.push(name);
      return { fetch: object };
    },
  } as unknown as NonNullable<Env["TESTS"]>;
  const fetch = async (url: string, init: RequestInit) =>
    worker.fetch(new Request(url, init) as Parameters<typeof worker.fetch>[0], { ...env, TESTS, KEYHOLDER: DOOR });
  // What the platform gives as a service binding is a binding as the contract states one.
  const binding: TesterBinding = { fetch } as unknown as Fetcher;
  return { tester: aiTester(binding, KEYHOLDER), names };
}

/** The keyholder's two sides, the least of them. */
const GIVE = { action: "https://keyholder.example/give-test", ticket: "t", ticketField: "ticket", givenField: "given" };
const KEYHOLDER = {
  beginTest: async () => ({ ok: true, lapsesAt: "2026-12-22T10:15:00.000Z", give: GIVE }) as const,
  endTest: async () => ({ ok: true }) as const,
};
const DOOR: TestCallsBinding = {
  fetch: async (request) =>
    Response.json({ ok: true, key: "held", asked: request.url }, { headers: { "x-keyholder-answer": "keyholder" } }),
};
const STARTED = { ok: true, value: { form: GIVE, lapses: "2026-12-22T10:15:00.000Z" } };

const holderOf = (state: DurableObjectState, as: Machine, now = { ms: 0 }) =>
  new Holder({
    storage: state.storage,
    machine: as,
    keys: testCalls(DOOR),
    now: () => now.ms,
    limit: (ms) => AbortSignal.timeout(ms),
    tendIn: async () => {},
  });

export const Cases = casesObject({
  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "through its binding the Worker hands a test to an object of its own, and stores no secret of it": async (state) => {
    const { made, as } = machine();
    const env = { SERVICE_ADDRESS: "https://list.civicsmith.example", RESULTS_KEY: `${"x".repeat(42)}A` };
    const { tester, names } = over(holderOf(state, as), env);
    const own = { secret: "a secret of the tests' own, never one in use", each: 1, answersAs: [], settings: null };
    assert.deepEqual(await tester.start({ ...given, own }), STARTED);
    assert.deepEqual(names, ["AITEST-1"]);
    const hosts = { ai: "ai.provider.example", service: "list.civicsmith.example" };
    assert.deepEqual(made.ways, [{ hosts, key: "AITEST-1" }]);
    assert.deepEqual(made.handed, [
      { asked: { ...given, own }, service: env.SERVICE_ADDRESS, sealTo: env.RESULTS_KEY },
    ]);
    const kept = JSON.stringify([...(await state.storage.list())]);
    assert.ok(!kept.includes(own.secret));
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what a test found is kept whole, however long, once its container is gone and by another object of the same storage":
    async (state) => {
      const { made, as } = machine();
      await over(holderOf(state, as)).tester.start(given);
      const parts = Object.fromEntries(
        ["ask", "draft", "transcribe", "check", "interview", "case_account", "explain_rule", "investigate", "extract"]
          .concat("explore")
          .map((part) => [part, { verdict: "not_tested" }]),
      );
      const sealed = "é".repeat(5_000_000);
      const found = {
        parts,
        measure: {},
        day: "2026-12-22",
        endedEarly: null,
        spent: NOTHING_SPENT,
        disclosure: null,
        sealed,
        unsealed: null,
        holds: {},
      };
      made.says = { state: "found", found } as unknown as Said;
      await holderOf(state, as).look();
      assert.equal(made.runs, false);
      made.says = { state: "none" };
      const read = await over(holderOf(state, as)).tester.read("AITEST-1");
      assert.ok(read?.state === "found");
      assert.equal(read.found.sealed, sealed);

      const late = { ms: 30 * 24 * 60 * 60_000 };
      await holderOf(state, as, late).tend();
      assert.equal((await state.storage.list()).size, 0);
      assert.equal(await over(holderOf(state, as)).tester.read("AITEST-1"), null);
    },

  "a container that runs and gives no answer is waited for, and given up after a quarter of an hour": async (state) => {
    const { made, as } = machine();
    const now = { ms: 0 };
    const holder = holderOf(state, as, now);
    const { tester } = over(holder);
    await tester.start(given);
    made.says = null;
    now.ms = 14 * 60_000;
    assert.equal((await tester.read("AITEST-1"))?.state, "running");
    now.ms = 16 * 60_000;
    assert.deepEqual(await tester.read("AITEST-1"), {
      state: "failed",
      because: "tester_lost",
      spent: { ...NOTHING_SPENT, money: [] },
      disclosure: null,
    });
    assert.equal(made.runs, false);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "the class looks at its test with nobody asking, ends the container with it, and forgets it when its time comes":
    async (state) => {
      const box = { runs: false, says: { state: "none" } as Said, paths: [] as string[] };
      const props: Record<string, unknown>[] = [];
      const container = {
        get running() {
          return box.runs;
        },
        start: () => {
          box.runs = true;
        },
        monitor: () => new Promise(() => {}),
        destroy: async () => {
          box.runs = false;
        },
        interceptAllOutboundHttp: async () => {},
        interceptOutboundHttps: async () => {},
        getTcpPort: () => ({
          fetch: async (url: string) => {
            const { hostname, pathname } = new URL(url);
            if (hostname === "container") box.paths.push(pathname);
            return answers(box.says);
          },
        }),
      };
      Object.defineProperty(state, "container", { value: container });
      Object.defineProperty(state, "exports", {
        value: {
          ContainerProxy: (given: { readonly props: Record<string, unknown> }) => {
            props.push(given.props);
            return {};
          },
        },
      });
      const object = new AiTest(state as never, { KEYHOLDER: DOOR });
      const { tester } = entry((request) => object.fetch(request));
      assert.deepEqual(await tester.start(given), STARTED);
      // The container's calls to the AI go by the keyholder, under this test's name, and to the AI alone.
      assert.deepEqual(props.at(-1)?.outboundByHostOverrides, {
        "ai.provider.example": { method: "withKey", params: { test: "AITEST-1" } },
      });
      assert.deepEqual(props.at(-1)?.allowedHosts, ["ai.provider.example"]);
      assert.deepEqual(box.paths, ["/read", "/start"]);
      box.says = { state: "running", partsDone: [], spent: NOTHING_SPENT, disclosure: null };
      await object.onActivityExpired();
      assert.equal(box.runs, true);
      box.says = { state: "failed", because: "key_refused", spent: NOTHING_SPENT, disclosure: null };
      await object.onActivityExpired();
      assert.deepEqual([box.runs, box.paths.length], [false, 4]);
      assert.deepEqual(await tester.read("AITEST-1"), box.says);

      // The platform's class keeps its calls in a table, and makes those due when its alarm comes.
      const calls = () => [...state.storage.sql.exec("SELECT callback, time FROM container_schedules ORDER BY time")];
      const day = 24 * 60 * 60;
      const now = Date.now() / 1000;
      assert.deepEqual(
        calls().map(({ callback, time }) => [callback, Math.round((Number(time) - now) / day)]),
        [
          ["tend", 1],
          ["tend", 30],
        ],
      );
      const real = Date.now;
      Date.now = () => real() + 31 * day * 1000;
      try {
        await object.alarm();
      } finally {
        Date.now = real;
      }
      assert.deepEqual(calls(), []);
      assert.equal(JSON.stringify([...(await state.storage.list())]).includes("provider.example"), false);
      assert.equal(await tester.read("AITEST-1"), null);
    },

  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "a request out of the container goes on as it came, and a redirect goes back to it": async () => {
    const sent: { url: string; redirect: string | undefined }[] = [];
    const real = globalThis.fetch;
    globalThis.fetch = (async (request: Request, init?: RequestInit) => {
      sent.push({ url: request.url, redirect: init?.redirect });
      return new Response(null, { status: 307 });
    }) as typeof fetch;
    try {
      const answer = await AiTest.outbound?.(new Request("https://ai.provider.example/v1"), {} as never, {} as never);
      assert.equal(answer?.status, 307);
    } finally {
      globalThis.fetch = real;
    }
    assert.deepEqual(sent, [{ url: "https://ai.provider.example/v1", redirect: "manual" }]);
  },

  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "a request to an AI under a key goes to the keyholder's door whole, and what the AI answers comes back": async () => {
    const heard: Request[] = [];
    const KEYHOLDER: TestCallsBinding = {
      fetch: async (request) => {
        heard.push(request);
        return new Response("late", { status: 429, headers: { "x-keyholder-answer": "provider", "retry-after": "7" } });
      },
    };
    const url = "https://ai.provider.example/v1/chat/completions";
    const request = new Request(url, { method: "POST", body: "{}", headers: { "content-type": "application/json" } });
    const by = AiTest.outboundHandlers?.withKey;
    const answer = await by?.(request, { KEYHOLDER } as never, { params: { test: "AITEST-1" } } as never);
    assert.deepEqual([answer?.status, answer?.headers.get("retry-after"), await answer?.text()], [429, "7", "late"]);
    const [sent] = heard;
    assert.deepEqual([sent?.url, sent?.method, await sent?.text(), sent?.redirect], [url, "POST", "{}", "manual"]);
    assert.deepEqual(
      [sent?.headers.get("x-keyholder-test"), sent?.headers.get("content-type")],
      ["AITEST-1", "application/json"],
    );
  },
});
