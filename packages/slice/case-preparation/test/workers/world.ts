// The world the cases run in: every package case-preparation depends on, bound over the case's own object and started as the
// composition root starts them; callers known by name; authority as the cases set it; what stands in for the packages
// that rest on this one; and case-preparation started over them all, last.
import assert from "node:assert/strict";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get } from "@civicsmith/found-jurisdictions";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  READING_WORK,
  registerPurposeWords,
  startAcquisition,
  textReader,
} from "@civicsmith/intake-acquisition";
import {
  CAPTURE_ITEMS,
  CAPTURE_PACKAGE,
  INFORMATION,
  newerDocuments,
  rawFiles,
  registerRestingReader,
  startCapture,
  waitingFiles,
} from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { SOURCES_ITEMS, SOURCES_PACKAGE, startSources } from "@civicsmith/intake-sources";
import {
  AUTHORITY_PACKAGE,
  deactivateProject,
  type Position,
  participants,
  projectHistory,
  reactivateProject,
} from "@civicsmith/kernel-authority";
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
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  heldAndVisible,
  openProjector,
  RECORD_PACKAGE,
  readPassage,
  registerNewerDocumentsReader,
  registerPassageReader,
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
import { bindWorkPackage, createWork, registerRoute, type WorkRequest } from "@civicsmith/kernel-work";
import { BIAS_BUNDLE, BIAS_PACKAGE, POLICY_STATEMENTS_WORK, startBias } from "@civicsmith/slice-bias";
import {
  CASE_DRAFTS_ITEMS,
  CASE_DRAFTS_PACKAGE,
  DRAFTING_WORK,
  draftsResting,
  startCaseDrafts,
} from "@civicsmith/slice-case-drafts";
import { CONTENT_PACKAGE, OBSERVATION, passageReader, registerCited, startContent } from "@civicsmith/slice-content";
import {
  CONTRADICTION_ITEMS,
  CONTRADICTION_PACKAGE,
  CONTRADICTION_WORK,
  restingReader as contradictionsResting,
  startContradiction,
} from "@civicsmith/slice-contradiction";
import {
  DOCKET_ITEMS,
  DOCKET_PACKAGE,
  restingReader as docketResting,
  RESPONSE_WORK,
  startDocket,
} from "@civicsmith/slice-docket";
import { FIND_PACKAGE, registerFocus, registerTeamText, startFind } from "@civicsmith/slice-find";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  followsResting,
  startFollowing,
} from "@civicsmith/slice-following";
import { IMPORT_ITEMS, IMPORT_PACKAGE, importsResting, startImport } from "@civicsmith/slice-import";
import {
  bindQuestionOpener,
  citedReader,
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_TYPES,
  type InquiryStart,
  purposeWordsReader,
  questionCheck,
  restingReader,
  startInquiry,
  VERSION_WORK,
} from "@civicsmith/slice-inquiry";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import { NETWORK_PACKAGE, startNetwork } from "@civicsmith/slice-network";
import {
  OPERATIONS_BUNDLES,
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  registerProjectStanding,
  STANDING_WORK,
  startOperations,
} from "@civicsmith/slice-operations";
import {
  focusReader,
  PROJECTS_ITEMS,
  PROJECTS_PACKAGE,
  PROJECTS_TYPES,
  projectsTeamTexts,
  standingReader,
  startProjects,
} from "@civicsmith/slice-projects";
import { PUBLIC_READ_ITEMS, PUBLIC_READ_PACKAGE, startPublicRead } from "@civicsmith/slice-public-read";
import { PUBLICATION_PACKAGE, startPublication } from "@civicsmith/slice-publication";
import {
  ALERT_KEY,
  REGISTER_WORK,
  REGISTERS_BUNDLES,
  REGISTERS_ITEMS,
  REGISTERS_PACKAGE,
  registersResting,
  startRegisters,
} from "@civicsmith/slice-registers";
import { STEP_WORK, STEPS_ITEMS, STEPS_PACKAGE, startSteps } from "@civicsmith/slice-steps";
import {
  HYPOTHESIS_WORK,
  startUnderstanding,
  UNDERSTANDING_ITEMS,
  UNDERSTANDING_PACKAGE,
  restingReader as understandingResting,
} from "@civicsmith/slice-understanding";
import {
  ANALYSIS_PACKAGE,
  ANALYSIS_WORK_KINDS,
  registerHypothesisTest as registerAnalysisHypothesisTest,
  startAnalysis,
} from "@civicsmith/substrate-analysis";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import {
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import {
  type KindRegistration,
  type LayerRegistration,
  NORM_BUNDLE,
  NORMS_PACKAGE,
  NORMS_WORK_KIND,
  openNorms,
  registerLayer,
  startNorms,
} from "@civicsmith/substrate-norms";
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
import { STANDARDS_PACKAGE, startStandards } from "@civicsmith/substrate-standards";
import { linksTo, registerTextReader, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import {
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { newKey } from "./editions.ts";
import { keepTime, START, timeless } from "./time.ts";

export * from "./time.ts";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}

export const actor = (name: string) => value(parseActor(name));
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
    AUTHORITY_PACKAGE,
    C.CASE_PREPARATION_PACKAGE,
    PROJECTS_PACKAGE,
    CONTRADICTION_PACKAGE,
    DOCKET_PACKAGE,
    IMPORT_PACKAGE,
    REGISTERS_PACKAGE,
    UNDERSTANDING_PACKAGE,
    LOOKS_PACKAGE,
    CASE_DRAFTS_PACKAGE,
    FIND_PACKAGE,
    OPERATIONS_PACKAGE,
    STEPS_PACKAGE,
    INQUIRY_PACKAGE,
    CONTENT_PACKAGE,
    MONEY_PACKAGE,
    ACQUISITION_PACKAGE,
    CAPTURE_PACKAGE,
    FILE_SAFETY_PACKAGE,
    ENTITIES_PACKAGE,
    TIES_PACKAGE,
    TIME_PACKAGE,
    BIAS_PACKAGE,
    NORMS_PACKAGE,
    POLICIES_PACKAGE,
    OBLIGATIONS_PACKAGE,
    ANALYSIS_PACKAGE,
    ORGANISATIONS_PACKAGE,
    PUBLICATION_PACKAGE,
    SOURCES_PACKAGE,
  ].map(({ name }) => name),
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
  unbound: "undetermined",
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

/** What a case may change of what this package is given. */
export type Options = { readonly start?: Partial<C.CasePreparationStart> };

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
    /** The projects nobody but their creator ever joined. */
    ownMatters: new Set<string>([MINE]),
    /** The projects that are counsel matters. */
    counsel: new Set<string>(),
    /** Each member's position in each project. */
    positions: { ...POSITIONS } as Record<string, Readonly<Record<string, Position>>>,
    /** The projects that are hidden. */
    hidden: new Set<string>([MINE]),
    /** Each project's lifecycle in authority's own history, oldest first. */
    turns: {} as Record<
      string,
      { kind: "abandoned" | "reopened"; by: ReturnType<typeof actor>; at: Instant; reason: null }[]
    >,
    /** The stake each project declares. */
    stakes: {} as Record<string, { stake: string | null; since: Instant | null }>,
    /** Each member's cover, as the roster has it. */
    covers: { cy: "Heron" } as Record<string, string>,
    /** The team's outward acts and the risk class a member stated, `null` while they can't be read. */
    acts: { acts: [], risk: "undetermined" } as ReturnType<C.OutwardActsReader>,
    /** What the team determined, and how often that changed. */
    determined: {} as Partial<NonNullable<ReturnType<C.DeterminationsForCases["read"]>>>,
    determinedMoves: 0,
    /** Whether something a case is judged by can't be read now. */
    unread: false,
  };
  value(registerHoldCheck(store, async () => here.hold));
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
  // Authority's own acts on a project, as this package calls them, over what the case holds to be so.
  const authority = holdOf(AUTHORITY_PACKAGE);
  const turn = (project: string, kind: "abandoned" | "reopened", by: ReturnType<typeof actor>) => {
    const isOff = here.turns[project]?.at(-1)?.kind === "abandoned";
    if (isOff === (kind === "abandoned")) return { ok: false, code: "lifecycle_unchanged" } as const;
    here.turns[project] = [...(here.turns[project] ?? []), { kind, by, at: at(clock.now()), reason: null }];
    return { ok: true, value: { project: project as never } } as const;
  };
  value(
    provideOp(
      authority,
      deactivateProject,
      async (ctx, { project }) => turn(project, "abandoned", ctx.caller),
      null,
      async () => [],
    ),
  );
  value(
    provideOp(
      authority,
      reactivateProject,
      async (ctx, { project }) => turn(project, "reopened", ctx.caller),
      null,
      async () => [],
    ),
  );
  value(
    provideOp(
      authority,
      projectHistory,
      async (ctx, { project }) => {
        const standing = here.positions[ctx.caller]?.[project];
        if (ctx.class !== "interface" || standing === undefined) return { ok: false, code: "project_absent" };
        return { ok: true, value: standing === "uninvited" ? [] : (here.turns[project] ?? []) };
      },
      null,
      null,
    ),
  );
  value(
    provideOp(
      authority,
      participants,
      async (_ctx, { project }) => ({
        ok: true,
        value: Object.entries(here.positions).flatMap(([member, held]) => {
          const standing = held[project];
          return standing === undefined || standing === "uninvited"
            ? []
            : [{ member: actor(member), owner: standing === "owner", joined: standing !== "invited", leaving: null }];
        }),
      }),
      null,
      null,
    ),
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
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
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
  const joined = (project: string, member: string) =>
    !here.left.has(member) && ["joined", "owner"].includes(here.positions[member]?.[project] ?? "");
  const hidden = (project: string) =>
    PROJECTS.includes(id(project)) ? { hidden: here.hidden.has(project), lastHidden: null } : null;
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
  const fetching = value(
    startFetch({
      store: bound(FETCH_PACKAGE),
      ops: holdOf(FETCH_PACKAGE),
      scheduler: schedulerOf(FETCH_PACKAGE),
      provenance,
      contribute,
      activeMember,
      memberContributes: () => true,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: new Proxy(browser, { get: (target, name) => Reflect.get(target, name) ?? unreachable }) as never,
      signingKey: undefined,
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  for (const kind of ["follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  const catalog = createItemCatalog();
  const bucket = timeless(env.FILES);
  const filesOf = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const capturing = value(
    startCapture({
      store: captureStore,
      files: value(openFiles(bucket, filesOf, "captured")),
      derived: value(openFiles(bucket, filesOf, "derived", CAPTURE_PACKAGE.name)),
      ops: holdOf(CAPTURE_PACKAGE),
      record: captureRecord,
      scheduler: schedulerOf(CAPTURE_PACKAGE),
      items: value(bindItemPackage(catalog, CAPTURE_PACKAGE.name, [...CAPTURE_ITEMS])),
      provenance,
      fetching,
      looks,
      linksTo: linksTo(ties),
      contribute,
      activeMember,
      joined,
      owners,
      everyProject: () => PROJECTS as unknown as readonly never[],
      systemOf: () => null,
      systemKnown: () => true,
      demandKnown: () => true,
      redactor: null,
      forgetters: [
        FILE_SAFETY_PACKAGE.name,
        ACQUISITION_PACKAGE.name,
        CONTENT_PACKAGE.name,
        FIND_PACKAGE.name,
        OPERATIONS_PACKAGE.name,
        FOLLOWING_PACKAGE.name,
        REGISTERS_PACKAGE.name,
      ],
      resting: [
        INQUIRY_PACKAGE.name,
        CONTRADICTION_PACKAGE.name,
        DOCKET_PACKAGE.name,
        FOLLOWING_PACKAGE.name,
        IMPORT_PACKAGE.name,
        REGISTERS_PACKAGE.name,
        UNDERSTANDING_PACKAGE.name,
        CASE_DRAFTS_PACKAGE.name,
        C.CASE_PREPARATION_PACKAGE.name,
      ],
      clock,
      randomness,
    }),
  );
  value(registerNewerDocumentsReader(record, newerDocuments(capturing)));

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
      raw: rawFiles(capturing),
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

  const acquisition: AcquisitionStart = {
    store: bound(ACQUISITION_PACKAGE),
    capturing,
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    ops: holdOf(ACQUISITION_PACKAGE),
    record: corpus(ACQUISITION_PACKAGE),
    scheduler: schedulerOf(ACQUISITION_PACKAGE),
    work: value(bindWorkPackage(work, ACQUISITION_PACKAGE.name, [READING_WORK as never])),
    items: value(bindItemPackage(catalog, ACQUISITION_PACKAGE.name, [...ACQUISITION_ITEMS])),
    view: () => view,
    contribute,
    position,
    clock,
    randomness,
  };
  const acquiring = value(startAcquisition(acquisition));
  value(registerTextReader(ties, textReader(acquiring)));
  const active = (project: Id<string>) =>
    PROJECTS.includes(project) ? { owners: [actor("ann")], active: [actor("ann")] } : null;
  const contents = value(
    startContent({
      store: bound(CONTENT_PACKAGE),
      derived: value(openFiles(bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
      capturing,
      safety,
      acquiring,
      provenance,
      ops: holdOf(CONTENT_PACKAGE),
      record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
      scheduler: schedulerOf(CONTENT_PACKAGE),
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
  const sources = value(
    startSources({
      store: bound(SOURCES_PACKAGE),
      waiting: waitingFiles(capturing),
      forgetWaiting: () => undefined,
      ops: holdOf(SOURCES_PACKAGE),
      record: corpus(SOURCES_PACKAGE),
      scheduler: schedulerOf(SOURCES_PACKAGE),
      items: value(bindItemPackage(catalog, SOURCES_PACKAGE.name, [...SOURCES_ITEMS])),
      provenance,
      capturing,
      secretKey: "a key for knockers' secrets, of these cases alone",
      contribute,
      activeMember,
      owners: active,
      demandKnown: () => true,
      clock,
      randomness,
    }),
  );
  const never = () => false;
  value(registerTimeHypothesisTest(time, never));
  const money = value(
    startMoney({
      store: bound(MONEY_PACKAGE),
      ops: holdOf(MONEY_PACKAGE),
      dimension: dimensionOf(MONEY_PACKAGE),
      record: meaning(MONEY_PACKAGE),
      scheduler: schedulerOf(MONEY_PACKAGE),
      work: workOf(MONEY_PACKAGE, MONEY_WORK_KINDS),
      entities,
      time,
      traverse,
      jurisdiction,
      fiscalYear: () => null,
      contribute,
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
      contribute,
      cover: (member) => (here.covers[member] ?? null) as never,
      clock,
    }),
  );
  value(registerLineReader(money, lineReader(organisations)));
  value(registerOrganisationsHypothesisTest(organisations, never));
  const norms = value(
    startNorms({
      store: bound(NORMS_PACKAGE),
      ops: holdOf(NORMS_PACKAGE),
      record: meaning(NORMS_PACKAGE, [NORM_BUNDLE]),
      dimension: dimensionOf(NORMS_PACKAGE),
      work: workOf(NORMS_PACKAGE, [NORMS_WORK_KIND]),
      provenance,
      entities,
      time,
      jurisdiction,
      clock,
    }),
  );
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
      money,
      organisations,
      norms,
      contracts,
      jurisdiction,
      position,
      clock,
    }),
  );
  value(registerObligationsHypothesisTest(obligations, never));
  const fence = (ctx: CallContext, project: Id<string>) =>
    sight(ctx, project) ? ("open" as const) : ("fenced" as const);
  const analysis = value(
    startAnalysis({
      store: bound(ANALYSIS_PACKAGE),
      ops: holdOf(ANALYSIS_PACKAGE),
      dimension: dimensionOf(ANALYSIS_PACKAGE),
      record: meaning(ANALYSIS_PACKAGE),
      scheduler: schedulerOf(ANALYSIS_PACKAGE),
      work: workOf(ANALYSIS_PACKAGE, ANALYSIS_WORK_KINDS),
      entities,
      time,
      money,
      organisations,
      obligations,
      norms,
      policies,
      jurisdiction,
      contribute,
      position,
      fence,
      captures: async () => ({ ok: false, code: "capture_unknown" }),
      sheets: null,
      clock,
    }),
  );
  value(registerAnalysisHypothesisTest(analysis, never));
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
  const publication = value(
    startPublication({
      store: bound(PUBLICATION_PACKAGE),
      record: value(bindRecordPackage(record, scopes.published, PUBLICATION_PACKAGE, [])),
      ops: holdOf(PUBLICATION_PACKAGE),
      scheduler: schedulerOf(PUBLICATION_PACKAGE),
      files: publishedFiles,
      clock,
      team: () => "oakland-team" as TeamSlug,
      displayName: () => "Oakland Team",
      projects: active,
    }),
  );
  const whole: { ctx: CallContext | null } = { ctx: null };
  const inquiry: InquiryStart = {
    store: bound(INQUIRY_PACKAGE),
    ops: holdOf(INQUIRY_PACKAGE),
    record: meaning(INQUIRY_PACKAGE, INQUIRY_TYPES),
    scheduler: schedulerOf(INQUIRY_PACKAGE),
    work: workOf(INQUIRY_PACKAGE, [VERSION_WORK]),
    items: value(bindItemPackage(catalog, INQUIRY_PACKAGE.name, [...INQUIRY_ITEMS])),
    dimension: dimensionOf(INQUIRY_PACKAGE),
    dimensions: dimensionsReader(dimensions),
    contents,
    capturing,
    acquiring,
    sources,
    bias,
    publication,
    entities,
    norms,
    obligations,
    analysis,
    contribute,
    position,
    fence: (ctx, project) =>
      sight(ctx, project) || (ctx.sight.skeleton as readonly string[]).includes(project) ? "open" : "fenced",
    hidden,
    owners: active,
    activeMember,
    ownMatter: (project) => here.ownMatters.has(project),
    demandKinds: () => ["records_act_order"],
    jurisdiction,
    clock,
    randomness,
    whole: () => {
      if (whole.ctx === null) throw new Error("the whole object is not started yet");
      return whole.ctx;
    },
  };
  const held = value(startInquiry(inquiry));
  value(registerRestingReader(capturing, INQUIRY_PACKAGE.name, restingReader(held)));
  value(registerQuestionCheck(credentials.root, questionCheck(held)));
  value(registerPurposeWords(acquiring, purposeWordsReader(held)));
  value(registerCited(contents, citedReader(held)));
  const network = value(
    startNetwork({
      store: bound(NETWORK_PACKAGE),
      ops: holdOf(NETWORK_PACKAGE),
      record: value(bindRecordPackage(record, scopes.head, NETWORK_PACKAGE, [])),
      projector: value(openProjector(record, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
      scheduler: schedulerOf(NETWORK_PACKAGE),
      publication,
      // No week is sealed here: which projects there are can't be told it.
      projects: () => null,
      team: () => "oakland-team" as TeamSlug,
      fetching,
      clock,
      randomness,
    }),
  );
  const operating = value(
    startOperations({
      store: bound(OPERATIONS_PACKAGE),
      ops: holdOf(OPERATIONS_PACKAGE),
      record: corpus(OPERATIONS_PACKAGE, OPERATIONS_BUNDLES),
      scheduler: schedulerOf(OPERATIONS_PACKAGE),
      work: workOf(OPERATIONS_PACKAGE, [STANDING_WORK]),
      items: value(bindItemPackage(catalog, OPERATIONS_PACKAGE.name, [...OPERATIONS_ITEMS] as never)),
      fetching,
      capturing,
      safety,
      acquiring,
      provenance,
      looks,
      contribute,
      position,
      owners: active as never,
      custody: () => ({ administrators: [actor("ann")], founder: null }),
      activeMember,
      demandKnown: () => true,
      zone: () => "America/Los_Angeles",
      clock,
    }),
  );
  const steps = value(
    startSteps({
      store: bound(STEPS_PACKAGE),
      ops: holdOf(STEPS_PACKAGE),
      record: meaning(STEPS_PACKAGE),
      scheduler: schedulerOf(STEPS_PACKAGE),
      work: workOf(STEPS_PACKAGE, [STEP_WORK]),
      items: value(bindItemPackage(catalog, STEPS_PACKAGE.name, [...STEPS_ITEMS])),
      inquiries: held,
      capturing,
      looks,
      contribute,
      position,
      hidden,
      owners: active,
      activeMember,
      joined,
      fence,
      demandKinds: () => ["records_act_order"],
      jurisdiction,
      clock,
      randomness,
    }),
  );
  const finding = value(
    startFind({
      store: bound(FIND_PACKAGE),
      record: corpus(FIND_PACKAGE),
      projector: value(openProjector(record, FIND_PACKAGE.name, ["corpus", "meaning", "project"])),
      scopes: ["corpus", "meaning", "project"],
      everyProject: () => PROJECTS as never,
      dimensions: dimensionsReader(dimensions),
      capturing,
      provenance,
      acquiring,
      contents,
      entities,
      ops: holdOf(FIND_PACKAGE),
      scheduler: schedulerOf(FIND_PACKAGE),
      jurisdiction,
      view: () => view,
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
      network,
      team: () => "oakland-team" as TeamSlug,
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
      items: value(bindItemPackage(catalog, CASE_DRAFTS_PACKAGE.name, [...CASE_DRAFTS_ITEMS])),
      capturing,
      sources,
      inquiries: held,
      bias,
      publication,
      publicRead,
      contribute,
      position,
      counselMatter: (project) => !PROJECTS.includes(project) || here.counsel.has(project),
      projects: () => PROJECTS as never,
      cover: (member) => (here.covers[member] ?? null) as never,
      jurisdiction,
      demandKinds: () => ["records_act_order"],
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, CASE_DRAFTS_PACKAGE.name, draftsResting(caseDrafts)));

  const wholeNow = () => {
    if (whole.ctx === null) throw new Error("the whole object is not started yet");
    return whole.ctx;
  };
  const demandKinds = () => ["records_act_order"];
  const contradictions = value(
    startContradiction({
      store: bound(CONTRADICTION_PACKAGE),
      ops: holdOf(CONTRADICTION_PACKAGE),
      record: meaning(CONTRADICTION_PACKAGE),
      scheduler: schedulerOf(CONTRADICTION_PACKAGE),
      work: workOf(CONTRADICTION_PACKAGE, CONTRADICTION_WORK),
      items: value(bindItemPackage(catalog, CONTRADICTION_PACKAGE.name, [...CONTRADICTION_ITEMS] as never)),
      dimension: dimensionOf(CONTRADICTION_PACKAGE),
      opener: value(bindQuestionOpener(held, CONTRADICTION_PACKAGE.name)),
      inquiries: held,
      contents,
      capturing,
      acquiring,
      entities,
      money,
      norms,
      contribute,
      position,
      fence,
      hidden,
      ownMatter: (project) => here.ownMatters.has(project),
      demandKinds,
      whole: wholeNow,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, CONTRADICTION_PACKAGE.name, contradictionsResting(contradictions)));
  const counselMatter = (project: string) => !PROJECTS.includes(id(project)) || here.counsel.has(project);
  const team = () => "oakland-team" as TeamSlug;
  const docket = value(
    startDocket({
      store: bound(DOCKET_PACKAGE),
      ops: holdOf(DOCKET_PACKAGE),
      scheduler: schedulerOf(DOCKET_PACKAGE),
      work: workOf(DOCKET_PACKAGE, [RESPONSE_WORK]),
      items: value(bindItemPackage(catalog, DOCKET_PACKAGE.name, [...DOCKET_ITEMS] as never)),
      sources,
      capturing,
      fetching,
      safety,
      contents,
      inquiries: held,
      contradictions,
      publication,
      contribute,
      owners: active as never,
      counselMatter,
      hidden,
      record: meaning(DOCKET_PACKAGE),
      team,
      jurisdiction,
      demandKinds,
      today: () => at(clock.now()).slice(0, 10),
      clock,
    }),
  );
  value(registerRestingReader(capturing, DOCKET_PACKAGE.name, docketResting(docket)));
  const custody = () => ({ administrators: [actor("ann")], founder: null });
  const zone = () => "America/Los_Angeles";
  const activeProject = (project: string) =>
    PROJECTS.includes(id(project)) && here.turns[project]?.at(-1)?.kind !== "abandoned";
  const following = value(
    startFollowing({
      store: bound(FOLLOWING_PACKAGE),
      ops: holdOf(FOLLOWING_PACKAGE),
      record: corpus(FOLLOWING_PACKAGE as never, [FOLLOW_BUNDLE]),
      scheduler: schedulerOf(FOLLOWING_PACKAGE),
      work: workOf(FOLLOWING_PACKAGE, [FOLLOW_WORK]),
      items: value(bindItemPackage(catalog, FOLLOWING_PACKAGE.name, [...FOLLOWING_ITEMS] as never)),
      fetching,
      capturing,
      safety,
      acquiring,
      provenance,
      looks,
      operating,
      entities,
      time,
      norms,
      obligations,
      view: () => view,
      zone,
      contribute,
      position,
      joined,
      owners: active as never,
      activeProject,
      custody,
      activeMember,
      demandKnown: () => true,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, FOLLOWING_PACKAGE.name, followsResting(following)));
  const registers = value(
    startRegisters({
      store: bound(REGISTERS_PACKAGE),
      derived: value(openFiles(bucket, filesOf, "derived", REGISTERS_PACKAGE.name)),
      ops: holdOf(REGISTERS_PACKAGE),
      record: corpus(REGISTERS_PACKAGE as never, REGISTERS_BUNDLES),
      scheduler: schedulerOf(REGISTERS_PACKAGE),
      work: workOf(REGISTERS_PACKAGE, [REGISTER_WORK]),
      items: value(bindItemPackage(catalog, REGISTERS_PACKAGE.name, [...REGISTERS_ITEMS] as never)),
      secrets: value(bindSecretsPackage(credentials.sealed, REGISTERS_PACKAGE.name, [ALERT_KEY])),
      fetching,
      capturing,
      safety,
      provenance,
      looks,
      operating,
      contents,
      following,
      entities,
      view: () => view,
      listed: () => ({ registers: [], limits: [] }),
      zone,
      contribute,
      position,
      joined,
      owners: active as never,
      activeProject,
      demandKnown: () => true,
      activeMember,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, REGISTERS_PACKAGE.name, registersResting(registers)));
  const importing = value(
    startImport({
      store: bound(IMPORT_PACKAGE),
      files: value(openFiles(bucket, filesOf, "imported")),
      ops: holdOf(IMPORT_PACKAGE),
      record: meaning(IMPORT_PACKAGE),
      scheduler: schedulerOf(IMPORT_PACKAGE),
      items: value(bindItemPackage(catalog, IMPORT_PACKAGE.name, [...IMPORT_ITEMS] as never)),
      fetching,
      capturing,
      safety,
      provenance,
      operating,
      inquiries: held,
      bias,
      publication,
      contribute,
      activeMember,
      position,
      team,
      demandKnown: () => true,
      subjectNamed: () => null,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, IMPORT_PACKAGE.name, importsResting(importing)));
  const understanding = value(
    startUnderstanding({
      store: bound(UNDERSTANDING_PACKAGE),
      ops: holdOf(UNDERSTANDING_PACKAGE),
      record: meaning(UNDERSTANDING_PACKAGE),
      scheduler: schedulerOf(UNDERSTANDING_PACKAGE),
      work: workOf(UNDERSTANDING_PACKAGE, [HYPOTHESIS_WORK]),
      items: value(bindItemPackage(catalog, UNDERSTANDING_PACKAGE.name, [...UNDERSTANDING_ITEMS] as never)),
      dimension: dimensionOf(UNDERSTANDING_PACKAGE),
      opener: value(bindQuestionOpener(held, UNDERSTANDING_PACKAGE.name)),
      inquiries: held,
      contradictions,
      steps,
      publication,
      docket,
      importing,
      contents,
      capturing,
      entities,
      time,
      money,
      norms,
      obligations,
      organisations,
      analysis,
      contribute,
      position,
      joined,
      fence,
      hidden,
      owners,
      custody,
      activeMember,
      demandKinds,
      zone,
      whole: wholeNow,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, UNDERSTANDING_PACKAGE.name, understandingResting(understanding)));
  const stake = (project: string) =>
    PROJECTS.includes(id(project)) ? ((here.stakes[project] ?? { stake: null, since: null }) as never) : null;
  const projects = value(
    startProjects({
      store: value(bindPackage(store, PROJECTS_PACKAGE)),
      ops: holdOf(PROJECTS_PACKAGE),
      record: value(bindRecordPackage(record, scopes.project, PROJECTS_PACKAGE, PROJECTS_TYPES)),
      scheduler: schedulerOf(PROJECTS_PACKAGE),
      items: value(bindItemPackage(catalog, PROJECTS_PACKAGE.name, [...PROJECTS_ITEMS] as never)),
      inquiries: held,
      steps,
      understanding,
      bias,
      caseDrafts,
      publication,
      publicRead,
      operating,
      finding,
      capturing,
      entities,
      time,
      money,
      contribute,
      position,
      joined,
      owners: active as never,
      activeMember,
      activeProject,
      hidden,
      everyProject: () => PROJECTS as never,
      stake,
      defaultBar: () => null,
      jurisdiction,
      demandKinds,
      clock,
      randomness,
      whole: wholeNow,
    }),
  );
  value(registerProjectStanding(operating, standingReader(projects)));
  value(registerFocus(finding, focusReader(projects)));
  for (const text of projectsTeamTexts(projects)) value(registerTeamText(finding, text));

  const start: C.CasePreparationStart = {
    store: value(bindPackage(store, C.CASE_PREPARATION_PACKAGE)),
    ops: holdOf(C.CASE_PREPARATION_PACKAGE),
    scheduler: schedulerOf(C.CASE_PREPARATION_PACKAGE),
    items: value(bindItemPackage(catalog, C.CASE_PREPARATION_PACKAGE.name, [...C.CASE_PREPARATION_ITEMS] as never)),
    caseDrafts,
    publication,
    publicRead,
    docket,
    projects,
    inquiries: held,
    understanding,
    contradictions,
    importing,
    registers,
    network,
    bias,
    looks,
    contents,
    capturing,
    fetching,
    safety,
    acquiring,
    sources,
    provenance,
    entities,
    organisations,
    ties,
    time,
    money,
    analysis,
    norms,
    standards: value(startStandards(holdOf(STANDARDS_PACKAGE), norms)),
    obligations,
    contribute,
    position,
    activeMember,
    counselMatter,
    ownMatter: (project) => here.ownMatters.has(project),
    everyProject: () => PROJECTS as never,
    owners: active as never,
    stake: (project) => {
      if (here.unread) throw new Error("it can't be read");
      return stake(project);
    },
    cover: (member) => (here.covers[member] ?? null) as never,
    team,
    jurisdiction,
    demandKinds,
    clock,
    randomness,
    whole: wholeNow,
    ...options.start,
  };
  const preparing = value(C.startCasePreparation(start));
  value(registerRestingReader(capturing, C.CASE_PREPARATION_PACKAGE.name, C.preparationsResting(preparing)));
  // What the packages above give, which have no code yet.
  value(C.registerOutwardActs(preparing, () => here.acts));
  value(
    C.registerDeterminations(preparing, {
      read: () => ({
        determinations: [],
        outcomes: [],
        carried: [],
        drafted: [],
        undetermined: [],
        ended: [],
        waiting: [],
        unseen: false,
        ...here.determined,
      }),
      published: () => undefined,
      movedAfter: (_project, _of, after) => ({
        moved: Number(after ?? 0) < here.determinedMoves,
        next: String(here.determinedMoves),
      }),
    }),
  );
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
    start,
    preparing,
    projects,
    contradictions,
    sources,
    contents,
    entities,
    looks,
    docket,
    inquiries: held,
    bias,
    capturing,
    publication,
    publicRead,
    operating,
    finding,
    catalog,
    scheduler,
    pages,
    capture: { store: captureStore, record: captureRecord },
    as,
    alarm: () => alarm,
    /** What ann signs with. */
    key,
  };
}
