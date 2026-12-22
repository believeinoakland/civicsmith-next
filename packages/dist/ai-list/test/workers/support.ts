// The service over a case's own storage, reached as its callers reach it: every case speaks through the contract's
// clients, with a clock it moves, a file store it can break, and a judge whose marks are the tests' own.
import assert from "node:assert/strict";
import { NS_AI_LIST, verifySshsig } from "@civicsmith/found-signatures";
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import {
  type AiId,
  type AiList,
  type AiPart,
  type AiPlanId,
  type AiProviderId,
  type Day,
  type Fact,
  readAiList,
  type SignedList,
} from "@civicsmith/slice-ai-accounts";
import {
  type AiFacts,
  type ListActs,
  type ListFacts,
  listActs,
  listSource,
  type PlanFacts,
  type PublishedResult,
  type ResultGiven,
  type ServiceReach,
  sendToService,
} from "../../contract.ts";
import type { Judge } from "../../src/figures.ts";
import { LIST_FILE } from "../../src/issue.ts";
import { AiListService } from "../../src/service.ts";
import { listKeyOf } from "../../src/sign.ts";
import type { Told } from "../../src/state.ts";

export const from = <T extends string>(id: string): T => id as T;
export const BOB = "bob-credential-drawn-at-random";
export const KEEPER = "keeper-credential-drawn-at-random";
export const NORTH = from<AiId>("north-large");
export const SOUTH = from<AiId>("south-one");
export const KEYS = from<AiPlanId>("north-keys");
export const VERSION = "north-large-2026-10-01";

export const PARTS: readonly AiPart[] = [
  "ask",
  "draft",
  "transcribe",
  "check",
  "interview",
  "case_account",
  "explain_rule",
  "investigate",
  "extract",
  "explore",
];
export const each = <T>(value: T, given: { readonly [P in AiPart]?: T } = {}) =>
  ({ ...Object.fromEntries(PARTS.map((part) => [part, value])), ...given }) as { [P in AiPart]: T };

export function value<T, C extends string>(outcome: Outcome<T, C, object>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export function refused<T, C extends string>(outcome: Outcome<T, C, object>, code: C, at?: string): void {
  assert.deepEqual(outcome, at === undefined ? { ok: false, code } : { ok: false, code, at });
}

// ---- the list key, as `ssh-keygen` keeps one ----

const joined = (...parts: readonly Uint8Array[]) => new Uint8Array(parts.flatMap((part) => [...part]));
const u32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const counted = (given: string | Uint8Array) => {
  const bytes = typeof given === "string" ? new TextEncoder().encode(given) : given;
  return joined(u32(bytes.length), bytes);
};
export async function keyFile(): Promise<string> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const pub = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const seed = new Uint8Array((await crypto.subtle.exportKey("pkcs8", pair.privateKey)) as ArrayBuffer).slice(-32);
  const check = u32(7);
  const held = joined(check, check, counted("ssh-ed25519"), counted(pub), counted(joined(seed, pub)), counted("list"));
  const file = joined(
    new TextEncoder().encode("openssh-key-v1\0"),
    counted("none"),
    counted("none"),
    counted(""),
    u32(1),
    counted(joined(counted("ssh-ed25519"), counted(pub))),
    counted(held),
  );
  return `-----BEGIN OPENSSH PRIVATE KEY-----\n${btoa(String.fromCharCode(...file))}\n-----END OPENSSH PRIVATE KEY-----\n`;
}

// ---- facts and results ----

const stated = <T extends string | boolean>(held: T): Fact<T> => ({
  known: true,
  value: held,
  by: "provider",
  page: "https://north.example.com/terms",
  read: from("2026-12-01"),
  quote: null,
});
export const plan = (given: Partial<PlanFacts> = {}): PlanFacts => ({
  plan: KEYS,
  provider: from<AiProviderId>("north"),
  name: { en: "North keys" },
  kind: "pay_per_use",
  ways: ["key"],
  signIn: null,
  guide: [],
  money: "none",
  freeEachDay: null,
  trainsOnContent: null,
  terms: [],
  ...given,
});
export const ai = (given: Partial<AiFacts> = {}): AiFacts => ({
  ai: NORTH,
  name: "North Large",
  provider: from<AiProviderId>("north"),
  host: from<AiProviderId>("north"),
  developer: { name: "North Labs", place: stated("Canada") },
  model: VERSION,
  moves: { known: false },
  answersAs: ["north-large-1001"],
  plans: [
    {
      plan: KEYS,
      prices: { known: false },
      checks: {
        no_training: stated(true),
        no_human_reading: stated(true),
        retention_stated: stated(true),
        place_and_law_stated: stated(true),
        no_onward_passing: stated(true),
        limits_and_notice_hold: stated(true),
        developer_origin: stated(true),
      },
    },
  ],
  endsOn: { known: false },
  adapter: { name: "north", atLeast: 1, settings: null },
  ...given,
});
export const ends = (day: string): AiFacts["endsOn"] => stated(from<Day>(day));
export const southAi = (): AiFacts => ai({ ai: SOUTH, name: "South One", model: "south-one-1.4", answersAs: [] });
export const facts = (given: Partial<ListFacts> = {}): ListFacts => ({
  providers: [{ provider: from("north"), name: { en: "North" }, page: "https://north.example.com/" }],
  plans: [plan()],
  ais: [ai(), southAi()],
  ...given,
});

/** One group's figures: so many passed of so many. */
export const did = (passed: number, tried: number, limits: readonly string[] = []) => ({
  groups: [{ group: "restraint", passed, tried }],
  limits,
});
export const own = (run: string, given: Partial<ResultGiven> = {}): ResultGiven => ({
  source: { kind: "civicsmith", run },
  ai: NORTH,
  name: "North Large",
  provider: from("north"),
  host: from("north"),
  model: VERSION,
  day: from("2026-12-20"),
  version: "gate-1",
  team: null,
  answeredAs: [VERSION],
  parts: each<ResultGiven["parts"]["ask"]>(null, { ask: did(95, 100), draft: did(90, 100) }),
  jobs: [],
  typical: each(null),
  ...given,
});

// ---- the service ----

/** Marks for the tests alone: a part passes at eight in ten, and `explore` has no mark. */
const judge: Judge = (part, { groups, limits }) => {
  if (part === "explore") return { verdict: "not_tested", limits };
  const isGood = groups.every((group) => group.passed / group.tried >= 0.8);
  return { verdict: !isGood ? "not_suitable" : limits.length > 0 ? "passes_with_limits" : "passes", limits };
};

export type Bench = {
  readonly service: AiListService;
  readonly reach: ServiceReach;
  readonly bob: ListActs;
  readonly keeper: ListActs;
  readonly line: string;
  readonly told: Told[];
  /** What the platform's parts do: whether Bob can be told, of which marks, and what a message waits for; whether the
   *  files answer; and what happens while the next file is written or removed. */
  readonly world: {
    hears: boolean | ((mark: Told) => boolean);
    onTell: (() => Promise<void>) | null;
    holds: boolean;
    now: number;
    onPut: (() => Promise<void>) | null;
    onDelete: (() => Promise<void>) | null;
  };
  readonly files: Map<string, string>;
  readonly signed: () => Promise<SignedList>;
  readonly list: () => Promise<AiList>;
  readonly results: () => Promise<readonly PublishedResult[]>;
  /** Sends sealed results and answers their receipt. */
  readonly send: (sealed: string) => Promise<ReturnType<typeof sha256>>;
};

export async function bench(
  state: DurableObjectState,
  given: { readonly hasKey?: boolean; readonly isShipped?: boolean } = {},
): Promise<Bench> {
  const key = await listKeyOf(await keyFile());
  assert.ok(key !== null);
  const world: Bench["world"] = {
    hears: true,
    onTell: null,
    holds: true,
    now: Date.UTC(2026, 11, 22, 9),
    onPut: null,
    onDelete: null,
  };
  const files = new Map<string, string>();
  const told: Told[] = [];
  const reached = async <T>(answer: () => T): Promise<T> => {
    if (!world.holds) throw new Error("the file store is out of reach");
    return answer();
  };
  const service = new AiListService({
    storage: state.storage,
    files: {
      get: (at) =>
        reached(() => {
          const text = files.get(at);
          return text === undefined ? null : { text: async () => text };
        }),
      put: async (at, text) => {
        const { onPut } = world;
        world.onPut = null;
        await onPut?.();
        return reached(() => files.set(at, text));
      },
      delete: async (at) => {
        const { onDelete } = world;
        world.onDelete = null;
        await onDelete?.();
        return reached(() => files.delete(at));
      },
    },
    key: given.hasKey === false ? "list_key_absent" : key,
    shippedKeys: given.isShipped === true ? [`${key.line} list`] : [],
    judge,
    tellBob: async (mark) => {
      const { onTell, hears } = world;
      world.onTell = null;
      await onTell?.();
      const isHeard = typeof hears === "function" ? hears(mark) : hears;
      if (isHeard) told.push(mark);
      return isHeard;
    },
    credentials: { bob: sha256(BOB), keeper: sha256(KEEPER) },
    clock: { now: () => world.now },
    randomness: { fill: (bytes) => void crypto.getRandomValues(bytes) },
  });
  const reach: ServiceReach = {
    address: "https://list.example.org",
    fetch: async (address, init) =>
      init.method === "GET" ? new Response(files.get(LIST_FILE)) : service.answer(new Request(address, init)),
  };
  const signed = async () => {
    const list = await listSource(reach)();
    assert.ok(list !== null, "no list is served");
    return list;
  };
  const list = async () => {
    const { text, signature } = await signed();
    const verified = await verifySshsig(signature, new TextEncoder().encode(text), NS_AI_LIST, [key.line]);
    assert.equal(verified.ok, true);
    const read = value(readAiList(text));
    assert.deepEqual(read.unread, []);
    return read;
  };
  return {
    service,
    reach,
    bob: listActs(reach, BOB),
    keeper: listActs(reach, KEEPER),
    line: key.line,
    told,
    world,
    files,
    signed,
    list,
    results: async () => (JSON.parse((await signed()).text) as { results: PublishedResult[] }).results,
    send: async (sealed) => {
      assert.equal(await sendToService(reach)({ what: "test_results", sealed }), true);
      return sha256(sealed);
    },
  };
}

/** The service with its facts set and North Large admitted by Bob. */
export async function listing(state: DurableObjectState): Promise<Bench> {
  const made = await bench(state);
  value(await made.keeper.setFacts(facts()));
  value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
  return made;
}
export const DAY = 86_400_000;
