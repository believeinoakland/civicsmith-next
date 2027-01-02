// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, a browser that reaches only the addresses a test gives it, and members who call by their names.

import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import { browserNotices, type Oversight, type Visit } from "@civicsmith/fleet-browser";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import {
  CAPTURE_PACKAGE,
  type Captured,
  captureHold,
  INFORMATION,
  startCapture,
  waitingFiles,
} from "@civicsmith/intake-capture";
import {
  CAPTURED_FILES_PACKAGE,
  capturedFilesRebuild,
  fileHold,
  namingOf,
  registerFileUse,
  startCapturedFiles,
} from "@civicsmith/intake-captured-files";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  armMemberSignIns,
  beginSourceSignIn,
  forgetPlacesOf,
  MEMBER_SIGN_INS_PACKAGE,
  openSourceSignIn,
  ownBrowserName,
  startMemberSignIns,
} from "@civicsmith/intake-member-sign-ins";
import { type Id, type Instant, type JsonValue, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, readItems } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  createOps,
  type Nature,
  type Op,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  serve,
} from "@civicsmith/kernel-ops";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  RECORD_PACKAGE,
  registerEveryProjectReader,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  askHold,
  bindEveryScope,
  bindPackage,
  type CorpusScope,
  type HoldAnswer,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parseStoreName,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, type RunReads, registerRunReads } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, type Look, registerAuthority, startLooks, subjectsLooked } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  GATHERING_ITEMS,
  GATHERING_PACKAGE,
  type LargeArchives,
  registerRunReader,
  startGathering,
  wholenessOf,
} from "../../contract.ts";

export * from "@civicsmith/clock";

export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
export const RUN = "run-1" as RunId;
/** A watch that a package above keeps, of ann's. */
export const WATCH = { directed: "act", kind: "follow", act: "FOLW-2026-aaaaaaaaaaaaaaaa" as Id<string> } as const;
/** Ann and bo bring documents in, and see `TIPS`; cy is a member who holds no capability to; the assistant works for
 *  ann, in the run `RUN`. */
export type Who = "ann" | "bo" | "cy" | "scheduler" | "assistant";

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused: ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }): string | undefined => outcome.code;
export const actor = (name: string) => value(parseActor(name));
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export async function* stream(...chunks: readonly Uint8Array[]): AsyncIterable<Uint8Array> {
  yield* chunks;
}

/** What an address serves: its body and its type, with more of the answer where a case needs it; what stands in the way
 *  of an answer, by the browser's own code; and how it shows itself in a browser. */
type Page = {
  readonly type: string;
  readonly body: Uint8Array;
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly stands?: string;
  /** Whether the body breaks off at its end. */
  readonly isBroken?: boolean;
  /** How long each piece of the body takes to come, in milliseconds. */
  readonly takes?: number;
  readonly shown?: {
    readonly html?: string;
    readonly parts?: readonly string[];
    readonly asksPassword?: boolean;
    readonly stands?: string;
  };
};

export async function world(state: DurableObjectState, env: CasesEnv, largeArchives: LargeArchives | null = null) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  value(registerHoldCheck(store, async () => false));

  // ---- members and calls ----

  const active = new Set<string>(["ann", "bo", "cy"]);
  const contributes = (member: string): boolean => active.has(member) && member !== "cy";
  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const who = presented as Who;
      const caller = actor(who);
      if (who === "assistant") {
        const run = { id: RUN, context: { kind: "record" } } as const;
        return { ok: true, value: { caller, class: "assistant", actsFor: actor("ann"), session: null, run } };
      }
      if (who === "scheduler") return { ok: true, value: { caller, class: "scheduler", actsFor: null, session: null } };
      return { ok: true, value: { caller, class: "interface", actsFor: caller, session: `s-${who}` as SessionId } };
    }),
  );
  value(
    registerSightProducer(ops, (caller) => ({
      ok: true,
      value: {
        projects: caller.class === "scheduler" ? "all" : caller.caller === "cy" ? [] : [TIPS],
        skeleton: [],
        administers: false,
      },
    })),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a key of the tests' own, long enough"));

  // ---- the packages beneath ----

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(
    registerProjectReader(record, ((project: Id<string>) =>
      project === TIPS ? { owners: [actor("ann")], active: [actor("ann")] } : null) as never),
  );
  value(registerEveryProjectReader(record, () => [TIPS] as never));
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        get: async () => alarm,
        set: async (at) => void (alarm = at),
        remove: async () => void (alarm = null),
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60 * 60_000,
    ),
  );
  const holds = (of: PackageDeclaration<CorpusScope>, types: readonly BundleType[] = []) => ({
    store: value(bindPackage(store, of)),
    ops: value(bindOpsPackage(ops, of)),
    scheduler: value(bindSchedulerPackage(scheduler, of)),
    record: value(bindRecordPackage(record, scopes.corpus as never, of, types)),
    clock,
    randomness,
    contribute: (ctx: { readonly class: string; readonly caller: string }) =>
      ctx.class === "interface" && contributes(ctx.caller),
    activeMember: (member: string) => active.has(member),
  });
  const files = holds(CAPTURED_FILES_PACKAGE);
  const captured = value(openFiles(timeless(env.FILES), name, "captured"));
  const keeping = value(startCapturedFiles({ ...files, files: captured }));
  /** Whether every file is released for use. */
  const uses = { released: true };
  value(registerFileUse(keeping, () => ({ use: "released" })));
  value(
    registerUseReader(record, () =>
      uses.released ? { use: "released" } : { use: "held", code: "awaiting_scan" as never },
    ),
  );
  const own = holds(PROVENANCE_PACKAGE);
  const provenance = value(startProvenance(own.store, own.record, own.ops, clock));
  /** What each address serves. */
  const pages = new Map<string, Page>();
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  /** Every request that left, in order: its address, and what it was asked with. */
  const sent: { readonly address: string; readonly headers: Readonly<Record<string, string>>; readonly as: unknown }[] =
    [];
  /** What the team's browser does in place of anything asked of it, by its own code, while set. */
  const stands: { browser: string | null; source: string | null } = { browser: null, source: null };
  const refusal = (code: string) => {
    if (code === "throws") throw new Error("the call was cut off");
    if (code === "browser-full") return { ok: false, code, until: new Date(clock.now() + 60_000).toISOString() };
    return { ok: false, code, status: null };
  };
  type Asked = { readonly name: string; readonly value: string };
  const served = (address: string, asked: readonly Asked[], as: unknown = null) => {
    const headers = Object.fromEntries(asked.map(({ name, value }) => [name, value]));
    sent.push({ address, headers, as });
    const page = pages.get(address);
    if (page === undefined) return refusal("unreachable");
    if (page.stands !== undefined) return refusal(page.stands);
    const etag = page.headers?.etag;
    const isSame = etag !== undefined && headers["if-none-match"] === etag;
    const from = /^bytes=([0-9]+)-$/.exec(headers.range ?? "")?.[1];
    const isRest = from !== undefined && headers["if-range"] === etag;
    const at = Number(isRest ? from : 0);
    const range = isRest ? { "content-range": `bytes ${at}-${page.body.length - 1}/${page.body.length}` } : {};
    const all = Object.entries({ "content-type": page.type, ...page.headers, ...range });
    const body = bodyOf(isSame ? new Uint8Array() : page.body.subarray(at), page.isBroken === true && !isRest, () => {
      clock.advance(page.takes ?? 0);
    });
    const status = isSame ? 304 : isRest ? 206 : (page.status ?? 200);
    return { ok: true, status, headers: all.map(([name, value]) => ({ name, value })), body, at: when() };
  };
  let openings = 0;
  /** The sites ann is remembered at, and those she was forgotten at. */
  const sites: string[] = [];
  const forgotten: string[] = [];
  const when = () => new Date(clock.now()).toISOString() as Instant;
  const visit = async (asked: Visit, oversight: Oversight) => {
    if (stands.browser !== null) return refusal(stands.browser);
    const rule = await oversight.rule({
      address: asked.address,
      given: "whole",
      for: "document",
      by: "asked",
      kind: "document",
    });
    if (!rule.go) return { ok: false, code: "stopped" };
    const got = served(asked.address, asked.headers, asked.as);
    if (!got.ok || !("body" in got)) return got;
    const { status, headers, body, at } = got;
    oversight.answered(new URL(asked.address).hostname, status, null);
    const observed = { sent: [], redirects: [], servedFrom: asked.address, status, headers, at };
    if (asked.what !== "rendered") return { ok: true, what: asked.what, observed, body };
    const { shown = {}, body: own } = pages.get(asked.address) as Page;
    if (shown.stands !== undefined) return refusal(shown.stands);
    for (const address of shown.parts ?? []) {
      const part = pages.get(address);
      const outcome = part === undefined ? "failed" : "completed";
      await asked.take({
        address,
        addressSha256: null,
        kind: "script",
        outcome,
        status: 200,
        bytes: part?.body ?? null,
        mementoDatetime: part?.headers?.["memento-datetime"] ?? null,
      });
    }
    const document = shown.html === undefined ? own : bytesOf(shown.html);
    const engine = {
      engine: "Engine 1",
      window: null,
      locale: null,
      timeZone: null,
      origins: [new URL(asked.address).origin],
    };
    const asksPassword = shown.asksPassword === true;
    return { ok: true, what: "rendered", observed, document, ended: "settled", asksPassword, ...engine };
  };
  const browser = new Proxy(
    {
      send: async ({ address, headers }: { readonly address: string; readonly headers: readonly Asked[] }) =>
        stands.browser === null ? served(address, headers) : refusal(stands.browser),
      visit,
      open: async ({ secret }: { readonly secret: string }) =>
        stands.browser !== null
          ? refusal(stands.browser)
          : secret === "theirs"
            ? {
                ok: true,
                opening: `opening-${(openings += 1)}`,
                until: new Date(clock.now() + 15 * 60_000).toISOString(),
              }
            : { ok: false, code: "not-remembered" },
      close: async () => ({ ok: true }),
      forgetPlace: async ({ site }: { readonly site: string }) => {
        forgotten.push(site);
        return { ok: true, places: 1 };
      },
      remembered: async () => {
        const kept = { whose: "own", way: "page", since: when(), used: when(), asksAgain: false, saved: false };
        const presents = { identification: null, hints: [] };
        return { ok: true, places: sites.map((site) => ({ site, ...kept, presents })) };
      },
      beginSignIn: async () => ({ ok: true, ticket: "a-ticket", until: new Date(clock.now() + 60_000).toISOString() }),
    },
    { get: (target, asked) => Reflect.get(target, asked) ?? unreachable },
  ) as never;
  const fetching = value(
    startFetch({
      ...holds(FETCH_PACKAGE),
      memberContributes: contributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
      settings: { appetitePerMinute: 60 },
    }),
  );
  value(registerUnattendedGate(fetching, () => true));
  const signIns = value(
    startMemberSignIns({ ...holds(MEMBER_SIGN_INS_PACKAGE), fetching, lastDeparture: () => null, browser }),
  );
  const looks = value(
    startLooks({
      ...holds(LOOKS_PACKAGE),
      provenance,
      joined: (_ctx, project) => project === TIPS,
      demandKnown: () => true,
    }),
  );
  const attesting = value(
    startAttestations({ ...holds(ATTESTATIONS_PACKAGE), provenance, fetching, signIns, signingKey: undefined }),
  );
  const capturing = value(
    startCapture({
      ...holds(CAPTURE_PACKAGE, [INFORMATION]),
      fileHold: fileHold(keeping),
      provenance,
      attesting,
      joined: (project, member) => project === TIPS && member !== "cy",
      everyProject: () => [TIPS] as never,
    }),
  );

  // ---- the package ----

  const given = holds(GATHERING_PACKAGE);
  const work = createWork(randomness);
  /** How what runs had read stands to a call: everything seen, until a case says otherwise. */
  const reads: { seen: RunReads["seen"] } = { seen: () => () => true };
  value(registerRunReads(work, { seen: (of) => reads.seen(of) }));
  const catalog = createItemCatalog();
  const gathering = value(
    startGathering({
      ...given,
      work: value(bindWorkPackage(work, GATHERING_PACKAGE.name, [])),
      items: value(bindItemPackage(catalog, GATHERING_PACKAGE.name, GATHERING_ITEMS)),
      provenance,
      fetching,
      signIns,
      looks,
      fileHold: fileHold(keeping),
      capturing,
      captureHold: captureHold(capturing),
      largeArchives,
    }),
  );
  // What a package above keeps of a run and of a watch: whether it stands, and what it covers.
  const acts = { run: true, watch: true, directsLogin: true, covers: (_address: string): boolean => true };
  const mandate = (isStanding: () => boolean, finishes: boolean) => () =>
    isStanding()
      ? { member: actor("ann"), covers: acts.covers, finishes, directsLogin: () => acts.directsLogin }
      : null;
  value(registerMandateReader(fetching, "run", mandate(() => acts.run, true) as never));
  value(registerMandateReader(fetching, "follow", mandate(() => acts.watch, false) as never));
  for (const kind of ["run", "follow"] as const) {
    value(registerActReader(provenance, kind, () => true));
    value(registerAuthority(looks, kind, () => true));
  }
  value(
    registerRunReader(gathering, (ctx, run) => (run === RUN && ctx.caller !== "cy" ? { member: actor("ann") } : null)),
  );
  await startScheduler(scheduler);

  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }> {
    const name = op.description.name;
    const asked = { op: name, args, credential: who, dryRun: undefined, target: undefined, source: "192.0.2.1" };
    const answer = await serve(ops, asked);
    if (!answer.ok) return answer;
    const got = answer.value as unknown;
    return { ok: true, value: (op.description.nature === "authored" ? (got as { written: T }).written : got) as T };
  }
  const as = async (who: Who) => value(await admitCaller(ops, who));
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 100; i += 1) {
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
      if (alarm === null || alarm > clock.now()) return;
    }
    assert.fail("the consumers never rest");
  };
  const inOne = <R extends Outcome<unknown, string>>(work: (tx: Transaction) => R): R => {
    const producedBy = { component: GATHERING_PACKAGE.name, version: "0.1.0" };
    return transact(given.store, { producedBy, actor: actor("ann") }, work as never) as R;
  };
  return {
    gathering,
    reads,
    capturing,
    provenance,
    pages,
    /** How whole a page is, as its filing would say it now. */
    whole: (document: string) => wholenessOf(gathering, [document as Id<string>]),
    sent,
    stands,
    acts,
    /** The latest look at an address that a caller may see, at whichever level. */
    looked: async (who: Who, address: string): Promise<Look | null> => {
      const ctx = value(await admitCaller(ops, who));
      const subject = { kind: "address", address } as const;
      const found = (["documents", "internet"] as const)
        .flatMap((level) => subjectsLooked(looks, ctx, level, [{ subject, entered: null, trace: "none" }]))
        .flatMap((one) => (one?.looked === true ? [one.latest] : []));
      return found.reduce<Look | null>((last, one) => (last === null || one.at > last.at ? one : last), null);
    },
    /** Ann signs in at a site, whose secret there is "theirs". */
    signIn: async (site: string): Promise<void> => {
      value(await ask("ann", ownBrowserName, {}));
      const window = { width: 800, height: 600 };
      const place = { site, whose: "own", page: `https://${site}/login`, window, told: browserNotices } as const;
      sites.push(site);
      value(await ask("ann", beginSourceSignIn, { ...place, charge: null, secret: "theirs" as never }));
    },
    /** Forgets every place a document came through, answering the sites that this forgets her at. */
    forgetPlaces: async (document: Id<string>): Promise<readonly string[]> => {
      inOne((tx) => ({ ok: true, value: forgetPlacesOf(signIns, tx, document) }));
      await armMemberSignIns(signIns);
      await settle();
      return forgotten;
    },
    /** Her page opens that site for the run. */
    openForRun: async (site: string) => {
      const asked = { place: { site, whose: "own" }, run: RUN as never, secret: "theirs" as never } as const;
      return value(await openSourceSignIn(signIns, value(await admitCaller(ops, "ann")), asked)).opening;
    },
    active,
    uses,
    filesRebuild: capturedFilesRebuild(keeping),
    /** What a member is told: the code of each item's summary and detail, with what it is about. */
    items: async (who: Who) => {
      const { producers } = value(await readItems(itemReader(catalog), await as(who), 50, new Promise(() => {})));
      return producers.flatMap((one) => {
        assert.ok("items" in one, JSON.stringify(one));
        return one.items;
      });
    },
    capturingHold: captureHold(capturing),
    store,
    ask,
    done: async <A, T extends JsonValue, C extends string, N extends Nature>(who: Who, op: Op<A, T, C, N>, args: A) =>
      value(await ask(who, op, args)),
    refused: async <A, T extends JsonValue, C extends string, N extends Nature>(
      who: Who,
      op: Op<A, T, C, N>,
      args: A,
    ) => codeOf(await ask(who, op, args)),
    as,
    now: () => new Date(clock.now()).toISOString() as Instant,
    settle,
    pass: async (milliseconds: number): Promise<void> => {
      clock.advance(milliseconds);
      await settle();
    },
    /** Lets time pass and fires where the alarm is due, though a consumer be cut off, which a throw stands for. */
    stoppedIn: async (milliseconds: number): Promise<void> => {
      clock.advance(milliseconds);
      for (let i = 0; i < 100 && alarm !== null && alarm <= clock.now(); i += 1) await fire(scheduler);
    },
    waiting: waitingFiles(capturing),
    naming: (bytes: Uint8Array) => namingOf(fileHold(keeping), sha256(bytes)),
    /** A transaction of a package above, by this package's own handle, which stands in for theirs. */
    inOne,
    /** The same, for an act that expunges, with what the litigation hold's check answered of the whole store. */
    expunging: <R extends Outcome<unknown, string>>(work: (tx: Transaction, hold: HoldAnswer) => R): Promise<R> =>
      askHold(given.store, { form: "whole" }, (hold) => inOne((tx) => work(tx, hold))),
  };
}
/** A body in two pieces, that may break off before its end. */
function bodyOf(bytes: Uint8Array, isBroken: boolean, waits: () => void): ReadableStream<Uint8Array> {
  const half = bytes.length >> 1;
  const pieces = isBroken ? [bytes.slice(0, half)] : [bytes.slice(0, half), bytes.slice(half)];
  return new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        const piece = pieces.shift();
        if (piece !== undefined) {
          waits();
          controller.enqueue(piece);
        } else if (isBroken) controller.error(new Error("broke off", { cause: "broke-off" }));
        else controller.close();
      },
    },
    { highWaterMark: 0 },
  );
}
export type World = Awaited<ReturnType<typeof world>>;
export const page = (filed: { readonly outcome: string }) => (filed as Captured).page;
