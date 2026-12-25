// Helpers shared by the cases run in workerd: every package capture depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; packages that stand for those that keep
// questions, files' verdicts and other acts; and capture started over them.
import assert from "node:assert/strict";
import { browserNotices, type MemberSecret } from "@civicsmith/fleet-browser";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import {
  FETCH_PACKAGE,
  type Mandate,
  registerMandateReader,
  registerUnattendedGate,
  startFetch,
} from "@civicsmith/intake-fetch";
import {
  beginSourceSignIn,
  browserOwner,
  type HandOverMeans,
  MEMBER_SIGN_INS_PACKAGE,
  openSourceSignIn,
  startMemberSignIns,
} from "@civicsmith/intake-member-sign-ins";
import {
  AUTHORITY_PACKAGE,
  activeMemberReader,
  claim,
  contributeReader,
  installClaim,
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
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  declareOp,
  type ForeignCode,
  type Nature,
  needs,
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
  type TargetKind,
} from "@civicsmith/kernel-ops";
import { registerNewerDocumentsReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, receiptsOf, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  type EdgeKind,
  promote,
  RECORD_PACKAGE,
  registerEdgeKind,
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
  bindEveryScope,
  bindPackage,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  type Arrival,
  abandonUpload,
  beginUpload,
  CAPTURE_ITEMS,
  CAPTURE_PACKAGE,
  type Captured,
  type CaptureOutcome,
  type CaptureStart,
  captureAddress,
  type FileStated,
  finishUpload,
  type HeldDocument,
  heldDocument,
  heldInConfidence,
  INFORMATION,
  newerDocuments,
  type Purpose,
  putUploadPart,
  registerDocumentForgetter,
  registerFileUse,
  registerRunReader,
  releaseDocuments,
  reviewForRelease,
  startCapture,
  UPLOAD_PART_BYTES,
  useJudged,
  type Weighing,
} from "../../contract.ts";
import { teamBrowser } from "./browser.ts";
import { internet } from "./internet.ts";
import { keepTime, START, timeless } from "./time.ts";

export * from "./time.ts";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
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
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const INQUIRY_ID = value(declareIdKind("INQ", "opaque", null, false));

/** A package above capture, through which the cases call its ops and join its transactions. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("intake-above"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [
    CAPTURE_PACKAGE.name,
    FETCH_PACKAGE.name,
    LOOKS_PACKAGE.name,
    MEMBERS_PACKAGE.name,
    AUTHORITY_PACKAGE.name,
    CREDENTIALS_PACKAGE.name,
  ],
};
/** The package that keeps questions, in the scope the team shares them in. */
const QUESTIONS: PackageDeclaration<"meaning"> = {
  name: pkg("slice-questions"),
  scope: "meaning",
  tables: [],
  idKinds: [INQUIRY_ID],
  dependsOn: [CAPTURE_PACKAGE.name],
};
/** The package that keeps edges of links between documents. */
const TIES: PackageDeclaration<"corpus"> = {
  name: pkg("substrate-ties"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
};

/** Each member's browser, as their requests carry it. */
export const BROWSERS: Readonly<Record<string, string>> = {
  ann: "Mozilla/5.0 (ann's own browser)",
  bo: "Mozilla/5.0 (bo's own browser)",
  cy: "Mozilla/5.0 (cy's own browser)",
  adm: "Mozilla/5.0 (adm's own browser)",
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

export const RUN = "RUN-1";
const run = (name: string, member: string): ResolvedCaller => ({
  caller: actor(name),
  class: "assistant",
  actsFor: actor(member),
  session: null,
  run: { id: RUN as RunId, context: { kind: "project", item: TIPS } },
});

/** Two projects: ann owns and works in both, bo works in the first; cy works in the second alone. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
  adm: { projects: [], skeleton: [], administers: true },
  eve: { projects: "all", skeleton: [], administers: false },
};

/** The callers known by name, as if signed in: ann, bo and cy, members who contribute; adm, who administers; eve, who
 *  sees every project; the assistant in a run of ann's over a project; the scheduler and the operator. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  adm: session("adm"),
  eve: session("eve"),
  run: run("ai-1", "ann"),
  loose: { caller: actor("ai-2"), class: "assistant", actsFor: actor("ann"), session: null },
  // Ann, while she is away.
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
};
/** A session a member signed in to. */
export type Session = { readonly session: string };
export type CallerName = "ann" | "bo" | "cy" | "adm" | "eve" | "away" | "run" | "loose" | "scheduler" | "operator";

/** An op through which a case takes the context the door makes, with the browser the request carried. */
const TAKE_CONTEXT = value(
  declareOp<null, "one", boolean, never, "authored">({
    owner: ABOVE.name,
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

const machine = {
  states: ["open", "closed"],
  legacyStates: [],
  transitions: [{ from: "open", to: "closed", binds: false }],
  retired: ["closed"],
  lowest: "open",
};

export type Options = Partial<Pick<CaptureStart, "redactor" | "systemOf" | "systemKnown">> & {
  readonly forgetters?: readonly string[];
  /** The packages that keep what may rest on a document. */
  readonly resting?: readonly string[];
  /** When it is started, for one made again over the same object: a restart. */
  readonly startedAt?: number;
  /** Whether files are held out of use until a case releases them. */
  readonly unscanned?: true;
  readonly unready?: true;
  /** Files kept apart from the others of the case, as those of a new copy are. */
  readonly newFiles?: true;
};

export type World = Awaited<ReturnType<typeof world>>;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(options.startedAt ?? START);
  const net = internet(clock);
  const team = teamBrowser(net, clock);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  // Every case of a file shares one bucket, so each keeps its files under a name of its own.
  const filesOf = filesName(state, options.newFiles);
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const stores = {
    members: value(bindPackage(store, MEMBERS_PACKAGE)),
    authority: value(bindPackage(store, AUTHORITY_PACKAGE)),
    credentials: value(bindPackage(store, CREDENTIALS_PACKAGE)),
    provenance: value(bindPackage(store, PROVENANCE_PACKAGE)),
    fetch: value(bindPackage(store, FETCH_PACKAGE)),
    signIns: value(bindPackage(store, MEMBER_SIGN_INS_PACKAGE)),
    attesting: value(bindPackage(store, ATTESTATIONS_PACKAGE)),
    looks: value(bindPackage(store, LOOKS_PACKAGE)),
    capture: value(bindPackage(store, CAPTURE_PACKAGE)),
    questions: value(bindPackage(store, QUESTIONS)),
    above: value(bindPackage(store, ABOVE)),
    scheduler: value(bindPackage(store, SCHEDULER_PACKAGE)),
  };
  const ops = createOps<string, string>(clock);
  const holds = {
    members: value(bindOpsPackage(ops, MEMBERS_PACKAGE)),
    authority: value(bindOpsPackage(ops, AUTHORITY_PACKAGE)),
    credentials: value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
    provenance: value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
    fetch: value(bindOpsPackage(ops, FETCH_PACKAGE)),
    signIns: value(bindOpsPackage(ops, MEMBER_SIGN_INS_PACKAGE)),
    attesting: value(bindOpsPackage(ops, ATTESTATIONS_PACKAGE)),
    looks: value(bindOpsPackage(ops, LOOKS_PACKAGE)),
    capture: value(bindOpsPackage(ops, CAPTURE_PACKAGE)),
    above: value(bindOpsPackage(ops, ABOVE)),
    scheduler: value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
  };

  const here = {
    /** The members who are gone, and those who no longer contribute. */
    gone: new Set<string>(),
    idle: new Set<string>(),
    gate: true as boolean | null,
    /** A project a known member takes part in no more, by their name. */
    leftProject: new Map<string, Id<string>>(),
    /** What another package's acts authorize, by kind and id. */
    acts: new Map<string, Mandate>(),
    /** Whether an act of another package's may be seen. */
    seesActs: true,
    /** Why a file is out of use, by its digest, or by anything where every file is. */
    held: new Map<string, string>(),
    unscanned: options.unscanned === true,
    /** Files released though none is scanned. */
    clear: new Set<string>(),
    /** What the litigation hold's check answers. */
    hold: false as boolean | null,
    /** What the packages above were told to forget. */
    forgotten: [] as string[],
    /** The member each run works for, and whether anyone but the scheduler sees one. */
    runs: new Map<string, string>([[RUN, "ann"]]),
    seesRun: true,
    projects: new Map<string, readonly string[]>([
      [TIPS, ["ann"]],
      [DUES, ["ann"]],
    ]),
  };
  value(registerHoldCheck(store, async () => here.hold));

  const members = value(startMembers(stores.members, holds.members, clock, randomness));
  const authority = value(startAuthority(stores.authority, holds.authority, clock, randomness, members.asked));
  const credentials = value(
    startCredentials(
      stores.credentials,
      holds.credentials,
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = typeof presented === "string" && Object.hasOwn(CALLERS, presented) ? CALLERS[presented] : undefined;
      return found === undefined ? credentials.resolver(presented) : { ok: true, value: found };
    }),
  );
  value(
    registerSightProducer(ops, (caller): Outcome<Sight, string> => {
      const all: Sight = { projects: "all", skeleton: [], administers: false };
      const none: Sight = { projects: [], skeleton: [], administers: false };
      if (CALLERS[String(caller.caller)] === undefined && !String(caller.caller).startsWith("ai-"))
        return authority.sight(caller);
      if (caller.actsFor === null) return { ok: true, value: all };
      const sight = SIGHTS[String(caller.actsFor)] ?? none;
      const left = here.leftProject.get(String(caller.actsFor));
      const projects = sight.projects === "all" ? "all" : sight.projects.filter((project) => project !== left);
      return { ok: true, value: { ...sight, projects } };
    }),
  );
  value(registerQuestionCheck(credentials.root, async () => true));
  value(registerMemberSecrets(members.root, credentials.secrets));
  value(registerKeepAway(authority.root, () => ({ team: false, projects: [] })));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(members.root, kind, async () => []));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const useOf = (files: readonly Sha256Hex[]) => {
    const why = files.map(
      (file) => here.held.get(file) ?? (here.unscanned && !here.clear.has(file) ? "awaiting_scan" : null),
    );
    const code = why.find((one) => one !== null);
    return code === undefined || code === null
      ? ({ use: "released" } as const)
      : ({ use: "held", code: code as string as ForeignCode } as const);
  };
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(registerUseReader(record, (_document, files) => useOf(files)));
  const owners = (project: Id<string>) => {
    const held = here.projects.get(project);
    return held === undefined ? null : { owners: held.map(actor) };
  };
  value(registerProjectReader(record, owners));
  const provenanceHold = value(bindRecordPackage(record, scopes.corpus, PROVENANCE_PACKAGE, []));
  const looksHold = value(bindRecordPackage(record, scopes.corpus, LOOKS_PACKAGE, []));
  const captureHold = value(bindRecordPackage(record, scopes.corpus, CAPTURE_PACKAGE, [INFORMATION]));
  const tiesHold = value(bindRecordPackage(record, scopes.corpus, TIES, []));
  const linksTo: EdgeKind = value(registerEdgeKind(tiesHold, "links_to", "the source of one links to the other"));
  const inquiry = value(
    declareBundleType("inquiry" as ObjectTypeName, INQUIRY_ID, [{ version: 1, headings: [] as Heading[], machine }]),
  );
  const questionsHold = value(bindRecordPackage(record, scopes.meaning, QUESTIONS, [inquiry]));
  value(registerEdgeKind(questionsHold, "rests_on", "the question rests on what it names"));
  const provenance = value(startProvenance(stores.provenance, provenanceHold, holds.provenance, clock));
  const looks = value(
    startLooks({
      store: stores.looks,
      ops: holds.looks,
      record: looksHold,
      provenance,
      joined: () => true,
      demandKnown: () => true,
      clock,
      randomness,
    }),
  );

  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      holds.scheduler,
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
      stores.scheduler,
      60 * 60_000,
    ),
  );
  const isKnown = (member: string) => CALLERS[member] !== undefined;
  const [contributes, isActive, stillContributes] = [
    contributeReader(members.root),
    activeMemberReader(members.root),
    memberContributesReader(members.root),
  ];
  const contribute = (ctx: CallContext) =>
    isKnown(ctx.caller) ? ctx.class === "interface" && !here.idle.has(ctx.caller) : contributes(ctx);
  const activeMember: CaptureStart["activeMember"] = (member) =>
    isKnown(member) ? CALLERS[member]?.class === "interface" && !here.gone.has(member) : isActive(member);
  const fetching = value(
    startFetch({
      store: stores.fetch,
      ops: holds.fetch,
      scheduler: value(bindSchedulerPackage(scheduler, FETCH_PACKAGE)),
      provenance,
      contribute,
      activeMember,
      memberContributes: (member) => (isKnown(member) ? !here.idle.has(member) : stillContributes(member)),
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: net.network,
      browser: team.browser,
      signingKey: undefined,
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, (_ctx, act) => here.acts.get(`${kind} ${act}`) ?? null));
    value(registerActReader(provenance, kind, () => here.seesActs));
  }
  value(registerUnattendedGate(fetching, () => here.gate));
  const signIns = value(
    startMemberSignIns({
      store: stores.signIns,
      ops: holds.signIns,
      scheduler: value(bindSchedulerPackage(scheduler, MEMBER_SIGN_INS_PACKAGE)),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser: team.browser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      store: stores.attesting,
      ops: holds.attesting,
      scheduler: value(bindSchedulerPackage(scheduler, ATTESTATIONS_PACKAGE)),
      provenance,
      fetching,
      signIns,
      activeMember,
      signingKey: undefined,
      clock,
      randomness,
    }),
  );
  const catalog = createItemCatalog();
  const items = value(bindItemPackage(catalog, CAPTURE_PACKAGE.name, [...CAPTURE_ITEMS]));

  const files = value(openFiles(timeless(env.FILES), filesOf, "captured"));
  const derived = value(openFiles(timeless(env.FILES), filesOf, "derived", CAPTURE_PACKAGE.name));
  const start: CaptureStart = {
    store: stores.capture,
    files,
    derived,
    ops: holds.capture,
    record: captureHold,
    scheduler: value(bindSchedulerPackage(scheduler, CAPTURE_PACKAGE)),
    items,
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo,
    contribute,
    activeMember,
    joined: (project, member) => {
      const { projects = [] } = SIGHTS[member] ?? {};
      return projects !== "all" && projects.includes(project) && activeMember(member) === true;
    },
    owners,
    everyProject: () => [...here.projects.keys()] as unknown as ReturnType<CaptureStart["everyProject"]>,
    systemOf: options.systemOf ?? (() => null),
    systemKnown: options.systemKnown ?? ((system) => system === "legistar"),
    demandKnown: (kind) => kind === "records_act_order",
    redactor: options.redactor ?? null,
    forgetters: (options.forgetters ?? []).map(pkg),
    resting: (options.resting ?? []).map(pkg),
    clock,
    randomness,
  };
  const capturing = value(startCapture(start));
  value(registerConfidentialReader(members.root, heldInConfidence(capturing)));
  value(registerNewerDocumentsReader(record, newerDocuments(capturing)));
  if (options.unready !== true) {
    value(registerFileUse(capturing, (_document, digests) => useOf(digests)));
    value(
      registerRunReader(capturing, (ctx, one) => {
        const member = here.runs.get(one);
        return member !== undefined && (here.seesRun || ctx.class === "scheduler") ? { member: actor(member) } : null;
      }),
    );
    for (const owner of options.forgetters ?? [])
      value(
        registerDocumentForgetter(
          capturing,
          pkg(owner),
          (_tx, document) => void here.forgotten.push(`${owner} ${document}`),
        ),
      );
  }

  let taken: CallContext | undefined;
  value(
    provideOp(
      holds.above,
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

  /** The context of a call by a caller; one of the interface's class comes through the door, which reads the browser. */
  async function as(who: CallerName | Session): Promise<CallContext> {
    const credential = typeof who === "string" ? who : who.session;
    if (typeof who === "string" && (who === "away" || CALLERS[who]?.class !== "interface"))
      return value(await admitCaller(ops, who));
    const asked = {
      op: "take_context",
      args: null,
      credential,
      dryRun: undefined,
      target: undefined,
      password: "given",
    };
    value(await serve(ops, { ...asked, browser: BROWSERS[credential] ?? "Mozilla/5.0 (signed in)" }));
    if (taken === undefined) throw new Error("the door made no context");
    return taken;
  }

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<T, string, { readonly items?: readonly string[] }>> {
    const ctx = typeof who === "string" ? await as(who) : who;
    const answer = (await call(holds.above, ctx, op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T; readonly by?: unknown };
    const isReceipt = op.description.nature === "authored";
    return { ok: true, value: (isReceipt ? written.written : answer.value) as T };
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => value(await ask(who, op, args));

  /** Claims the copy as its founder, a member signed in for real, for what a known name cannot do. */
  async function founder(): Promise<CallContext> {
    const stranger = value(await admitCaller(ops, undefined));
    value(installClaim(members.root, "the one-time password of the install"));
    const password = "a long enough password";
    await done(stranger, claim, { oneTime: "the one-time password of the install", handle: "fay", password });
    return as(
      (await done(stranger, signIn, { handle: "fay", password, computer: "own" })) as { readonly session: string },
    );
  }

  /** Opens a run of the assistant's for the member signed in, answering its id and its own call. */
  async function runFor(ctx: CallContext): Promise<{ readonly run: string; readonly ctx: CallContext }> {
    const credential = await done(ctx, mintAiCredential, { principal: "self", scope: "look things up", days: 30 });
    const context = { kind: "question", item: id("INQ-2026-abcdefgh12345678") } as const;
    const opened = await done(ctx, openRun, { credential: credential.id, context });
    const { bearer } = value(runBearers(credentials.root).issue(opened.id));
    here.runs.set(opened.id, ctx.caller);
    return { run: opened.id, ctx: value(await admitCaller(ops, bearer)) };
  }

  /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
  async function atDoor(who: CallerName, op: string, args: unknown): Promise<string> {
    const asked = { op, args, credential: who, dryRun: undefined, target: undefined, browser: BROWSERS[who] };
    const answer = await serve(ops, asked);
    return answer.ok ? "accepted" : answer.code;
  }

  /** Runs the work in a transaction of a package above. */
  const inTx = <T, C extends string>(who: string, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> =>
    transact(stores.above, { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor(who) }, work);

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 12): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      if (alarm === null || alarm > clock.now()) return;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
  }

  /** A question the team shares, held by the package that keeps them; or one that rests on a document, limited to the
   *  projects given. */
  function question(rests?: string, restrictedTo?: readonly Id<string>[]): Id<string> {
    const text = writeDocument(
      {
        id: "INQ-0000",
        object_type: "inquiry",
        schema: "inquiry@1",
        title: "A question",
        current_state: "open",
        prior_state: null,
        created: "2026-01-01T00:00:00Z",
        last_updated: "2026-01-01T00:00:00Z",
        produced_by: "tester",
        group: null,
        references: rests === undefined ? [] : [{ kind: "rests_on", target: rests, status: "confirmed", note: "" }],
        state_history: [],
        annotations_open: 0,
        reeval_pending: false,
        visuals: [],
      } as Parameters<typeof writeDocument>[0],
      "",
    );
    return value(
      transact(
        stores.questions,
        { producedBy: { component: QUESTIONS.name, version: "1.0.0" }, actor: actor("ann") },
        (tx) =>
          promote(questionsHold, tx, asked.ann as CallContext, {
            target: {
              create: "inquiry" as ObjectTypeName,
              year: 2026,
              slug: null,
              ...(restrictedTo === undefined ? {} : { restrictedTo }),
            },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
            resolves: [],
          }),
      ),
    ).landed === "promoted"
      ? lastQuestion()
      : assert.fail("the question was not held");
  }
  const asked: { ann?: CallContext } = { ann: await as("ann") };
  const lastQuestion = (): Id<string> => {
    const row = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%bundles%' AND name LIKE '%meaning%'")
      .toArray()[0];
    const [held] = state.storage.sql
      .exec(`SELECT id FROM "${String(row?.name)}" ORDER BY rowid DESC LIMIT 1`)
      .toArray();
    return id(String(held?.id));
  };

  /** Captures an address as a member, answering how it came out. */
  const capture = (
    who: CallerName | CallContext,
    address: string,
    given: Partial<Parameters<typeof captureArgs>[1]> = {},
  ): Promise<CaptureOutcome> => done(who, captureAddress, captureArgs(address, given));

  /** Captures an address that is captured, answering the document. */
  async function captured(who: CallerName, address: string, given = {}): Promise<Captured> {
    const outcome = await capture(who, address, given);
    if (outcome.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(outcome)}`);
    return outcome;
  }

  /** Puts a file's parts under an upload begun of it, answering the upload. */
  async function uploaded(who: CallerName, bytes: Uint8Array, given: Partial<FileStated> = {}): Promise<string> {
    const { upload } = await done(who, beginUpload, stated(bytes, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < bytes.length; index += 1)
      await done(who, putUploadPart, {
        upload,
        index,
        bytes: bytes.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    return upload;
  }

  /** Brings a file in as a member, answering what became of it. */
  const bring = async (who: CallerName, bytes: Uint8Array | string, given: Partial<FileStated> = {}) =>
    ask(who, finishUpload, {
      upload: await uploaded(who, typeof bytes === "string" ? bytesOf(bytes) : bytes, given),
    });

  const heldBy = (who: CallerName, document: string): Promise<HeldDocument> => done(who, heldDocument, { document });

  /** Vouches for a document by itself, as its reviewer. */
  async function vouch(who: CallerName, document: string): Promise<void> {
    const { seen } = await done(who, reviewForRelease, { document });
    const [one] = await done(who, releaseDocuments, {
      documents: [{ document, seen }],
      reason: "I read it",
      alike: null,
    });
    value(one?.outcome as Outcome<unknown, string>);
  }

  return {
    state,
    env,
    store,
    clock,
    net,
    team,
    here,
    start,
    capturing,
    fetching,
    signIns,
    looks,
    provenance,
    scheduler,
    files,
    derived,
    as,
    ask,
    done,
    atDoor,
    inTx,
    settle,
    question,
    capture,
    captured,
    uploaded,
    bring,
    heldBy,
    vouch,
    receipts: async (who: CallerName, digest: Sha256Hex) => receiptsOf(provenance, await as(who), digest),
    /** Tells capture that what it holds was judged anew, and runs what waited on it. */
    founder,
    runFor,
    judge: async (...documents: readonly string[]) => {
      useJudged(capturing, documents.map(id));
      value({ ok: true, value: await fire(scheduler) });
      await settle();
    },
    /** What a member's queue holds of capture's. */
    items: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers.flatMap((one) =>
        one.answered ? one.items : assert.fail(`a producer failed: ${one.failure}`),
      );
    },
    needs: async (who: CallerName, kind: string, on: string) =>
      needs(holds.above, await as(who), { kind: kind as TargetKind, id: id(on) }),
    purge: (target: Parameters<typeof purge>[2]) => purge(store, value(parseStoreName("oakland-team")), target),
    /** The instant the alarm is set for. */
    alarm: () => (alarm === null ? null : at(alarm)),
    fire: () => fire(scheduler),
  };
}

/** Has the team's files tell of each use made of one, before it is made: by what, and of which key. A throw is a bucket
 *  that could not be reached. */
export function watchFiles(w: World, used: (how: string, key: string) => unknown): void {
  const bucket = new Proxy(timeless(w.env.FILES), {
    get: (target, name) => {
      const held = Reflect.get(target, name) as unknown;
      // Taking an upload up again asks the bucket nothing.
      if (typeof held !== "function" || name === "resumeMultipartUpload") return held;
      return async (...given: readonly unknown[]) => {
        await used(String(name), typeof given[0] === "string" ? given[0] : "");
        return Reflect.apply(held, target, given) as unknown;
      };
    },
  });
  Object.assign(w.start, { files: value(openFiles(bucket, filesName(w.state), "captured")) });
}

/** The name the files of a case are kept under. */
export const filesName = (state: DurableObjectState, newFiles?: true) =>
  value(parseStoreName(`${newFiles ? "new" : "team"}-${state.id.toString().toLowerCase()}`));

/** What the tables of capture hold whose names end so. */
export function rowsOf(w: World, table: string): readonly Readonly<Record<string, unknown>>[] {
  const names = w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => name.includes("capture") && name.endsWith(table));
  if (names.length === 0) assert.fail(`no table ${table}`);
  return names.flatMap((name) => w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray());
}

// ---- arguments ----

export const NOTHING: Purpose = { question: null, project: null };
export const FACT: Weighing = { classification: "fact", criticality: "supporting" };
export const CRUCIAL: Weighing = { classification: "fact", criticality: "crucial" };

export const PAGE = "https://records.example.gov/minutes/2026-03";

const captureArgs = (
  address: string,
  given: Partial<
    Omit<
      Parameters<typeof captureAddress extends Op<infer A, infer _T, infer _C, infer _N> ? (a: A) => void : never>[0],
      "address"
    >
  >,
) => ({
  address,
  page: "as_served" as const,
  weighing: FACT,
  purpose: NOTHING,
  archiveSave: "declined" as const,
  signIn: null,
  ...given,
});

/** A file given to a member by hand, unless told otherwise. */
export const GIVEN: Arrival = { came: "given", from: "a clerk at the counter", where: null };

export const stated = (bytes: Uint8Array, given: Partial<FileStated> = {}): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: GIVEN,
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
  ...given,
});

/** A page's markup around a body. */
export const html = (body: string): string =>
  `<!doctype html><html><head><title>t</title></head><body>${body}</body></html>`;

/** Has an act of another package's stand for a member, naming the addresses that begin so. */
export function stand(
  w: World,
  kind: "sweep" | "follow" | "run",
  act: string,
  member: string,
  given: Partial<Mandate> = {},
) {
  w.here.acts.set(`${kind} ${act}`, {
    member: actor(member),
    covers: (address) => address.startsWith("https://"),
    finishes: false,
    directsLogin: () => false,
    ...given,
  });
}

export type { HandOverMeans };
export { abandonUpload };

// ---- sign-ins ----

const SITE = "records.example.gov";

/** Has the member calling sign in at the cases' source, and answers how a call of theirs is signed in there. */
export async function signedInAt(w: World, ctx: CallContext, whose: "own" | "team" = "own") {
  const secret = `secret-first-${value(browserOwner(w.signIns, ctx))}` as MemberSecret;
  const place = { site: SITE, whose } as const;
  const { ticket } = await w.done(ctx, beginSourceSignIn, {
    ...place,
    page: `https://${SITE}/sign-in`,
    window: { width: 1200, height: 800 },
    told: browserNotices,
    charge: null,
    secret,
  });
  w.team.signedIn(ticket);
  return { place, secret, chargeShown: null };
}

/** Whether a request came from a browser signed in. */
export const isSigned = ({ headers }: { readonly headers: readonly { readonly name: string }[] }): boolean =>
  headers.some(({ name }) => name === "cookie");

/** Opens the place a member is signed in at for a run of theirs, and answers how the run's call is signed in. */
export async function openedFor(
  w: World,
  ctx: CallContext,
  run: string,
  signIn: Awaited<ReturnType<typeof signedInAt>>,
) {
  const { place, secret } = signIn;
  const { opening } = value(await openSourceSignIn(w.signIns, ctx, { place, run: id(run), secret }));
  return { place, opening };
}
