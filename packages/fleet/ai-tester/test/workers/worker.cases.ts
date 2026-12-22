import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiTester, type TestAsked, type TesterBinding } from "../../contract.ts";
import { answerFor } from "../../src/handler.ts";
import { Holder, type Machine } from "../../src/holder.ts";
import { ANSWERED_BY, type Given, NOTHING_SPENT, type Said, STATE, TESTER } from "../../src/wire.ts";
import worker, { AiTest, type Env } from "../../src/worker.ts";

const usd = (amount: string) => ({ amount, currency: "USD" });
const KEY = "sk-made-up-0123456789";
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
  key: KEY,
  parts: ["ask"],
  ceiling: usd("9"),
};

const answers = (said: Said) =>
  new Response(JSON.stringify(said), { headers: { [ANSWERED_BY]: TESTER, [STATE]: said.state } });

/** A container that says what it is told to. */
function machine() {
  const made = { runs: false, says: { state: "none" } as Said | null, handed: [] as Given[], hosts: [] as string[] };
  const as: Machine = {
    running: () => made.runs,
    allow: async (hosts) => void made.hosts.push(...hosts),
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
    worker.fetch(new Request(url, init) as Parameters<typeof worker.fetch>[0], { ...env, TESTS });
  // What the platform gives as a service binding is a binding as the contract states one.
  const binding: TesterBinding = { fetch } as unknown as Fetcher;
  return { tester: aiTester(binding), names };
}

const holderOf = (state: DurableObjectState, as: Machine, now = { ms: 0 }) =>
  new Holder({ storage: state.storage, machine: as, now: () => now.ms, tendIn: async () => {} });

export const Cases = casesObject({
  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  "through its binding the Worker hands a test to an object of its own, and stores neither the key nor a secret":
    async (state) => {
      const { made, as } = machine();
      const env = { SERVICE_ADDRESS: "https://list.civicsmith.example", RESULTS_KEY: `${"x".repeat(42)}A` };
      const { tester, names } = over(holderOf(state, as), env);
      const own = { secret: "a secret of the tests' own, never one in use", each: 1, answersAs: [], settings: null };
      assert.deepEqual(await tester.start({ ...given, own }), { ok: true, value: true });
      assert.deepEqual(names, ["AITEST-1"]);
      assert.deepEqual(made.hosts, ["ai.provider.example", "list.civicsmith.example"]);
      assert.deepEqual(made.handed, [
        { asked: { ...given, own }, service: env.SERVICE_ADDRESS, sealTo: env.RESULTS_KEY },
      ]);
      const kept = JSON.stringify([...(await state.storage.list())]);
      assert.ok(!kept.includes(KEY) && !kept.includes(own.secret));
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
      Object.defineProperty(state, "exports", { value: { ContainerProxy: () => ({}) } });
      const object = new AiTest(state as never, {});
      const { tester } = entry((request) => object.fetch(request));
      assert.deepEqual(await tester.start(given), { ok: true, value: true });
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
});
