// The tester as the main program meets it, whole but for the platform: the contract's client, the Worker's code, and the
// container's test, with a stand-in for storage, for the container's process, for the clock and for everything outside.

import { createHash, randomBytes } from "node:crypto";
import { instructionsFor, THROUGH_OFFERED } from "@civicsmith/fleet-agent";
import { type AiPart, drawSet } from "@civicsmith/found-ai-gate";
import type { Sender } from "../container/caller.ts";
import { type Running, runTest } from "../container/run.ts";
import { type AiTester, aiTester, type TestAsked, type TestFound, type TestState } from "../contract.ts";
import { answerFor, handle } from "../src/handler.ts";
import { Holder, type WayOut } from "../src/holder.ts";
import { sentWithKey } from "../src/keyed.ts";
import { ANSWERED_BY, type Given, PATHS, type Said, STATE, TESTER } from "../src/wire.ts";
import { keyholderOf } from "./keyholder.ts";
import type { provider } from "./provider.ts";

export const SERVICE = "https://list.civicsmith.example";
export const SECRET = "a secret of the tests' own, never one in use";

/** How many forms the part has that is asked where no other is named: a small test asks one item of each. */
export const ACCOUNTS = ((made) => (made.ok ? made.set.items.filter(({ part }) => part === "case_account").length : 0))(
  drawSet(SECRET, 1, (text) => createHash("sha256").update(text).digest("hex"), instructionsFor, THROUGH_OFFERED),
);
/** The calls it then takes of an AI that answers nothing the gate can take, each answer being put right once. */
export const CALLS = 2 * ACCOUNTS;
/** How many askings are under way at once. */
export const AT_ONCE = 4;

const usd = (amount: string) => ({ amount, currency: "USD" });
export const PRICES = [
  { metered: "input", units: 1_000_000, price: usd("2"), aboveInput: null },
  { metered: "output", units: 1_000_000, price: usd("10"), aboveInput: null },
];

export const asked = (form: string, over: Partial<TestAsked> = {}): TestAsked => ({
  test: "AITEST-1",
  ai: {
    name: "The team's own",
    address: "https://ai.provider.example/v1",
    model: "model-1",
    adapter: form,
    host: "Provider, Inc.",
    prices: { known: true, value: PRICES },
  },
  withKey: true,
  parts: ["case_account"],
  ceiling: usd("1000"),
  ...over,
});
/** One item of every form, so that a test of a part takes few calls. */
export const small = (over: Partial<NonNullable<TestAsked["own"]>> = {}) => ({
  secret: SECRET,
  each: 1,
  answersAs: [],
  settings: null,
  ...over,
});

export type World = {
  readonly tester: AiTester;
  /** What the test came to, once it is over. */
  readonly over: (test?: string) => Promise<TestState | null>;
  readonly found: (test?: string) => Promise<TestFound>;
  /** Every address anything was sent to. */
  readonly reached: string[];
  readonly allowed: WayOut[];
  /** All that the container sent, as it left it. */
  readonly asOut: { readonly url: string; readonly headers: object; readonly body: string }[];
  /** The keyholder the tester is bound to. */
  readonly keyholder: ReturnType<typeof keyholderOf>["made"];
  readonly pauses: number[];
  readonly stored: Map<string, unknown>;
  /** Lets that much time go by, in which every limit that falls comes. */
  readonly pass: (ms: number) => void;
  readonly now: () => number;
  /** Has the platform call what is due, as its alarm would. */
  readonly alarm: () => Promise<void>;
  /** The failures of the container's own program. */
  readonly broken: unknown[];
  /** Loses the container, as the platform may at any instant. */
  readonly lose: () => void;
  /** Has the container take what it is asked from now on, and never answer. */
  readonly freeze: () => void;
  readonly interrupt: () => void;
  readonly isUp: () => boolean;
};

export function world(
  { send }: Pick<ReturnType<typeof provider>, "send">,
  given: {
    readonly service?: Sender | null;
    readonly resultsKey?: string;
    readonly container?: boolean;
    /** What the container's program answers in place of its own. */
    readonly answers?: () => Response;
    /** Holds the container's start, as long as this is not settled. */
    readonly comesUp?: Promise<void>;
    /** Whether the answer to a request the tester did take is lost on its way back. */
    readonly isLost?: (path: string) => boolean;
    /** Whether the copy has a keyholder; and whether its form is sent as soon as it is there. */
    readonly keyholder?: boolean;
    readonly gives?: boolean;
    /** Whether the tester's own Worker is bound to it, where the copy has one. */
    readonly isBound?: boolean;
    /** In place of the stand-in pause. */
    readonly pause?: () => Promise<void>;
  } = {},
): World {
  let now = Date.parse("2026-12-22T10:00:00.000Z");
  let limits: { at: number; over: AbortController }[] = [];
  const pass = (ms: number): void => {
    now += ms;
    const due = limits.filter(({ at }) => at <= now);
    limits = limits.filter(({ at }) => at > now);
    for (const { over } of due) over.abort(new Error("the time is up"));
  };
  const limit = (ms: number): AbortSignal => {
    const over = new AbortController();
    limits.push({ at: now + ms, over });
    return over.signal;
  };
  let isFrozen = false;
  let calls: { at: number; holder: Holder }[] = [];
  const broken: unknown[] = [];
  const reached: string[] = [];
  const asOut: World["asOut"] = [];
  const allowed: WayOut[] = [];
  /** The AI as the keyholder reaches it. A request under way ends with the call it is for. */
  const keys = keyholderOf(async (request) => {
    const headers = Object.fromEntries(request.headers);
    const { url, signal } = request;
    return send(url, { method: "POST", headers, body: await request.text(), redirect: "manual", signal });
  }, given.gives ?? true);
  const pauses: number[] = [];
  const stored = new Map<string, unknown>();
  const service: Sender =
    given.service ??
    (async () => Response.json({ ok: true, value: { challenge: "1.challenge", expires: "2027-01-21T10:00:00.000Z" } }));
  const holders = new Map<string, Holder>();
  let machines: { interrupted: AbortController; test: Running | null }[] = [];
  let over: Promise<unknown> = Promise.resolve();

  const start = ({ asked: test, service: at, sealTo }: Given, machine: (typeof machines)[number]): void => {
    const running = runTest(
      { asked: test, service: at, sealTo },
      {
        send: async (url, init) => {
          reached.push(url);
          asOut.push({ url, headers: init.headers, body: init.body });
          if (url.startsWith(SERVICE)) return service(url, init);
          const key = allowed.at(-1)?.key ?? null;
          if (key === null) return send(url, init);
          // As a real request does, it ends with its signal, whoever has it in hand.
          const { signal } = init;
          const ended = new Promise<never>((_, reject) => {
            signal.addEventListener("abort", () => reject(signal.reason));
          });
          return Promise.race([sentWithKey(keys.tester, key, new Request(url, init)), ended]);
        },
        now: () => now,
        pause: async (ms) => {
          pauses.push(ms);
          await given.pause?.();
          pass(ms);
        },
        limit,
        broke: (failure) => broken.push(failure),
        random: (bytes) => randomBytes(bytes),
        image: "image-7",
        interrupted: machine.interrupted.signal,
      },
    );
    machine.test = running;
    over = running.over;
  };
  const holderFor = (id: string): Holder => {
    let machine: (typeof machines)[number] | null = null;
    const holder: Holder = new Holder({
      storage: {
        get: async (key: string) => stored.get(`${id}/${key}`),
        put: async (all: Record<string, unknown>) => {
          for (const [key, value] of Object.entries(all)) stored.set(`${id}/${key}`, structuredClone(value));
        },
        delete: async (keys: string[]) => keys.filter((key) => stored.delete(`${id}/${key}`)).length,
      } as never,
      machine: {
        running: () => machine !== null && machines.includes(machine),
        allow: async (way) => void allowed.push(way),
        ask: async (path, init) => {
          if (machine === null || !machines.includes(machine)) {
            machine = { interrupted: new AbortController(), test: null };
            machines.push(machine);
            await given.comesUp;
          }
          if (isFrozen) return new Promise(() => {});
          if (given.answers !== undefined) return given.answers();
          if (path === PATHS.start) {
            start(JSON.parse(init?.body ?? "") as Given, machine);
            return new Response("{}", { headers: { [ANSWERED_BY]: TESTER } });
          }
          const { test: running } = machine;
          const said: Said =
            (path === PATHS.stop ? await running?.stop() : running?.said()) ?? ({ state: "none" } as const);
          return new Response(JSON.stringify(said), { headers: { [ANSWERED_BY]: TESTER, [STATE]: said.state } });
        },
        destroy: async () => {
          machines = machines.filter((one) => one !== machine);
        },
      },
      keys: keys.tester,
      now: () => now,
      limit,
      tendIn: async (seconds) => void calls.push({ at: now + seconds * 1000, holder }),
    });
    return holder;
  };

  const settings = {
    test:
      given.container === false
        ? null
        : (id: string) => {
            const holder = holders.get(id) ?? holderFor(id);
            holders.set(id, holder);
            return { fetch: (request: Request) => answerFor(holder, request) };
          },
    hasKeyholder: given.keyholder !== false && given.isBound !== false,
    service: given.service === null ? undefined : SERVICE,
    resultsKey: given.resultsKey,
    build: "build-3",
  };
  const tester = aiTester(
    {
      async fetch(url, init) {
        const answer = await handle(settings, new Request(url, init));
        if (given.isLost?.(new URL(url).pathname)) throw new Error("the connection was lost");
        return answer;
      },
    },
    given.keyholder === false ? null : keys.main,
  );
  const ended = async (test = "AITEST-1") => {
    await over;
    return tester.read(test);
  };
  return {
    tester,
    over: ended,
    async found(test) {
      const state = await ended(test);
      if (state?.state !== "found") throw new Error(`nothing was found: ${JSON.stringify(state)}`);
      return state.found;
    },
    reached,
    allowed,
    asOut,
    keyholder: keys.made,
    pauses,
    stored,
    pass,
    now: () => now,
    async alarm() {
      const due = calls.filter(({ at }) => at <= now);
      calls = calls.filter(({ at }) => at > now);
      for (const { holder } of due) await holder.tend();
    },
    broken,
    lose: () => {
      machines = [];
    },
    freeze: () => {
      isFrozen = true;
    },
    isUp: () => machines.length > 0,
    interrupt: () => {
      for (const { interrupted } of machines) interrupted.abort();
    },
  };
}

export const only = (...parts: AiPart[]): Pick<TestAsked, "parts"> => ({ parts });
