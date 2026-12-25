// Helpers shared by the cases run in workerd: every package this one depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; a package that captures documents, standing for
// `intake/capture`; and this package started over them.
import assert from "node:assert/strict";
import { browserNotices, type MemberSecret } from "@civicsmith/fleet-browser";
import {
  type ArchiveSaveChoice,
  FETCH_PACKAGE,
  type FetchBounds,
  type FetchStart,
  type Order,
  type PublicAddress,
  readPublicAddress,
  registerMandateReader,
  registerUnattendedGate,
  type SourcePlace,
  startFetch,
} from "@civicsmith/intake-fetch";
import {
  beginSourceSignIn,
  browserOwner,
  MEMBER_SIGN_INS_PACKAGE,
  startMemberSignIns,
} from "@civicsmith/intake-member-sign-ins";
import {
  AUTHORITY_PACKAGE,
  activeMemberReader,
  contributeReader,
  memberContributesReader,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  startAuthority,
} from "@civicsmith/kernel-authority";
import { CREDENTIALS_PACKAGE, registerQuestionCheck, startCredentials } from "@civicsmith/kernel-credentials";
import {
  declareIdKind,
  type Heading,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE, startMembers } from "@civicsmith/kernel-members";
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
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import {
  type DirectingActKind,
  type Observation,
  PROVENANCE_PACKAGE,
  type Receipt,
  recordReceipt,
  registerBytes,
  startProvenance,
} from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  type Promoted,
  promote,
  RECORD_PACKAGE,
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
  bindEveryScope,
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
  type ArrivalStated,
  ATTESTATIONS_PACKAGE,
  type AttestationsStart,
  oweAttestations,
  startAttestations,
} from "../../contract.ts";
import { teamBrowser } from "./browser.ts";
import { internet } from "./internet.ts";
import { keepTime, START } from "./time.ts";

export * from "./time.ts";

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
const DOC = value(declareIdKind("DOC", "sequential", null, false));

const CAPTURE: PackageDeclaration<"corpus"> = {
  name: pkg("intake-capture"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [
    PROVENANCE_PACKAGE.name,
    MEMBERS_PACKAGE.name,
    AUTHORITY_PACKAGE.name,
    CREDENTIALS_PACKAGE.name,
    FETCH_PACKAGE.name,
    MEMBER_SIGN_INS_PACKAGE.name,
    ATTESTATIONS_PACKAGE.name,
  ],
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

export const TIPS = id("PRJ-2026-0001");
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS], skeleton: [], administers: false },
  adm: { projects: [], skeleton: [], administers: true },
};

const machine = {
  states: ["captured", "retired"],
  legacyStates: [],
  transitions: [{ from: "captured", to: "retired", binds: false }],
  retired: ["retired"],
  lowest: "captured",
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
    asksPassword: true,
    parse: () => ({ ok: true, value: null }),
  }),
);

/** The team's signing key in these cases: made up, never used elsewhere. */
export const SIGNING_KEY = "MC4CAQAwBQYDK2VwBCIEIAcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcH";
const SEAL_KEY = "a seal key of these cases only, long enough";
const ONE_TIME = "the one-time password of the install";
const PASSWORD = "a long enough password";

export type Options = Partial<Pick<FetchStart, "settings"> & Pick<AttestationsStart, "signingKey">> & {
  /** When it is started, for one made again over the same object: a restart. */
  readonly startedAt?: number;
};

export type World = Awaited<ReturnType<typeof world>>;

export async function world(state: DurableObjectState, options: Options = {}) {
  const clock = keepTime(options.startedAt ?? START);
  const net = internet(clock);
  const team = teamBrowser(net, clock);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const membersStore = value(bindPackage(store, MEMBERS_PACKAGE));
  const authorityStore = value(bindPackage(store, AUTHORITY_PACKAGE));
  const credentialsStore = value(bindPackage(store, CREDENTIALS_PACKAGE));
  const provenanceStore = value(bindPackage(store, PROVENANCE_PACKAGE));
  const fetchStore = value(bindPackage(store, FETCH_PACKAGE));
  const signInsStore = value(bindPackage(store, MEMBER_SIGN_INS_PACKAGE));
  const attestationsStore = value(bindPackage(store, ATTESTATIONS_PACKAGE));
  const captureStore = value(bindPackage(store, CAPTURE));
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));

  const ops = createOps<string, string>(clock);
  const membersOps = value(bindOpsPackage(ops, MEMBERS_PACKAGE));
  const authorityOps = value(bindOpsPackage(ops, AUTHORITY_PACKAGE));
  const credentialsOps = value(bindOpsPackage(ops, CREDENTIALS_PACKAGE));
  const provenanceOps = value(bindOpsPackage(ops, PROVENANCE_PACKAGE));
  const fetchOps = value(bindOpsPackage(ops, FETCH_PACKAGE));
  const signInsOps = value(bindOpsPackage(ops, MEMBER_SIGN_INS_PACKAGE));
  const attestationsOps = value(bindOpsPackage(ops, ATTESTATIONS_PACKAGE));
  const captureOps = value(bindOpsPackage(ops, CAPTURE));
  const schedulerOps = value(bindOpsPackage(ops, SCHEDULER_PACKAGE));

  const roster = value(startMembers(membersStore, membersOps, clock, randomness));
  const authority = value(startAuthority(authorityStore, authorityOps, clock, randomness, roster.asked));
  const credentials = value(startCredentials(credentialsStore, credentialsOps, clock, randomness, undefined, SEAL_KEY));
  const known = (name: unknown): ResolvedCaller | undefined =>
    typeof name === "string" && Object.hasOwn(CALLERS, name) ? CALLERS[name] : undefined;
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = known(presented);
      return found === undefined ? credentials.resolver(presented) : { ok: true, value: found };
    }),
  );
  value(
    registerSightProducer(ops, (caller): Outcome<Sight, string> => {
      const name = String(caller.caller);
      if (CALLERS[name] === undefined && name !== "ai-1") return authority.sight(caller);
      const all: Sight = { projects: "all", skeleton: [], administers: false };
      const none: Sight = { projects: [], skeleton: [], administers: false };
      return { ok: true, value: caller.actsFor === null ? all : (SIGHTS[String(caller.actsFor)] ?? none) };
    }),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerMemberSecrets(roster.root, credentials.secrets));
  value(registerKeepAway(authority.root, () => ({ team: false, projects: [] })));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(roster.root, kind, async () => []));
  value(registerConfidentialReader(roster.root, async () => 0));
  value(registerQuestionCheck(credentials.root, async () => true));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(registerUseReader(record, () => ({ use: "released" })));
  const provenanceHold = value(bindRecordPackage(record, scopes.corpus, PROVENANCE_PACKAGE, []));
  const documents = value(
    declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: [] as Heading[], machine }]),
  );
  const captureHold = value(bindRecordPackage(record, scopes.corpus, CAPTURE, [documents]));
  const provenance = value(startProvenance(provenanceStore, provenanceHold, provenanceOps, clock));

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
    /** The members who are gone, of the callers known by name. */
    gone: new Set<string>(),
  };
  const contribute = contributeReader(roster.root);
  const active = activeMemberReader(roster.root);
  const memberContributes = memberContributesReader(roster.root);
  const activeMember: FetchStart["activeMember"] = (member) =>
    known(String(member)) ? !here.gone.has(member) : active(member);
  const contributes: FetchStart["contribute"] = (ctx) => known(String(ctx.caller)) !== undefined || contribute(ctx);
  const fetching = value(
    startFetch({
      store: fetchStore,
      ops: fetchOps,
      scheduler: value(bindSchedulerPackage(scheduler, FETCH_PACKAGE)),
      contribute: contributes,
      activeMember,
      memberContributes: (member) => known(String(member)) !== undefined || memberContributes(member),
      ownHosts: () => ["team.example.org", ".workers.example.org"],
      locale: () => null,
      browser: team.browser,
      ownNetwork: net.network,
      settings: options.settings ?? {},
      clock,
      randomness: {
        fill(bytes) {
          randomness.fill(bytes);
          // Four bytes are a chance drawn, the first the greatest part of it: the gap after a request is at least a
          // minute's share of the host's figure, so that no run of short ones spends the allowance and has a case's
          // later request held.
          if (bytes.length === 4) bytes[0] = Number(bytes[0]) | 0x80;
        },
      },
    }),
  );
  for (const kind of ["request", "sweep", "follow", "run", "import"] as const satisfies readonly DirectingActKind[])
    value(registerMandateReader(fetching, kind, () => null));
  value(registerUnattendedGate(fetching, () => true));
  const signIns = value(
    startMemberSignIns({
      store: signInsStore,
      ops: signInsOps,
      scheduler: value(bindSchedulerPackage(scheduler, MEMBER_SIGN_INS_PACKAGE)),
      fetching,
      contribute: contributes,
      activeMember,
      lastDeparture: () => null,
      browser: team.browser,
      clock,
      randomness,
    }),
  );
  const start: AttestationsStart = {
    store: attestationsStore,
    ops: attestationsOps,
    scheduler: value(bindSchedulerPackage(scheduler, ATTESTATIONS_PACKAGE)),
    provenance,
    fetching,
    signIns,
    activeMember,
    signingKey: options.signingKey,
    clock,
    randomness,
  };
  const attesting = value(startAttestations(start));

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
    who: CallerName | { readonly session: string },
    browser?: string | null,
    browserHints?: Readonly<Record<string, string>>,
  ): Promise<CallContext> {
    const credential = typeof who === "string" ? who : who.session;
    // What is read for a member who is away comes through no door.
    if (typeof who === "string" && (CALLERS[who]?.class !== "interface" || who === "away")) return admitted(credential);
    const own = browser === undefined ? (BROWSERS[credential] ?? "Mozilla/5.0 (signed in)") : browser;
    value(
      await serve(ops, {
        op: "take_context",
        args: null,
        credential,
        dryRun: undefined,
        target: undefined,
        password: "given",
        ...(own === null ? {} : { browser: own }),
        ...(browserHints === undefined ? {} : { browserHints }),
      }),
    );
    if (taken === undefined) throw new Error("the door made no context");
    return taken;
  }
  const admitted = async (credential: unknown): Promise<CallContext> => value(await admitCaller(ops, credential));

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

  /** Captures bytes in the call given, as the observation says they came, owing their attestations in the same commit
   *  unless told not to, under a document limited to the project given where one is. A digest already held arrives again
   *  at its document of the same sight. */
  const homes = new Map<string, Id<string>>();
  function capture(
    ctx: CallContext,
    bytes: string,
    observed: Observation,
    archiveSave: ArchiveSaveChoice | null = "team_setting",
    only?: Id<string>,
    arrival: ArrivalStated = { givenByPerson: false, place: placeIn(observed) },
  ): { readonly capture: Sha256Hex; readonly document: Id<string>; readonly receipt: Receipt } {
    const digest = sha256(bytes);
    return inTx((tx) => {
      const home = `${digest} ${only ?? ""}`;
      let document = homes.get(home);
      if (document === undefined) {
        const made = value(
          promote(captureHold, tx, ctx, {
            target: {
              create: "document" as ObjectTypeName,
              year: 2026,
              slug: null,
              ...(only === undefined ? {} : { restrictedTo: [only] }),
            },
            writer: { writer: "authored" },
            files: [
              { held: "inline", path: "bundle.md", text: DOCUMENT, sha256: null },
              { held: "large", path: "capture.bin", sha256: digest, bytes: bytes.length },
            ],
            resolves: [],
          }),
        ) as Promoted;
        document = made.bundle;
        homes.set(home, document);
        value(registerBytes(provenance, tx, ctx, digest, document, []));
      }
      const receipt = value(recordReceipt(provenance, tx, ctx, digest, document, "document", observed));
      if (archiveSave !== null) oweAttestations(attesting, tx, ctx, digest, document, archiveSave, arrival);
      return { capture: digest, document, receipt };
    });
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
    store,
    clock,
    net,
    team,
    here,
    start,
    fetching,
    signIns,
    attesting,
    /** The three packages an expunging and a cut reach, each with its own store. */
    reached: [
      [FETCH_PACKAGE, fetchStore],
      [MEMBER_SIGN_INS_PACKAGE, signInsStore],
      [ATTESTATIONS_PACKAGE, attestationsStore],
    ] as const,
    scheduler,
    provenance,
    as,
    ask,
    done,
    inTx,
    capture,
    /** Runs the consumers due now. */
    fire: () => fire(scheduler),
    /** The instant the alarm is set for. */
    alarm: () => (alarm === null ? null : at(alarm)),
  };
}

/** The place an observation's fetch was signed in at, as whoever captures states it: the host itself. */
const placeIn = (observed: Observation): SourcePlace | null =>
  "fetch" in observed && observed.fetch !== null && observed.fetch.signedInAs !== null
    ? { site: new URL(observed.fetch.retrievedFrom).hostname, whose: "own" }
    : null;

const DOCUMENT = writeDocument(
  {
    id: "DOC-2026-0000",
    object_type: "document",
    schema: "document@1",
    title: "A captured document",
    current_state: "captured",
    prior_state: null,
    created: "2020-01-01T00:00:00Z",
    last_updated: "2020-01-01T00:00:00Z",
    produced_by: "tester",
    group: "oakland-team",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  } as Parameters<typeof writeDocument>[0],
  "",
);

// ---- orders ----

export const PAGE = "https://records.example.gov/minutes/2026-03";

/** An address the member named in this very call. */
export const named = (address: string = PAGE, signIn: Order["signIn"] = null): Order => ({
  address: web(address),
  directedBy: { directed: "none" },
  signIn,
});

export const bounds = (given: Partial<FetchBounds> = {}): FetchBounds => ({
  routes: "publisher",
  mostBytes: 1_000_000,
  answerWithinMs: 10_000,
  unlessChanged: null,
  from: null,
  ...given,
});

// ---- sign-ins ----

/** Has the member calling sign in on a site's page, with an account of their own. */
export async function signedInAt(w: World, ctx: CallContext, site: string): Promise<void> {
  const { ticket } = await w.done(ctx, beginSourceSignIn, {
    site,
    whose: "own",
    page: `https://${site}/sign-in`,
    window: { width: 1200, height: 800 },
    told: browserNotices,
    charge: null,
    secret: `secret-${value(browserOwner(w.signIns, ctx))}` as MemberSecret,
  });
  w.team.signedIn(ticket, "page");
}
