// Helpers shared by the cases run in workerd: the package over the case's own object, with sessions named by who has
// them; a stand-in for the hosting platform's search, answering as its pages and its trial show; and one for the
// keyholder, keeping what its contract says, with the service behind it answering as that service's pages show.
import assert from "node:assert/strict";
import type { ConnectionName, Keyholder, ProviderId, Receipt } from "@civicsmith/fleet-keyholder";
import { keyholderLimits } from "@civicsmith/fleet-keyholder";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  call,
  createOps,
  type Nature,
  type Op,
  registerClassResolver,
  registerSightProducer,
} from "@civicsmith/kernel-ops";
import {
  type Actor,
  bindPackage,
  openStore,
  parseActor,
  parsePackageName,
  parseStoreName,
} from "@civicsmith/kernel-store";
import {
  type HostingSearch,
  type SearchWords,
  searchFor,
  searchWords,
  startWebSearch,
  WEB_SEARCH_PACKAGE,
} from "../../contract.ts";
import { startWithin } from "../../src/start.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const actor = (name: string): Actor => value(parseActor(name));
export const words = (said: string): SearchWords => value(searchWords(said, []));
export const LIMITS = keyholderLimits;
export const MINUTE = 60_000;
/** What no table may hold. */
export const PLANTED = "planted towing contract";

/** An administrator, two members and a second administrator, each by the name of their session; and an
 *  administrator known by no session. */
export const FAY = "fay";
export const GIL = "gil";
export const ANA = "ana";
export const BEN = "ben";
export const UNSIGNED = "fay, unsigned";

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

export { json };

/** What holds an answer back until it is let go. */
export function held() {
  let letGo = () => {};
  const until = new Promise<void>((resolve) => {
    letGo = resolve;
  });
  return { until, letGo: () => letGo() };
}
export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The hosting platform's search: each request is answered by the next answer given, the last again and again. */
export function fakeHosting(...answers: readonly (() => Response | Promise<Response>)[]) {
  const asked: Parameters<HostingSearch["websearch"]>[0][] = [];
  const websearch = async (request: (typeof asked)[number]) => {
    asked.push(request);
    const answer = answers[Math.min(asked.length, answers.length) - 1];
    assert.ok(answer !== undefined, "the hosting platform was asked for a search");
    return answer();
  };
  return { asked, hosting: { search: { websearch }, gateway: "searches" } };
}

export const ITEM = {
  url: "https://www.oaklandca.gov/Towing%20Contract?item=7#page=2",
  title: "Towing <Services> Contract",
  description: "Award of the towing contract…",
};
export const found =
  (...items: readonly unknown[]) =>
  () =>
    json(200, { items, metadata: { query: "q", requestId: "r", latencyMs: 612 } });

type Refusing = { readonly ok: false; readonly code: string } & { readonly [detail: string]: unknown };

/** The keyholder, with one service behind it. `does` says what it, or the service, answers in place of what it would,
 *  and `holds` what each of its answers waits for once the request is carried out. */
export function fakeKeyholder(clock: { readonly now: () => number }) {
  const held = new Map<string, { waiting: string | null; connectedAt: number | null }>();
  const calls: Parameters<Keyholder["call"]>[0][] = [];
  const does = {
    version: null as Refusing | null,
    providers: ["brave-search"],
    begin: null as Refusing | null,
    confirm: null as Refusing | null,
    call: null as Refusing | null,
    disconnect: null as Refusing | null,
    answer: () => json(200, { type: "search", web: { type: "search", results: [ITEM] } }),
  };
  const holds: { version?: Promise<void>; call?: Promise<void>; disconnect?: Promise<void> } = {};
  const iso = (ms: number) => new Date(ms).toISOString();
  let receipts = 0;
  const client: Pick<Keyholder, "version" | "begin" | "confirm" | "state" | "call" | "disconnect"> = {
    version: async () => {
      await holds.version;
      return (
        (does.version as never) ?? {
          ok: true,
          build: "1",
          keyStore: true,
          providers: does.providers.map((id) => ({ id: id as ProviderId, ways: ["entered"] })),
        }
      );
    },
    begin: async ({ connection, provider, way }) => {
      if (does.begin !== null) return does.begin as never;
      assert.deepEqual([provider, way], ["brave-search", "entered"]);
      held.set(connection, { waiting: null, connectedAt: held.get(connection)?.connectedAt ?? null });
      return {
        ok: true,
        way: "entered",
        lapsesAt: iso(clock.now() + 15 * MINUTE),
        give: { action: "https://keys.example.org/give", ticket: connection, ticketField: "t", givenField: "g" },
      };
    },
    confirm: async ({ connection, receipt }) => {
      const one = held.get(connection);
      if (one === undefined || one.waiting !== receipt) return { ok: false, code: "receipt-unknown" };
      Object.assign(one, { waiting: null, connectedAt: clock.now() });
      if (does.confirm !== null) return does.confirm as never;
      const connectedAt = iso(clock.now());
      return {
        ok: true,
        replaced: "nothing-held",
        held: { provider: "brave-search" as ProviderId, way: "entered", connectedAt, renewedAt: null, endsAt: null },
      };
    },
    state: async (connection) => {
      const at = held.get(connection)?.connectedAt ?? null;
      if (at === null) return { ok: true, state: "awaited" };
      return {
        ok: true,
        state: "held",
        held: {
          provider: "brave-search" as ProviderId,
          way: "entered",
          connectedAt: iso(at),
          renewedAt: null,
          endsAt: null,
        },
      };
    },
    call: async (request) => {
      calls.push(request);
      if (does.call !== null) return does.call as never;
      if (typeof held.get(request.connection)?.connectedAt !== "number") return { ok: false, code: "not-connected" };
      const { status, headers, body } = does.answer();
      await holds.call;
      return { ok: true, status, headers: Object.fromEntries(headers), body };
    },
    disconnect: async (connection) => {
      if (does.disconnect !== null) return does.disconnect as never;
      const withdrawn = held.delete(connection) ? "not-offered" : "nothing-held";
      await holds.disconnect;
      return { ok: true, withdrawn };
    },
  };
  /** The administrator's browser sends the key to the form's address, and comes back with this. */
  const gave = (ticket: string): { readonly connection: ConnectionName; readonly receipt: Receipt } => {
    const one = held.get(ticket);
    assert.ok(one !== undefined);
    receipts += 1;
    one.waiting = `receipt-${receipts}`;
    return { connection: ticket as ConnectionName, receipt: one.waiting as Receipt };
  };
  return { client, calls, does, holds, gave };
}

export function world(
  state: DurableObjectState,
  reach: {
    readonly hosting?: ReturnType<typeof fakeHosting>["hosting"] | null;
    readonly withKeyholder?: boolean;
    readonly term?: number;
  } = {},
) {
  let now = Date.UTC(2026, 11, 23, 18, 0);
  const clock = { now: () => now };
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const ops = createOps<never, never>(clock);
  const keyholder = fakeKeyholder(clock);
  const start = {
    store: value(bindPackage(store, WEB_SEARCH_PACKAGE)),
    ops: value(bindOpsPackage(ops, WEB_SEARCH_PACKAGE)),
    reach: { hosting: reach.hosting ?? null, keyholder: reach.withKeyholder === false ? null : keyholder.client },
    clock,
    randomness,
  };
  const search = value(reach.term === undefined ? startWebSearch(start) : startWithin(reach.term, start));
  value(
    registerClassResolver(ops, async (presented) => {
      const member = actor(String(presented).split(",")[0] ?? "");
      return {
        ok: true,
        value: {
          caller: member,
          class: "interface",
          actsFor: member,
          session: presented === UNSIGNED ? null : (`session of ${member}` as never),
        },
      };
    }),
  );
  value(
    registerSightProducer(ops, ({ caller }) => ({
      ok: true,
      value: {
        projects: [] as readonly Id<string>[],
        skeleton: [],
        administers: caller === actor(FAY) || caller === actor(GIL),
      },
    })),
  );
  const desk = value(
    bindOpsPackage(ops, {
      name: value(parsePackageName("@civicsmith/desk")),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [WEB_SEARCH_PACKAGE.name],
    }),
  );
  /** Calls an op in a session, and gives what it answers, or its refusal's code. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: string,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T | C> {
    const outcome = (await call(desk, value(await admitCaller(ops, who)), op, args)) as Outcome<unknown, C>;
    if (!outcome.ok) return outcome.code;
    const answer = outcome.value;
    return (typeof answer === "object" && answer !== null && "written" in answer ? answer.written : answer) as T;
  }
  const searched = (who: string | null, said = PLANTED) =>
    searchFor(search, { member: who === null ? null : actor(who), words: words(said) });
  /** All that this object's storage holds. */
  const stored = () => {
    const names = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map(({ name }) => String(name))
      .filter((name) => !name.startsWith("_cf_"));
    return JSON.stringify(names.map((name) => [...state.storage.sql.exec(`SELECT * FROM "${name}"`)]));
  };
  return {
    search,
    ask,
    searched,
    stored,
    keyholder,
    now: () => now,
    later: (ms: number) => {
      now += ms;
    },
  };
}
