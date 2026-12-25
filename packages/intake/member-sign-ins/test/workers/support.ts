// Helpers shared by the cases run in workerd: fetch and this package, bound over the case's own object and started as the
// composition root starts them; callers known by name; and a package that captures documents, standing for
// `intake/capture`.
import assert from "node:assert/strict";
import { keepTime, START } from "@civicsmith/clock";
import { browserNotices, type MemberSecret, type OwnerName } from "@civicsmith/fleet-browser";
import {
  FETCH_PACKAGE,
  type FetchBounds,
  type FetchStart,
  type Mandate,
  type Order,
  type PublicAddress,
  readPublicAddress,
  registerMandateReader,
  registerUnattendedGate,
  type SignIn,
  type SourcePlace,
  startFetch,
} from "@civicsmith/intake-fetch";
import { type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  declareOp,
  type Nature,
  type Op,
  provideOp,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import type { DirectingActKind } from "@civicsmith/kernel-provenance";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  bindPackage,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  beginSourceSignIn,
  browserOwner,
  MEMBER_SIGN_INS_PACKAGE,
  type MemberSignInsStart,
  startMemberSignIns,
} from "../../contract.ts";
import { type TeamBrowser, teamBrowser } from "./browser.ts";
import { internet } from "./internet.ts";

export * from "@civicsmith/clock";

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

/** Holds an outcome to a refusal, with what goes with its code. */
export function refusedWith(outcome: object, code: string, detail: object = {}): void {
  const shown = outcome as Readonly<Record<string, unknown>>;
  assert.equal(shown.ok === true ? "accepted" : shown.code, code);
  for (const [name, expected] of Object.entries(detail)) assert.deepEqual(shown[name], expected, name);
}

export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const web = (address: string): PublicAddress => value(readPublicAddress(address));

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));

const CAPTURE: PackageDeclaration<"corpus"> = {
  name: pkg("intake-capture"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [FETCH_PACKAGE.name, MEMBER_SIGN_INS_PACKAGE.name],
};

/** Each member's browser, as their requests carry it. */
export const BROWSERS: Readonly<Record<string, string>> = {
  ann: "Mozilla/5.0 (ann's own browser)",
  bo: "Mozilla/5.0 (bo's own browser)",
  adm: "Mozilla/5.0 (adm's own browser)",
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** The run whose member is ann. */
export const RUN = id("RUN-1");

/** The callers known by name, as if signed in: ann and bo, members who contribute; adm, who administers; the
 *  assistant in a run of ann's; what is read for ann while she is away; the scheduler, the operator and a stranger. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  adm: session("adm"),
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: RUN as string as RunId, context: { kind: "question", item: id("QUES-2026-abcdefgh12345678") } },
  },
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  stranger: { caller: actor("stranger"), class: "stranger", actsFor: null, session: null },
};

export type CallerName = "ann" | "bo" | "adm" | "run" | "away" | "scheduler" | "operator" | "stranger";

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [id("PRJ-2026-0001")], skeleton: [], administers: false },
  adm: { projects: [], skeleton: [], administers: true },
};

/** An op through which a case takes the context the door makes, with the browser the request carried. */
const TAKE_CONTEXT = value(
  declareOp<null, "one", boolean, never, "authored">({
    owner: CAPTURE.name,
    name: "take_context",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight: { rung: null, ground: "machinery", neverUndone: false, effectOutside: false },
    parse: () => ({ ok: true, value: null }),
  }),
);

export type Options = {
  /** What the browser held before, for a copy started again. */
  readonly kept?: TeamBrowser;
  /** When it is started, for one made again over the same object: a restart. */
  readonly startedAt?: number;
};

export type World = Awaited<ReturnType<typeof world>>;

export async function world(state: DurableObjectState, options: Options = {}) {
  const clock = keepTime(options.startedAt ?? START);
  const net = internet(clock);
  const team = teamBrowser(net, clock);
  for (const [owner, member] of options.kept?.members ?? []) team.members.set(owner, member);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const fetchStore = value(bindPackage(store, FETCH_PACKAGE));
  const signInsStore = value(bindPackage(store, MEMBER_SIGN_INS_PACKAGE));
  const captureStore = value(bindPackage(store, CAPTURE));
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));

  const ops = createOps<string, string>(clock);
  const fetchOps = value(bindOpsPackage(ops, FETCH_PACKAGE));
  const signInsOps = value(bindOpsPackage(ops, MEMBER_SIGN_INS_PACKAGE));
  const captureOps = value(bindOpsPackage(ops, CAPTURE));
  const schedulerOps = value(bindOpsPackage(ops, SCHEDULER_PACKAGE));

  const known = (name: unknown): ResolvedCaller | undefined =>
    typeof name === "string" && Object.hasOwn(CALLERS, name) ? CALLERS[name] : undefined;
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = known(presented);
      return found === undefined ? { ok: false, code: "not_known" } : { ok: true, value: found };
    }),
  );
  value(
    registerSightProducer(ops, (caller): Outcome<Sight, string> => {
      const all: Sight = { projects: "all", skeleton: [], administers: false };
      const none: Sight = { projects: [], skeleton: [], administers: false };
      return { ok: true, value: caller.actsFor === null ? all : (SIGHTS[String(caller.actsFor)] ?? none) };
    }),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      schedulerOps,
      "scheduler",
      clock,
      {
        get: async () => alarm,
        set: async (instant) => {
          alarm = instant;
        },
        remove: async () => {
          alarm = null;
        },
      },
      schedulerStore,
      10 * 60_000,
    ),
  );

  const here = {
    /** The members who are gone, and those who no longer contribute, of the callers known by name. */
    gone: new Set<string>(),
    idle: new Set<string>(),
    /** When a member was last deactivated, though they may be back since. */
    left: new Map<string, Instant>(),
    acts: new Map<string, Mandate>(),
  };
  const contribute: FetchStart["contribute"] = (ctx) => !here.idle.has(ctx.caller);
  const activeMember: FetchStart["activeMember"] = (member) => !here.gone.has(member);
  const fetchStart: FetchStart = {
    store: fetchStore,
    ops: fetchOps,
    contribute,
    activeMember,
    memberContributes: (member) => !here.idle.has(member),
    ownHosts: () => ["team.example.org", ".workers.example.org"],
    locale: () => null,
    browser: team.browser,
    ownNetwork: net.network,
    settings: {},
    clock,
    randomness: {
      fill(bytes) {
        randomness.fill(bytes);
        // Four bytes are a chance drawn, the first the greatest part of it.
        if (bytes.length === 4) bytes[0] = Number(bytes[0]) | 0x80;
      },
    },
  };
  const fetching = value(startFetch(fetchStart));
  for (const kind of ["request", "sweep", "follow", "run", "import"] as const satisfies readonly DirectingActKind[])
    value(registerMandateReader(fetching, kind, (_ctx, act) => here.acts.get(`${kind} ${act}`) ?? null));
  value(registerUnattendedGate(fetching, () => true));
  const start: MemberSignInsStart = {
    store: signInsStore,
    ops: signInsOps,
    scheduler: value(bindSchedulerPackage(scheduler, MEMBER_SIGN_INS_PACKAGE)),
    fetching,
    contribute,
    activeMember,
    lastDeparture: (member) => here.left.get(member) ?? null,
    browser: team.browser,
    clock,
    randomness,
  };
  const signIns = value(startMemberSignIns(start));

  let taken: CallContext | undefined;
  value(
    provideOp(
      captureOps,
      TAKE_CONTEXT,
      async (ctx) => {
        taken = ctx;
        return { ok: true, value: true };
      },
      null,
      null,
    ),
  );
  await startScheduler(scheduler);

  /** The context of a call by a caller, whose browser is their own unless said; one of the interface's class comes
   *  through the door, which alone reads a browser. */
  async function as(
    who: CallerName,
    browser?: string | null,
    browserHints?: Readonly<Record<string, string>>,
  ): Promise<CallContext> {
    // What is read for a member who is away comes through no door.
    if (CALLERS[who]?.class !== "interface" || who === "away") return value(await admitCaller(ops, who));
    const own = browser === undefined ? (BROWSERS[who] ?? "Mozilla/5.0 (signed in)") : browser;
    value(
      await serve(ops, {
        op: "take_context",
        args: null,
        credential: who,
        dryRun: undefined,
        target: undefined,
        ...(own === null ? {} : { browser: own }),
        ...(browserHints === undefined ? {} : { browserHints }),
      }),
    );
    if (taken === undefined) throw new Error("the door made no context");
    return taken;
  }

  /** Calls an op as another package would, by the caller of the context. */
  const ask = <A, T extends JsonValue, C extends string, N extends Nature>(
    ctx: CallContext,
    op: Op<A, T, C, N>,
    args: A,
  ) => call(captureOps, ctx, op, args) as Promise<Outcome<Answer<T, N>, string>>;
  /** What an authored op wrote. */
  const done = async <A, T extends JsonValue, C extends string>(
    ctx: CallContext,
    op: Op<A, T, C, "authored">,
    args: A,
  ): Promise<T> => (value(await ask(ctx, op, args)) as { readonly written: T }).written;

  /** Runs the work in a transaction of the capturing package's. */
  function inTx<T>(work: (tx: Transaction) => T): T {
    const attribution = { producedBy: { component: CAPTURE.name, version: "1.0.0" }, actor: actor("ann") };
    return value(transact(captureStore, attribution, (tx) => ({ ok: true as const, value: work(tx) })));
  }

  /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
  async function atDoor(who: CallerName, op: string, args: unknown): Promise<string> {
    const asked = { op, args, credential: who, dryRun: undefined, target: undefined, browser: BROWSERS[who] };
    const answer = await serve(ops, asked);
    return answer.ok ? "accepted" : answer.code;
  }

  return {
    state,
    atDoor,
    clock,
    net,
    team,
    here,
    start,
    fetching,
    signIns,
    scheduler,
    as,
    ask,
    done,
    inTx,
    /** Runs the consumers due now. */
    fire: () => fire(scheduler),
    /** The instant the alarm is set for. */
    alarm: () => (alarm === null ? null : at(alarm)),
  };
}

// ---- orders ----

export const PAGE = "https://records.example.gov/minutes/2026-03";

/** An address the member named in this very call. */
export const named = (address: string = PAGE, signIn: Order["signIn"] = null): Order => ({
  address: web(address),
  directedBy: { directed: "none" },
  signIn,
});

/** An address asked for under an act. */
export const under = (kind: DirectingActKind, act: string, address: string = PAGE): Order => ({
  address: web(address),
  directedBy: { directed: "act", kind, act: id(act) },
  signIn: null,
});

/** Has an act stand for the member, naming the addresses that begin so. */
export function stand(
  w: World,
  kind: DirectingActKind,
  act: string,
  member: string,
  scope = "https://",
  given: Partial<Mandate> = {},
): void {
  w.here.acts.set(`${kind} ${act}`, {
    member: actor(member),
    covers: (address) => address.startsWith(scope),
    finishes: false,
    directsLogin: () => false,
    ...given,
  });
}

export const bounds = (given: Partial<FetchBounds> = {}): FetchBounds => ({
  routes: "publisher",
  mostBytes: 1_000_000,
  answerWithinMs: 10_000,
  unlessChanged: null,
  from: null,
  ...given,
});

// ---- sign-ins ----

export const SITE = "records.example.gov";

/** Has the member calling sign in at a place, by the way given, and answers what opens it. */
export async function signedInAt(
  w: World,
  ctx: CallContext,
  given: Partial<SourcePlace> & { readonly charge?: string | null; readonly way?: "page" | "box" | "key" } = {},
): Promise<Extract<SignIn, { readonly secret: unknown }>> {
  const { site = SITE, whose = "own", charge = null, way = "page" } = given;
  const secret = secretOf(value(browserOwner(w.signIns, ctx)));
  const { ticket } = await w.done(ctx, beginSourceSignIn, {
    site,
    whose,
    page: way === "key" ? null : `https://${site}/sign-in`,
    window: { width: 1200, height: 800 },
    told: browserNotices,
    charge,
    secret,
  });
  w.team.signedIn(ticket, way);
  return { place: { site, whose }, secret, chargeShown: charge };
}

/** A member's secret, as these cases make one. */
export const secretOf = (owner: OwnerName, password = "first"): MemberSecret =>
  `secret-${password}-${owner}` as MemberSecret;
