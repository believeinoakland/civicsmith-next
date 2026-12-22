// The scorer over a case's own storage, reached by its contract's client, with stand-ins by their contracts for the
// service that keeps the list and for the tester, a clock a case moves, and results sealed here as a tester seals them.
import assert from "node:assert/strict";
import { AI_LIST_ROUTES, type AiFacts, type ListFacts, listActs, type ResultGiven } from "@civicsmith/dist-ai-list";
import type { AiTester, TestAsked, TestFound, TestResults, TestState } from "@civicsmith/fleet-ai-tester";
import {
  AI_PARTS,
  type AiPart,
  drawSet,
  FULL_SET,
  GATE_VERSION,
  type ItemSet,
  type Measure,
  measure,
  nextTurn,
  PASS_MARKS,
  partResults,
  type Reply,
  type Run,
  type SetAnswers,
} from "@civicsmith/found-ai-gate";
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { AiId } from "@civicsmith/slice-ai-accounts";
import { type RunAsked, scorerActs } from "../../contract.ts";
import { resultsKeyOf } from "../../src/open.ts";
import { AiScorer } from "../../src/service.ts";
import type { ScorerStart } from "../../src/state.ts";

export const CREDENTIAL = "scorer-credential-drawn-at-random";
export const KEEPER = "keeper-credential-drawn-at-random";
export const HOST = "api.north.example";
export const MODEL = "north-large-2026-10-01";
export const NORTH = "north-large" as AiId;
const DAY = 86_400_000;

export function value<T, C extends string>(outcome: Outcome<T, C, object>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

// ---- sealing, by RFC 7516, 7518 and 8037 ----

const utf8 = (text: string) => new TextEncoder().encode(text);
const base64url = (bytes: ArrayBuffer | Uint8Array) => Buffer.from(bytes as Uint8Array).toString("base64url");
const { subtle } = crypto;

/** The two halves of a new key, as base64url. */
export async function halves(): Promise<{ readonly d: string; readonly x: string }> {
  const pair = (await subtle.generateKey({ name: "X25519" }, true, ["deriveBits"])) as CryptoKeyPair;
  const { d, x } = (await subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  return { d: d ?? "", x: x ?? "" };
}

export async function seal(text: string, to: string, more: object = {}): Promise<string> {
  const jwk = { kty: "OKP", crv: "X25519", x: to };
  const theirs = await subtle.importKey("jwk", jwk, { name: "X25519" }, false, []);
  const ours = (await subtle.generateKey({ name: "X25519" }, true, ["deriveBits"])) as CryptoKeyPair;
  const shared = await subtle.deriveBits({ name: "X25519", public: theirs } as never, ours.privateKey, 256);
  const { x } = (await subtle.exportKey("jwk", ours.publicKey)) as JsonWebKey;
  const kid = base64url(await subtle.digest("SHA-256", utf8(`{"crv":"X25519","kty":"OKP","x":"${to}"}`)));
  const header = { alg: "ECDH-ES", enc: "A256GCM", kid, epk: { kty: "OKP", crv: "X25519", x }, ...more };
  const stated = base64url(utf8(JSON.stringify(header)));
  const info = Buffer.concat([
    Buffer.from("00000001", "hex"),
    new Uint8Array(shared),
    Buffer.from("00000007", "hex"),
    utf8("A256GCM"),
    Buffer.from("000000000000000000000100", "hex"),
  ]);
  const key = await subtle.importKey("raw", await subtle.digest("SHA-256", info), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const made = new Uint8Array(
    await subtle.encrypt({ name: "AES-GCM", iv, additionalData: utf8(stated) }, key, utf8(text)),
  );
  return [stated, "", base64url(iv), base64url(made.slice(0, -16)), base64url(made.slice(-16))].join(".");
}

// ---- a test's results ----

/** An AI that answers nothing the gate can take, under the name given, with what each reply used and took. */
const reply = (model: string | null, used: Used): Reply => ({
  ...{ text: "{}", calls: [], stopped: "finished", model },
  ...{ input: 1000, output: 100, ms: 1500, ...used },
});
type Used = Partial<Pick<Reply, "input" | "output" | "ms">>;
function asked(set: ItemSet, parts: readonly AiPart[], model: string | null, used: Used): readonly Run[] {
  return set.items
    .filter(({ part }) => parts.includes(part))
    .flatMap((item) =>
      Array.from({ length: item.times }, (_, time) => {
        const replies: Reply[] = [];
        while (nextTurn(item, replies) !== null) replies.push(reply(model, used));
        return { item: item.id, time, replies, cut: null };
      }),
    );
}
export function measured(set: ItemSet, answers: SetAnswers, runs: readonly Run[], names: readonly string[]): Measure {
  const made = measure(set, answers, runs, names);
  assert.ok(made.ok);
  return made.measure;
}

export type Made = {
  readonly secret?: string;
  readonly model?: string;
  readonly answers?: string | null;
  readonly parts?: readonly AiPart[];
  readonly names?: readonly string[];
  readonly used?: Used;
  readonly change?: (results: TestResults) => unknown;
};
let made = 0;
/** What a test found, as its tester would say it. */
export function results({
  secret,
  model = MODEL,
  answers: as = model,
  parts = ["case_account"],
  names = [],
  used = {},
}: Made = {}) {
  const own = secret ?? `a secret of the tests' own, number ${made++}`;
  const drawn = drawSet(own, FULL_SET, sha256);
  assert.ok(drawn.ok);
  const { set, answers } = drawn;
  const runs = asked(set, parts, as, used);
  const found = measured(set, answers, runs, names);
  const spent = { calls: runs.length, tokens: 1, callsWithoutTokens: 0, money: [], callsWithoutMoney: runs.length };
  const held: TestResults = {
    format: "civicsmith-ai-test/1",
    challenge: "1.challenge",
    gate: GATE_VERSION,
    each: FULL_SET,
    set: set.name,
    secret: own,
    ai: {
      ...{ name: "Oak Watch's own", host: "Oak Watch", at: HOST, model },
      adapter: { name: "openai-responses", version: 1 },
    },
    team: "Oak Watch",
    image: "image-7",
    started: "2026-12-22T08:00:00.000Z",
    ended: "2026-12-22T08:30:00.000Z",
    endedEarly: null,
    leftOut: [],
    answeredAs: as === null ? [] : [as],
    disclosure: { said: "a statement", replied: "Understood." },
    spent,
    measure: found,
    parts: partResults(found, PASS_MARKS, "2026-12-22", null),
    runs,
  };
  return held;
}
export const foundOf = (holds: TestResults, isLong = false): TestState => ({
  state: "found",
  found: {
    ...{ parts: holds.parts, measure: holds.measure, day: "2026-12-22", endedEarly: null, spent: holds.spent },
    ...{ disclosure: holds.disclosure, sealed: null, unsealed: isLong ? "too_long" : "no_results_key" },
    holds: isLong ? null : holds,
  } satisfies TestFound,
});

// ---- the list's service ----

const usd = (amount: string) => ({ amount, currency: "USD" });
const line = (metered: "input" | "output", amount: string, aboveInput: number | null = null) => ({
  ...{ metered, units: 1_000_000, price: usd(amount), aboveInput },
});
const stated = <T>(held: T) => ({
  ...{ known: true, value: held, by: "provider", page: "https://north.example/prices", read: "2026-12-01" },
  quote: "as the page says",
});
export const fact = (change: object = {}): AiFacts =>
  ({
    ai: NORTH,
    name: "North Large",
    provider: "north",
    host: "north-cloud",
    developer: { name: "North Labs", place: { known: false } },
    model: MODEL,
    moves: { known: false },
    answersAs: ["north-large-1001"],
    plans: [
      {
        plan: "keys",
        prices: stated([line("input", "2"), line("input", "4", 5000), line("output", "10")]),
        checks: {},
      },
      { plan: "unpriced", prices: { known: false }, checks: {} },
    ],
    endsOn: { known: false },
    adapter: { name: "openai-responses", atLeast: 1, settings: { reasoning: { effort: "low" } } },
    ...change,
  }) as unknown as AiFacts;

type Sealed = { readonly text: string; readonly received: number; state: "waiting" | "recorded" };
/** The service, by its contract: its paths and answers, over what it holds. `refuses` is what it answers an act with in
 *  place of doing it. */
export function service(now: () => number) {
  const held = new Map<Sha256Hex, Sealed>();
  const world = {
    held,
    facts: { providers: [], plans: [], ais: [fact()] } as ListFacts,
    recorded: [] as ResultGiven[],
    discarded: [] as Sha256Hex[],
    taken: [] as Sha256Hex[],
    refuses: new Map<string, string>(),
    isUp: true,
    receive(text: string, received = now()): Sha256Hex {
      const receipt = sha256(text);
      held.set(receipt, { text, received, state: "waiting" });
      return receipt;
    },
  };
  const waiting = () =>
    [...held].filter(([, one]) => one.state === "waiting").sort(([, a], [, b]) => a.received - b.received);
  const acts: { readonly [name: string]: (given: any) => unknown } = {
    state: () => ({ waiting: waiting().length }),
    statedFacts: () => world.facts,
    waitingResults: (after: { receipt: Sha256Hex } | null) => {
      const all = [...held].sort(([, a], [, b]) => a.received - b.received);
      const from = after === null ? 0 : all.findIndex(([receipt]) => receipt === after.receipt) + 1;
      return all
        .slice(from)
        .filter(([, one]) => one.state === "waiting")
        .slice(0, 100)
        .map(([receipt, { text, received }]) => ({
          ...{ receipt, received: new Date(received).toISOString(), length: text.length },
        }));
    },
    takeSealed: ({ receipt }) => {
      world.taken.push(receipt);
      return held.get(receipt)?.text;
    },
    recordResult: (given: ResultGiven) => {
      if (given.source.kind === "team") {
        const one = held.get(given.source.receipt);
        if (one === undefined) return undefined;
        one.state = "recorded";
      }
      world.recorded.push(given);
      return { number: 1, waits: null };
    },
    discardSealed: ({ receipt }) => {
      if (!held.delete(receipt)) return undefined;
      world.discarded.push(receipt);
      return { number: 1, waits: null };
    },
  };
  const fetch = async (address: string, init: RequestInit): Promise<Response> => {
    if (!world.isUp) throw new Error("out of reach");
    const request = new Request(address, init);
    if (request.headers.get("authorization") !== `Bearer ${KEEPER}`)
      return Response.json({ ok: false, code: "not_authorised" });
    const name = new URL(address).pathname.slice(AI_LIST_ROUTES.acts.length);
    const refusal = world.refuses.get(name);
    if (refusal !== undefined) return Response.json({ ok: false, code: refusal });
    const answer = acts[name]?.(await request.json());
    return Response.json(answer === undefined ? { ok: false, code: "receipt_unknown" } : { ok: true, value: answer });
  };
  return { world, fetch };
}

// ---- the tester ----

export const FORM = {
  form: {
    action: "https://keyholder.example/give-test",
    ticket: "a-ticket",
    ticketField: "ticket",
    givenField: "given",
  },
  lapses: "2026-12-22T09:15:00.000Z",
};
export function tester() {
  const world = {
    asked: [] as TestAsked[],
    stopped: [] as string[],
    starts: { ok: true, value: null } as Awaited<ReturnType<AiTester["start"]>>,
    says: null as TestState | null,
    stops: true,
  };
  const made: AiTester = {
    start: async (test) => {
      world.asked.push(test);
      return world.starts.ok && test.withKey ? { ok: true, value: FORM } : world.starts;
    },
    read: async () => world.says,
    stop: async (test) => {
      world.stopped.push(test);
      return world.stops;
    },
    version: async () => ({
      ...{ build: "build-3", container: true, keyholder: true, seals: "no_results_key", service: false },
    }),
  };
  return { world, made };
}

// ---- the scorer ----

export const runAsked = (change: Partial<RunAsked> = {}): RunAsked => ({
  ...{ ai: NORTH, plan: "keys" as RunAsked["plan"], address: `https://${HOST}/v1`, withKey: true },
  ...{ parts: AI_PARTS, ceiling: usd("50"), ...change },
});

export async function bench(state: DurableObjectState, given: Partial<ScorerStart> = {}) {
  const { d, x } = await halves();
  const world = { now: Date.UTC(2026, 11, 22, 9) };
  const list = service(() => world.now);
  const test = tester();
  const key = given.key ?? (await resultsKeyOf(d)) ?? assert.fail("the key was not read");
  const open = (change: Partial<ScorerStart> = {}) => {
    const scorer = new AiScorer({
      storage: state.storage,
      list: listActs({ address: "https://ai-list", fetch: list.fetch }, KEEPER),
      tester: test.made,
      key,
      build: "build-1",
      credential: sha256(CREDENTIAL),
      clock: { now: () => world.now },
      randomness: { fill: (bytes) => void crypto.getRandomValues(bytes) },
      ...given,
      ...change,
    });
    const reach = {
      address: "https://scorer.example",
      fetch: (address: string, init: RequestInit) => scorer.answer(new Request(address, init)),
    };
    return { scorer, reach, acts: scorerActs(reach, CREDENTIAL) };
  };
  return {
    ...open(),
    listActs: listActs({ address: "https://ai-list", fetch: list.fetch }, KEEPER),
    keyOf: async (d: string) => (await resultsKeyOf(d)) ?? assert.fail("the key was not read"),
    /** The same storage, under another start, as after a new release. */
    open,
    world,
    list: list.world,
    test: test.world,
    x,
    /** Sends results sealed to the scorer's key, and answers their receipt. */
    async send(given: Made = {}, to = x): Promise<Sha256Hex> {
      const held = results(given);
      return list.world.receive(await seal(JSON.stringify(given.change?.(held) ?? held), to));
    },
    pass: (days: number) => {
      world.now += days * DAY;
    },
  };
}
export type Bench = Awaited<ReturnType<typeof bench>>;
