// The world the cases run in: every package case-drafts depends on, bound over the case's own object and started as the
// composition root starts them; callers known by name; a composer that stands in for `slice/case-checks`, whose
// answers a case sets; and case-drafts started over them, with review-copies over it, last.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get } from "@civicsmith/found-jurisdictions";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { registerPurposeWords } from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { registerTextIndex, textReader } from "@civicsmith/intake-text";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import type { Position } from "@civicsmith/kernel-authority";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  keyStanding,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, type TeamSlug } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerRun,
  createOps,
  provideOp,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { readPassage, registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  heldAndVisible,
  openProjector,
  RECORD_PACKAGE,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  bindEveryScope,
  bindPackage,
  fileKey,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  registerRoute,
  registerRunReads,
  type WorkRequest,
} from "@civicsmith/kernel-work";
import { BIAS_BUNDLE, BIAS_PACKAGE, POLICY_STATEMENTS_WORK, startBias } from "@civicsmith/slice-bias";
import { CONTENT_PACKAGE, OBSERVATION, passageReader, registerCited, startContent } from "@civicsmith/slice-content";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import { NETWORK_PACKAGE, startNetwork } from "@civicsmith/slice-network";
import { PUBLIC_READ_ITEMS, PUBLIC_READ_PACKAGE, startPublicRead } from "@civicsmith/slice-public-read";
import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import {
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import { type KindRegistration, type LayerRegistration, openNorms, registerLayer } from "@civicsmith/substrate-norms";
import {
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  registerHypothesisTest as registerObligationsHypothesisTest,
  startObligations,
} from "@civicsmith/substrate-obligations";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  registerHypothesisTest as registerOrganisationsHypothesisTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { linksTo, registerTextReader, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import {
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_FAMILY,
  ACQUISITION_FAMILY_FORGETTERS,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { ANALYSIS_FAMILY, startAnalysisFamily } from "@civicsmith/world-analysis";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import { PUBLISHED_FAMILY, startPublishedFamily } from "@civicsmith/world-published";
import { newKey } from "@civicsmith/world-published/publishers";
import { QUESTION_FAMILY, QUESTION_FAMILY_RESTING, startQuestionFamily } from "@civicsmith/world-questions";
import { SOURCES_FAMILY, startSourcesFamily } from "@civicsmith/world-sources";
import {
  CASE_DRAFTS_ITEMS,
  CASE_DRAFTS_PACKAGE,
  copiesResting,
  DRAFTING_WORK,
  draftsResting,
  REVIEW_COPIES_PACKAGE,
  type ReviewCopiesStart,
  registerDraftComposer,
  registerDraftHolds,
  startCaseDrafts,
  startReviewCopies,
} from "./both.ts";
import { type Composing, composerOf } from "./composer.ts";

export * from "@civicsmith/clock";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}

export const actor = (name: string) => value(parseActor(name));
/** The team whose copy this is. */
export const TEAM = "oakland-team" as TeamSlug;
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));

/** A package above, through which the cases call ops and open questions of their own. */
export const ABOVE: PackageDeclaration<"meaning"> = {
  name: pkg("slice-above"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [
    CASE_DRAFTS_PACKAGE,
    REVIEW_COPIES_PACKAGE,
    ...QUESTION_FAMILY,
    CONTENT_PACKAGE,
    MONEY_PACKAGE,
    ...ACQUISITION_FAMILY,
    ...CAPTURE_FAMILY,
    FILE_SAFETY_PACKAGE,
    ENTITIES_PACKAGE,
    TIES_PACKAGE,
    TIME_PACKAGE,
    BIAS_PACKAGE,
    ...NORMS_FAMILY,
    POLICIES_PACKAGE,
    OBLIGATIONS_PACKAGE,
    ...ANALYSIS_FAMILY,
    ORGANISATIONS_PACKAGE,
    ...PUBLISHED_FAMILY,
    ...SOURCES_FAMILY,
  ].map(({ name }) => name),
};

/** One that prepares cases in a project's scope, which shares its commits with a draft. */
export const PREPARING: PackageDeclaration<"project"> = {
  name: pkg("slice-preparing"),
  scope: "project",
  tables: [],
  idKinds: [],
  dependsOn: [CASE_DRAFTS_PACKAGE.name, REVIEW_COPIES_PACKAGE.name],
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Three projects. Ann owns each; bo and dee have joined the first, cy the second alone and is invited to the first; eve
 *  administers, sees every project and has joined none. The third is hidden, and joined by nobody but ann. */
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
export const MINE = id("PROJ-2026-cccccccccccccccc");
const PROJECTS = [TIPS, DUES, MINE];
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: PROJECTS, skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [DUES], administers: false },
  cy: { projects: [DUES], skeleton: [TIPS], administers: false },
  dee: { projects: [TIPS], skeleton: [], administers: false },
  eve: { projects: PROJECTS, skeleton: [], administers: true },
};
const POSITIONS: Readonly<Record<string, Readonly<Record<string, Position>>>> = {
  ann: { [TIPS]: "owner", [DUES]: "owner", [MINE]: "owner" },
  bo: { [TIPS]: "joined" },
  cy: { [DUES]: "joined", [TIPS]: "invited" },
  dee: { [TIPS]: "joined" },
  eve: { [TIPS]: "uninvited", [DUES]: "uninvited", [MINE]: "uninvited" },
};
const run = (named: string, context: CallerRun["context"]): ResolvedCaller => ({
  caller: actor("ai-1"),
  class: "assistant",
  actsFor: actor("ann"),
  session: null,
  run: { id: named as RunId, context },
});
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  dee: session("dee"),
  eve: session("eve"),
  /** Somebody with no account. */
  stranger: { caller: actor("stranger"), class: "stranger", actsFor: null, session: null },
  /** The assistant, in a run ann started in the first project; in her hidden one; and over the team's record. */
  run: run("RUN-1", { kind: "project", item: TIPS }),
  hidden: run("RUN-2", { kind: "project", item: MINE }),
  team: run("RUN-3", { kind: "record" }),
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName =
  "ann" | "bo" | "cy" | "dee" | "eve" | "stranger" | "run" | "hidden" | "team" | "away" | "scheduler";

const kind = (k: KindRegistration["kind"], over: Partial<KindRegistration> = {}): KindRegistration => ({
  kind: k,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
  ...over,
});

const LAW: LayerRegistration = {
  layer: pkg("substrate-law"),
  kinds: [kind("statute", { imposes: true }), kind("ordinance", { imposes: true }), kind("court")],
  roles: [],
  own: [],
  detail: {},
};
const JUDGMENTS: LayerRegistration = {
  layer: pkg("substrate-judgments"),
  kinds: [kind("agency")],
  roles: [],
  own: [],
  detail: {},
};

// ---- the world ----

export type World = Awaited<ReturnType<typeof world>>;

const viewOf = () => {
  const profile = get("test-port-ellery" as never);
  const made: Combination = combine(profile === null ? [] : [profile]);
  if (!made.ok) throw new Error("the test profile does not combine");
  return { view: made.view, conflicts: made.conflicts };
};

/** Whether a composer is registered. */
export type Options = { readonly composer?: boolean };

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(START);
  const jurisdictionNow = viewOf();
  const { view } = jurisdictionNow;
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const aboveStore = bound(ABOVE);
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  /** What is true now, which a case may change. */
  const here = {
    idle: new Set<string>(),
    left: new Set<string>(),
    hold: false as boolean | null,
    /** Whether one stands on something else in the team alone. */
    isElsewhere: false,
    /** What a litigation hold is told to be on: every project and case alike, but where a case sets it apart. */
    holdOn: (_project: string, _of: string | null): boolean | null => here.hold,
    /** The projects nobody but their creator ever joined. */
    ownMatters: new Set<string>([MINE]),
    /** The projects that are counsel matters. */
    counsel: new Set<string>(),
    /** Each member's position in each project. */
    positions: { ...POSITIONS } as Record<string, Readonly<Record<string, Position>>>,
    covers: { bo: "Heron" } as Record<string, string>,
  };
  value(registerHoldCheck(store, async (over) => (here.isElsewhere && over.form === "whole" ? true : here.hold)));
  const credentials = value(
    startCredentials(
      bound(CREDENTIALS_PACKAGE),
      // Over ops of its own: here a member is one by name, and what signs for one is the key a case made.
      value(bindOpsPackage(createOps<string, string>(clock), CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = typeof presented === "string" && Object.hasOwn(CALLERS, presented) ? CALLERS[presented] : undefined;
      return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
    }),
  );
  const key = await newKey();
  value(
    provideOp(
      holdOf(CREDENTIALS_PACKAGE),
      keyStanding,
      async (_ctx, asked) => {
        const mine = asked.member === actor("ann") && (asked.key as string) === (key.key as string);
        return { ok: true, value: { accepted: mine, why: mine ? null : "key_absent" } };
      },
      null,
      null,
    ),
  );
  value(
    registerSightProducer(
      ops,
      (caller): Outcome<Sight, string> => ({
        ok: true,
        value:
          caller.actsFor === null
            ? { projects: caller.class === "stranger" ? [] : "all", skeleton: [], administers: false }
            : caller.run?.context.kind === "project"
              ? { projects: [caller.run.context.item], skeleton: [], administers: false }
              : (SIGHTS[String(caller.actsFor)] ?? { projects: [], skeleton: [], administers: false }),
      }),
    ),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => TEAM));
  const owners = (project: Id<string>) => (PROJECTS.includes(project) ? { owners: [actor("ann")] } : null);
  value(registerProjectReader(record, owners));
  const corpus = (declaration: PackageDeclaration<"corpus">, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.corpus, declaration, types));
  const dimensions = createDimensions();
  const dimensionOf = (declaration: PackageDeclaration) => value(bindDimensionPackage(dimensions, declaration));
  const provenance = value(
    startProvenance(bound(PROVENANCE_PACKAGE), corpus(PROVENANCE_PACKAGE), holdOf(PROVENANCE_PACKAGE), clock),
  );
  const looks = value(
    startLooks({
      store: bound(LOOKS_PACKAGE),
      ops: holdOf(LOOKS_PACKAGE),
      record: corpus(LOOKS_PACKAGE),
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
      holdOf(SCHEDULER_PACKAGE),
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
      bound(SCHEDULER_PACKAGE),
      60 * 60_000,
    ),
  );
  const schedulerOf = (declaration: PackageDeclaration) => value(bindSchedulerPackage(scheduler, declaration));
  /** What each starter of a family binds for a package of it. */
  const holds = (of: PackageDeclaration) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) });
  const contribute = (ctx: CallContext) =>
    ctx.class === "interface" && ctx.session !== null && !here.idle.has(ctx.caller);
  const sight = (ctx: CallContext, project: Id<string>) =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project);
  const position = (ctx: CallContext, project: Id<string>) =>
    ctx.class === "assistant"
      ? ctx.run?.context.kind === "project" && ctx.run.context.item === project
        ? ("joined" as const)
        : null
      : (here.positions[ctx.caller]?.[project] ?? null);
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = value(bindRecordPackage(record, scopes.meaning, ABOVE, []));
  const jurisdiction = () => jurisdictionNow;
  const sees = (ctx: CallContext, document: string) => heldAndVisible(aboveRecord, ctx, document as Id<string>).ok;
  const entities = value(
    startEntities(
      bound(ENTITIES_PACKAGE),
      holdOf(ENTITIES_PACKAGE),
      dimensionOf(ENTITIES_PACKAGE),
      jurisdiction as never,
      sees,
      clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const read = await readPassage(aboveRecord, ctx, passage as never, null);
        return read.ok ? { ok: true, value: { bounds: read.value.bounds } } : (read as never);
      },
      (ctx, document) => {
        const held = heldAndVisible(aboveRecord, ctx, document);
        return held.ok && held.value.held === "bundle"
          ? { inUse: held.value.inUse, heldFor: held.value.heldFor }
          : { inUse: false, heldFor: null };
      },
    ),
  );
  const traverse = value(startTraverse(holdOf(TRAVERSE_PACKAGE), dimensionsReader(dimensions)));
  const work = createWork(randomness);
  // Every caller may see all that the assistant's runs had read.
  value(registerRunReads(work, { seen: () => () => true }));
  const requests: WorkRequest[] = [];
  value(
    registerRoute(work, {
      route: "member",
      registered: () => undefined,
      take: async (_ctx, request) => {
        requests.push(request);
        return { ok: true, value: true };
      },
    }),
  );
  const meaning = (declaration: PackageDeclaration<"meaning">, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.meaning, declaration, types));
  const workOf = (declaration: PackageDeclaration, kinds: readonly unknown[]) =>
    value(bindWorkPackage(work, declaration.name, kinds as never));
  const ties = value(
    startTies({
      store: bound(TIES_PACKAGE),
      ops: holdOf(TIES_PACKAGE),
      dimension: dimensionOf(TIES_PACKAGE),
      record: meaning(TIES_PACKAGE),
      scheduler: schedulerOf(TIES_PACKAGE),
      work: value(bindWorkPackage(work, TIES_PACKAGE.name, [THEME_PLACEMENT_WORK as never])),
      entities,
      traverse,
      jurisdiction: jurisdiction as never,
      origin: () => ({ origin: null }),
      clock,
    }),
  );
  const time = value(
    startTime({
      store: bound(TIME_PACKAGE),
      ops: holdOf(TIME_PACKAGE),
      dimension: dimensionOf(TIME_PACKAGE),
      record: meaning(TIME_PACKAGE),
      scheduler: schedulerOf(TIME_PACKAGE),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: jurisdiction as never,
      clock,
    }),
  );
  const calendar = value(
    startCalendar({
      store: bound(CALENDAR_PACKAGE),
      ops: holdOf(CALENDAR_PACKAGE),
      dimension: dimensionOf(CALENDAR_PACKAGE),
      record: meaning(CALENDAR_PACKAGE),
      scheduler: schedulerOf(CALENDAR_PACKAGE),
      entities,
      time,
      traverse,
      jurisdiction: jurisdiction as never,
      clock,
    }),
  );

  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  /** What each address answers now, as the team's browser is given it. */
  const pages = new Map<string, { readonly type: string; readonly body: Uint8Array }>();
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      const page = pages.get(address);
      if (page === undefined) return { ok: false, code: "unreachable" };
      const headers = [{ name: "content-type", value: page.type }];
      return { ok: true, status: 200, headers, body: new Response(page.body).body, at: at(clock.now()) };
    },
  };
  const ownBrowser = new Proxy(browser, { get: (target, name) => Reflect.get(target, name) ?? unreachable }) as never;
  const fetching = value(
    startFetch({
      store: bound(FETCH_PACKAGE),
      ops: holdOf(FETCH_PACKAGE),
      contribute,
      activeMember,
      memberContributes: () => true,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: ownBrowser,
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  value(registerUnattendedGate(fetching, () => true));
  const signIns = value(
    startMemberSignIns({
      store: bound(MEMBER_SIGN_INS_PACKAGE),
      ops: holdOf(MEMBER_SIGN_INS_PACKAGE),
      scheduler: schedulerOf(MEMBER_SIGN_INS_PACKAGE),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser: ownBrowser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      store: bound(ATTESTATIONS_PACKAGE),
      ops: holdOf(ATTESTATIONS_PACKAGE),
      scheduler: schedulerOf(ATTESTATIONS_PACKAGE),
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
  const bucket = timeless(env.FILES);
  const filesOf = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const { keeping, capturing, gathering, reviewing, withholding, rawFiles, waitingFiles } = startCaptureFamily({
    holds,
    recordOf: corpus,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(bucket, filesOf, "derived", of.name)),
    captured: value(openFiles(bucket, filesOf, "captured")),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: linksTo(ties),
    contribute,
    activeMember,
    joined: (project, member) =>
      (SIGHTS[member]?.projects as readonly string[] | undefined)?.includes(project) ?? false,
    owners,
    everyProject: () => PROJECTS as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, ...ACQUISITION_FAMILY_FORGETTERS, CONTENT_PACKAGE.name],
    resting: [...QUESTION_FAMILY_RESTING, CASE_DRAFTS_PACKAGE.name, REVIEW_COPIES_PACKAGE.name],
    clock,
    randomness,
  });
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));

  /** What the scanner says of each file by its digest; of every other that it is clean. */
  const verdicts = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(({ digest }): Verdict => {
        const findings = verdicts.get(digest);
        return {
          ...(findings === undefined ? { result: "clean" } : { result: "found", findings }),
          digest,
          tool: "clamav",
          engine: "clamav",
          engineFamily: ["clamav"],
          engineVersion: "1.0",
          signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
          definitionsAt: null,
          scannedAt: at(clock.now()),
          latencyMs: 5,
          reference: null,
        } as Verdict;
      }),
    }),
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const safety = value(
    startFileSafety({
      store: bound(FILE_SAFETY_PACKAGE),
      capturing,
      withholding,
      keeping,
      raw: rawFiles,
      derived: value(openFiles(bucket, filesOf, "derived", FILE_SAFETY_PACKAGE.name)),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(filesOf, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(filesOf, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as unknown as FileScanner,
      ops: holdOf(FILE_SAFETY_PACKAGE),
      record: corpus(FILE_SAFETY_PACKAGE),
      scheduler: schedulerOf(FILE_SAFETY_PACKAGE),
      secrets: value(bindSecretsPackage(credentials.sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: value(bindItemPackage(catalog, FILE_SAFETY_PACKAGE.name, [...FILE_SAFETY_ITEMS])),
      provenance,
      contribute,
      activeMember,
      figures: null,
      clock,
      randomness,
    }),
  );
  value(registerUseReader(record, useReader(safety)));

  const { text, interpreting, acquiring } = startAcquisitionFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, reviewing, withholding },
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    view: () => view,
    contribute,
    position,
    clock,
    randomness,
  });
  value(registerTextReader(ties, textReader(text)));
  // `slice/find`'s index stands in here as one that keeps nothing, since nothing is read without one.
  const nothing = (): void => undefined;
  value(registerTextIndex(text, { take: nothing, drop: nothing, current: nothing }));

  const active = (project: Id<string>) =>
    PROJECTS.includes(project) ? { owners: [actor("ann")], active: [actor("ann")] } : null;
  const contents = value(
    startContent({
      store: bound(CONTENT_PACKAGE),
      reviewing,
      withholding,
      safety,
      text,
      acquiring,
      provenance,
      ops: holdOf(CONTENT_PACKAGE),
      work: workOf(CONTENT_PACKAGE, []),
      record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
      contribute,
      position,
      activeMember,
      owners: active,
      ties,
      jurisdiction,
      demandKnown: (kind) => kind === "retention",
      clock,
      randomness,
    }),
  );
  value(registerPassageReader(record, passageReader(contents)));
  const { inbox, sources } = startSourcesFamily({
    holds,
    recordOf: corpus,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, gathering, withholding, waitingFiles },
    forgetWaiting: () => undefined,
    provenance,
    secretKey: "a key for knockers' secrets, of these cases alone",
    contribute,
    activeMember,
    owners: active,
    demandKnown: () => true,
    clock,
    randomness,
  });
  const never = () => false;
  value(registerTimeHypothesisTest(time, never));
  const money = value(
    startMoney({
      store: bound(MONEY_PACKAGE),
      ops: holdOf(MONEY_PACKAGE),
      dimension: dimensionOf(MONEY_PACKAGE),
      record: meaning(MONEY_PACKAGE),
      work: workOf(MONEY_PACKAGE, MONEY_WORK_KINDS),
      entities,
      time,
      traverse,
      jurisdiction,
      fiscalYear: () => null,
      position,
      fence: (ctx, project) => fence(ctx, project),
      clock,
    }),
  );
  value(registerMoneyHypothesisTest(money, never));
  const contracts = value(
    startContracts(
      bound(CONTRACTS_PACKAGE),
      holdOf(CONTRACTS_PACKAGE),
      meaning(CONTRACTS_PACKAGE, [CONTRACT_BUNDLE]),
      dimensionOf(CONTRACTS_PACKAGE),
      entities,
      jurisdiction,
      clock,
    ),
  );
  const organisations = value(
    startOrganisations({
      store: bound(ORGANISATIONS_PACKAGE),
      ops: holdOf(ORGANISATIONS_PACKAGE),
      dimension: dimensionOf(ORGANISATIONS_PACKAGE),
      record: meaning(ORGANISATIONS_PACKAGE),
      scheduler: schedulerOf(ORGANISATIONS_PACKAGE),
      work: workOf(ORGANISATIONS_PACKAGE, ORGANISATIONS_WORK_KINDS),
      entities,
      time,
      money,
      jurisdiction,
      cover: () => null,
      randomness,
      clock,
    }),
  );
  value(registerLineReader(money, lineReader(organisations)));
  value(registerOrganisationsHypothesisTest(organisations, never));
  const { norms, bindings } = startNormsFamily({
    storeOf: bound,
    opsOf: holdOf,
    recordOf: meaning,
    dimensionOf,
    workOf,
    provenance,
    entities,
    time,
    jurisdiction,
    clock,
  });
  const laws = value(registerLayer(norms, LAW));
  value(registerLayer(norms, JUDGMENTS));
  const policies = value(startPolicies(holdOf(POLICIES_PACKAGE), norms, jurisdiction, entities, sight));
  value(openNorms(norms));
  const obligations = value(
    startObligations({
      store: bound(OBLIGATIONS_PACKAGE),
      ops: holdOf(OBLIGATIONS_PACKAGE),
      dimension: dimensionOf(OBLIGATIONS_PACKAGE),
      record: meaning(OBLIGATIONS_PACKAGE),
      scheduler: schedulerOf(OBLIGATIONS_PACKAGE),
      work: workOf(OBLIGATIONS_PACKAGE, OBLIGATIONS_WORK_KINDS),
      entities,
      time,
      calendar,
      money,
      organisations,
      norms,
      bindings,
      contracts,
      jurisdiction,
      position,
      clock,
    }),
  );
  value(registerObligationsHypothesisTest(obligations, never));
  const fence = (ctx: CallContext, project: Id<string>) =>
    sight(ctx, project) ? ("open" as const) : ("fenced" as const);
  const { analysis } = startAnalysisFamily({
    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
    entities,
    time,
    money,
    organisations,
    obligations,
    norms,
    bindings,
    policies,
    jurisdiction,
    contribute,
    position,
    fence,
    captures: async () => ({ ok: false, code: "capture_unknown" }),
    sheets: null,
    clock,
  });
  const biasStore = bound(BIAS_PACKAGE);
  const bias = value(
    startBias({
      store: biasStore,
      ops: holdOf(BIAS_PACKAGE),
      record: meaning(BIAS_PACKAGE, [BIAS_BUNDLE]),
      scheduler: schedulerOf(BIAS_PACKAGE),
      work: workOf(BIAS_PACKAGE, [POLICY_STATEMENTS_WORK]),
      entities,
      projects: active,
      position: (ctx, project) => (sight(ctx, project) ? "owner" : null),
      active: activeMember,
      contribute,
      jurisdiction,
      clock,
      randomness,
    }),
  );
  const publishedFiles = value(openFiles(bucket, filesOf, "published"));
  const { docket: publicDocket, publication } = startPublishedFamily({
    holds,
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
    files: publishedFiles,
    clock,
    team: () => TEAM,
    displayName: () => "Oakland Team",
    projects: active,
  });
  const whole: { ctx: CallContext | null } = { ctx: null };
  const { inquiries, ...family } = startQuestionFamily({
    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    dimensions: dimensionsReader(dimensions),
    contents,
    capturing,
    reviewing,
    provenance,
    text,
    interpreting,
    sources,
    bias,
    publication,
    entities,
    organisations,
    norms,
    obligations,
    money,
    time,
    analysis,
    contribute,
    position,
    fence: (ctx, project) =>
      sight(ctx, project) || (ctx.sight.skeleton as readonly string[]).includes(project) ? "open" : "fenced",
    hidden: (project) => (PROJECTS.includes(project) ? ({ hidden: project === MINE, since: null } as never) : null),
    owners: active,
    activeMember,
    everyProject: () => PROJECTS as unknown as readonly never[],
    ownMatter: (project) => here.ownMatters.has(project),
    demandKinds: () => ["records_act_order"],
    jurisdiction,
    clock,
    randomness,
    whole: () => {
      if (whole.ctx === null) throw new Error("the whole object is not started yet");
      return whole.ctx;
    },
  });
  for (const name of QUESTION_FAMILY_RESTING) value(registerRestingReader(withholding, name, family.resting));
  value(registerQuestionCheck(credentials.root, family.questionCheck));
  value(registerPurposeWords(interpreting, family.purposeWords));
  value(registerCited(contents, family.cited));
  const network = value(
    startNetwork({
      store: bound(NETWORK_PACKAGE),
      ops: holdOf(NETWORK_PACKAGE),
      record: value(bindRecordPackage(record, scopes.head, NETWORK_PACKAGE, [])),
      projector: value(openProjector(record, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
      scheduler: schedulerOf(NETWORK_PACKAGE),
      publication,
      worked: {
        steps: () => [],
        drafts: () => () => [],
        preparations: () => ({ evidence: () => [], checks: () => [], prepared: () => [] }),
        understanding: () => [],
        aspirations: () => [],
        cures: () => [],
        actions: () => [],
        dates: () => [],
      },
      // No week is sealed here: which projects there are can't be told it.
      projects: () => null,
      team: () => TEAM,
      attesting,
      clock,
      randomness,
    }),
  );
  const publicRead = value(
    startPublicRead({
      store: bound(PUBLIC_READ_PACKAGE),
      ops: holdOf(PUBLIC_READ_PACKAGE),
      scheduler: schedulerOf(PUBLIC_READ_PACKAGE),
      clock,
      items: value(bindItemPackage(catalog, PUBLIC_READ_PACKAGE.name, [...PUBLIC_READ_ITEMS])),
      publication,
      docket: publicDocket,
      network,
      team: () => TEAM,
      keys: { owners: () => [], revoked: () => false },
      fetching,
      origin: () => null,
      checker: {} as never,
    }),
  );
  const caseDrafts = value(
    startCaseDrafts({
      store: value(bindPackage(store, CASE_DRAFTS_PACKAGE)),
      ops: holdOf(CASE_DRAFTS_PACKAGE),
      scheduler: schedulerOf(CASE_DRAFTS_PACKAGE),
      work: workOf(CASE_DRAFTS_PACKAGE, [DRAFTING_WORK]),
      inquiries,
      bias,
      publication,
      contribute,
      position,
      projects: () => PROJECTS as never,
      jurisdiction,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(withholding, CASE_DRAFTS_PACKAGE.name, draftsResting(caseDrafts)));
  value(registerDraftHolds(caseDrafts, (project, of) => here.holdOn(project, of)));
  const copiesStart: ReviewCopiesStart = {
    drafts: caseDrafts,
    store: value(bindPackage(store, REVIEW_COPIES_PACKAGE)),
    ops: holdOf(REVIEW_COPIES_PACKAGE),
    scheduler: schedulerOf(REVIEW_COPIES_PACKAGE),
    items: value(bindItemPackage(catalog, REVIEW_COPIES_PACKAGE.name, [...CASE_DRAFTS_ITEMS])),
    withholding,
    inbox,
    sources,
    inquiries,
    publication,
    publicRead,
    contribute,
    position,
    counselMatter: (project) => !PROJECTS.includes(project) || here.counsel.has(project),
    projects: () => PROJECTS as never,
    cover: (member) => here.covers[member] ?? null,
    jurisdiction,
    demandKinds: () => ["records_act_order"],
    clock,
    randomness,
  };
  const reviewCopies = value(startReviewCopies(copiesStart));
  value(registerRestingReader(withholding, REVIEW_COPIES_PACKAGE.name, copiesResting(reviewCopies)));
  /** What the composer answers, which a case sets. */
  const composing: Composing = {
    hidden: new Set(),
    barred: new Set(),
    went: null,
    stands: true,
    evidence: {},
    wait: null,
    untold: new Set(),
    asked: [],
  };
  if (options.composer !== false) value(registerDraftComposer(reviewCopies, composerOf(composing)));
  whole.ctx = value(await admitCaller(ops, "scheduler"));
  await startScheduler(scheduler);

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));

  return {
    state,
    store,
    ops,
    above,
    clock,
    here,
    copiesStart,
    caseDrafts,
    reviewCopies,
    composing,
    inbox,
    /** A package above in a project's scope, as the one that prepares cases is. */
    preparing: value(bindPackage(store, PREPARING)),
    inquiries,
    bias,
    sources,
    publicDocket,
    publication,
    catalog,
    requests,
    scheduler,
    as,
    alarm: () => alarm,
    /** What ann signs with. */
    key,
  };
}
