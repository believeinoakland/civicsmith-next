// Helpers shared by the cases run in workerd: every package fetch depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name, and members signed in for real where a case needs
// a session of theirs; a package that captures documents, standing for `intake/capture`; and fetch started over them.
import assert from "node:assert/strict";
import { browserNotices, type MemberSecret, type OwnerName } from "@civicsmith/fleet-browser";
import {
  AUTHORITY_PACKAGE,
  activeMemberReader,
  type Cover,
  claim,
  contributeReader,
  enroll,
  installClaim,
  inviteMember,
  memberContributesReader,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  startAuthority,
} from "@civicsmith/kernel-authority";
import {
  CREDENTIALS_PACKAGE,
  mintAiCredential,
  openRun,
  registerQuestionCheck,
  runBearers,
  signIn,
  startCredentials,
} from "@civicsmith/kernel-credentials";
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
  type ArchiveSaveChoice,
  type ArrivalStated,
  beginSourceSignIn,
  browserOwner,
  FETCH_PACKAGE,
  type FetchBounds,
  type FetchStart,
  type Mandate,
  type Order,
  oweAttestations,
  type PublicAddress,
  readPublicAddress,
  registerMandateReader,
  registerUnattendedGate,
  type SignIn,
  type SourcePlace,
  startFetch,
} from "../../contract.ts";
import { type TeamBrowser, teamBrowser } from "./browser.ts";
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

export type Options = Partial<Pick<FetchStart, "browser" | "settings" | "signingKey" | "ownHosts">> & {
  /** What the browser held before, for a copy started again. */
  readonly kept?: TeamBrowser;
  readonly sealKey?: string | null;
  readonly locale?: string | null;
  /** When it is started, for one made again over the same object: a restart. */
  readonly startedAt?: number;
  /** Whether the gap after a request may be drawn short: else it is at least a minute's share of the host's figure, so
   *  that no run of short ones spends the allowance and has a case's later request held. */
  readonly shortGaps?: boolean;
};

export type World = Awaited<ReturnType<typeof world>>;

export async function world(state: DurableObjectState, options: Options = {}) {
  const clock = keepTime(options.startedAt ?? START);
  const net = internet(clock);
  const team = teamBrowser(net, clock);
  for (const [owner, member] of options.kept?.members ?? []) team.members.set(owner, member);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const membersStore = value(bindPackage(store, MEMBERS_PACKAGE));
  const authorityStore = value(bindPackage(store, AUTHORITY_PACKAGE));
  const credentialsStore = value(bindPackage(store, CREDENTIALS_PACKAGE));
  const provenanceStore = value(bindPackage(store, PROVENANCE_PACKAGE));
  const fetchStore = value(bindPackage(store, FETCH_PACKAGE));
  const captureStore = value(bindPackage(store, CAPTURE));
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));

  const ops = createOps<string, string>(clock);
  const membersOps = value(bindOpsPackage(ops, MEMBERS_PACKAGE));
  const authorityOps = value(bindOpsPackage(ops, AUTHORITY_PACKAGE));
  const credentialsOps = value(bindOpsPackage(ops, CREDENTIALS_PACKAGE));
  const provenanceOps = value(bindOpsPackage(ops, PROVENANCE_PACKAGE));
  const fetchOps = value(bindOpsPackage(ops, FETCH_PACKAGE));
  const captureOps = value(bindOpsPackage(ops, CAPTURE));
  const schedulerOps = value(bindOpsPackage(ops, SCHEDULER_PACKAGE));

  const roster = value(startMembers(membersStore, membersOps, clock, randomness));
  const authority = value(startAuthority(authorityStore, authorityOps, clock, randomness, roster.asked));
  const sealKey = options.sealKey === null ? undefined : (options.sealKey ?? SEAL_KEY);
  const credentials = value(startCredentials(credentialsStore, credentialsOps, clock, randomness, undefined, sealKey));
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
    /** The members who are gone, and those who no longer contribute, of the callers known by name. */
    gone: new Set<string>(),
    idle: new Set<string>(),
    /** The team's own hosts, or `null` while they cannot be read. */
    ownHosts: ["team.example.org", ".workers.example.org"] as readonly string[] | null,
    gate: true as boolean | null,
    acts: new Map<string, Mandate>(),
  };
  const contributes = contributeReader(roster.root);
  const active = activeMemberReader(roster.root);
  const memberContributes = memberContributesReader(roster.root);
  const start: FetchStart = {
    store: fetchStore,
    ops: fetchOps,
    scheduler: value(bindSchedulerPackage(scheduler, FETCH_PACKAGE)),
    provenance,
    contribute: (ctx) => (known(String(ctx.caller)) ? !here.idle.has(ctx.caller) : contributes(ctx)),
    activeMember: (member) => (known(String(member)) ? !here.gone.has(member) : active(member)),
    memberContributes: (member) => (known(String(member)) ? !here.idle.has(member) : memberContributes(member)),
    ownHosts: options.ownHosts ?? (() => here.ownHosts),
    locale: () => options.locale ?? null,
    browser: options.browser ?? team.browser,
    ownNetwork: net.network,
    signingKey: options.signingKey,
    settings: options.settings ?? {},
    clock,
    randomness: {
      fill(bytes) {
        randomness.fill(bytes);
        // Four bytes are a chance drawn, the first the greatest part of it.
        if (bytes.length === 4 && options.shortGaps !== true) bytes[0] = Number(bytes[0]) | 0x80;
      },
    },
  };
  const fetching = value(startFetch(start));
  for (const kind of ["request", "sweep", "follow", "run", "import"] as const satisfies readonly DirectingActKind[])
    value(registerMandateReader(fetching, kind, (_ctx, act) => here.acts.get(`${kind} ${act}`) ?? null));
  value(registerUnattendedGate(fetching, () => here.gate));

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

  /** Claims the copy as its founder and enrolls members, each signed in, answering each one's session. */
  async function members<Name extends string>(
    ...names: readonly Name[]
  ): Promise<Readonly<Record<Name | "fay", { readonly session: string }>>> {
    const stranger = await admitted(undefined);
    const enter = async (handle: string) => ({
      session: (await done(stranger, signIn, { handle, password: PASSWORD, computer: "own" })).session as string,
    });
    value(installClaim(roster.root, ONE_TIME));
    await done(stranger, claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD });
    const fay = await enter("fay");
    const sessions: Record<string, { readonly session: string }> = { fay };
    for (const name of names) {
      const made = await done(await as(fay), inviteMember, {
        cover: `cover of ${name}` as Cover,
        capabilities: ["contribute"],
      });
      await done(stranger, enroll, { invitation: made.secret, handle: name, password: PASSWORD });
      sessions[name] = await enter(name);
    }
    return sessions as Readonly<Record<Name | "fay", { readonly session: string }>>;
  }

  /** Opens a run of the assistant's for the member whose session it is, answering the run and its bearer's context. */
  async function assistantFor(who: { readonly session: string }) {
    const ctx = await as(who);
    const credential = await done(ctx, mintAiCredential, { principal: "self", scope: "look things up", days: 30 });
    const run = await done(ctx, openRun, {
      credential: credential.id,
      context: { kind: "question", item: id("QUES-2026-abcdefgh12345678") },
    });
    const { bearer } = value(runBearers(credentials.root).issue(run.id));
    return { run: id(run.id), ctx: await admitted(bearer) };
  }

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
      if (archiveSave !== null) oweAttestations(fetching, tx, ctx, digest, document, archiveSave, arrival);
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
    scheduler,
    provenance,
    captureHold,
    as,
    ask,
    done,
    members,
    assistantFor,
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
  const secret = secretOf(value(browserOwner(w.fetching, ctx)));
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
