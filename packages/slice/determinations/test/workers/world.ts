// The world the cases run in: every package determinations depends on, bound over the case's own object and started as the
// composition root starts them; callers known by name; and determinations started over them, last. The package that
// prepares cases stands in by what a case says is held.
import assert from "node:assert/strict";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get } from "@civicsmith/found-jurisdictions";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  READING_WORK,
  registerPurposeWords,
  registerTextIndex,
  startAcquisition,
  textReader,
} from "@civicsmith/intake-acquisition";
import {
  CAPTURE_ITEMS,
  CAPTURE_PACKAGE,
  INFORMATION,
  newerDocuments,
  rawFiles,
  registerContested,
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
import { AUTHORITY_PACKAGE, ownFacts } from "@civicsmith/kernel-authority";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  keyStanding,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome, TeamSlug } from "@civicsmith/kernel-grammar";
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
import { CONTENT_PACKAGE, OBSERVATION, passageReader, registerCited, startContent } from "@civicsmith/slice-content";
import {
  CONTRADICTION_ITEMS,
  CONTRADICTION_PACKAGE,
  CONTRADICTION_WORK,
  contestedReader,
  restingReader as contradictionsResting,
  startContradiction,
} from "@civicsmith/slice-contradiction";
import { IMPORT_ITEMS, IMPORT_PACKAGE, startImport } from "@civicsmith/slice-import";
import {
  bindQuestionOpener,
  citedReader,
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_TYPES,
  purposeWordsReader,
  questionCheck,
  receiveDrawings,
  restingReader,
  startInquiry,
  VERSION_WORK,
} from "@civicsmith/slice-inquiry";
import { LOOKS_PACKAGE, registerAuthority, startLooks } from "@civicsmith/slice-looks";
import {
  OPERATIONS_BUNDLES,
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  STANDING_WORK,
  startOperations,
} from "@civicsmith/slice-operations";
import { PUBLICATION_PACKAGE, startPublication } from "@civicsmith/slice-publication";
import {
  ANALYSIS_PACKAGE,
  ANALYSIS_WORK_KINDS,
  registerHypothesisTest as registerAnalysisHypothesisTest,
  startAnalysis,
} from "@civicsmith/substrate-analysis";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { ENTITIES_PACKAGE, entityOf, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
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
  COMPARISON_WORK,
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TYPES,
  type DeterminationsStart,
  type HeldFinding,
  type HeldStands,
  startDeterminations,
} from "../../contract.ts";
import { type Key, newKey } from "./keys.ts";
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

/** A package above, through which the cases call ops. */
export const ABOVE: PackageDeclaration<"meaning"> = {
  name: pkg("slice-above"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [
    DETERMINATIONS_PACKAGE,
    CONTRADICTION_PACKAGE,
    IMPORT_PACKAGE,
    OPERATIONS_PACKAGE,
    LOOKS_PACKAGE,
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

/** Three projects: ann works in all of them; bo in the first, which he owns, cy in the second alone, which she owns; dee
 *  in none. The first two can be found by anybody; the third is ann's, hidden, and joined by nobody else. */
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
export const MINE = id("PROJ-2026-cccccccccccccccc");
const PROJECTS = [TIPS, DUES, MINE];
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: PROJECTS, skeleton: [], administers: true },
  bo: { projects: [TIPS], skeleton: [DUES], administers: false },
  cy: { projects: [DUES], skeleton: [TIPS], administers: false },
  dee: { projects: [], skeleton: [TIPS, DUES], administers: false },
};
const run = (named: string, context: CallerRun["context"], member = "ann"): ResolvedCaller => ({
  caller: actor("ai-1"),
  class: "assistant",
  actsFor: actor(member),
  session: null,
  run: { id: named as RunId, context },
});
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  dee: session("dee"),
  /** The assistant, in a run ann started in the first project; in her hidden one; and over the team's record. */
  run: run("RUN-1", { kind: "project", item: TIPS }),
  hidden: run("RUN-2", { kind: "project", item: MINE }),
  team: run("RUN-3", { kind: "record" }),
  /** The assistant in a run bo started, which sees no more than he does. */
  helper: run("RUN-5", { kind: "project", item: TIPS }, "bo"),
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  /** Ann by something other than a session she signed in to. */
  unsigned: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName =
  "ann" | "bo" | "cy" | "dee" | "asking" | "run" | "hidden" | "team" | "helper" | "away" | "unsigned" | "scheduler";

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

/** What an address answers. `breaks` is where its body breaks off, `etag` what it can be taken up again by. */
export type Page = {
  readonly type?: string;
  readonly body?: Uint8Array;
  readonly status?: number;
  readonly breaks?: number;
  readonly etag?: string;
};
type Header = { readonly name: string; readonly value: string };

/** What a case may change of what determinations is given. */
export type Options = {
  readonly start?: Partial<DeterminationsStart>;
};

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(START);
  const jurisdictionNow = viewOf();
  const { view } = jurisdictionNow;
  const randomness = {
    fill: (bytes: Uint8Array): void => {
      crypto.getRandomValues(bytes);
      // Four bytes are a chance drawn, the first the greatest part of it: the gap after a request is then never so
      // short that a case's requests spend the host's allowance.
      if (bytes.length === 4) bytes[0] = 128;
    },
  };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const aboveStore = bound(ABOVE);
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  /** What each member signs with. */
  const keys = new Map<string, Key>();
  for (const name of ["ann", "bo", "cy"]) keys.set(name, await newKey());
  /** What is true now, which a case may change. */
  const here = {
    idle: new Set<string>(),
    left: new Set<string>(),
    /** Whether a litigation hold stands, on everything or on one project; `null` where that cannot be told. */
    hold: false as boolean | null | string,
    /** The projects nobody but their creator ever joined. */
    ownMatters: new Set<string>([MINE]),
    /** The projects hidden now, and when each was last made so. */
    hidden: new Map<string, string>([[MINE, new Date(START).toISOString()]]),
    /** When a project now discoverable was last hidden. */
    lastHidden: new Map<string, string>(),
    owners: new Map<string, readonly string[]>([
      [TIPS, ["bo"]],
      [DUES, ["cy"]],
      [MINE, ["ann"]],
    ]),
    /** Where a member stands in a project they see and have not joined, as `project member`. */
    positions: new Map<string, "invited" | "uninvited">(),
    /** Members who left a project, as `project member`. */
    parted: new Set<string>(),
    /** The cover the administrators gave each member. */
    covers: new Map<string, string>(),
    /** The question the run of the caller `asking` is over. */
    question: null as string | null,
    /** The findings of cases held unsigned, by project, and where each such case stands. */
    held: [] as { readonly project: string; readonly finding: HeldFinding }[],
    stands: new Map<string, HeldStands>(),
    /** The held cases that came to be void or published, in the order they did. */
    moved: [] as { readonly project: string; readonly preparation: Id<string>; readonly at: Instant }[],
    /** Whether prepared cases have a finding whose state can't be told. */
    untold: false,
  };
  value(
    registerHoldCheck(store, async (target) =>
      typeof here.hold !== "string" ? here.hold : target.form === "whole" || target.bundle === here.hold,
    ),
  );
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
      const asking =
        here.question === null ? undefined : run("RUN-4", { kind: "question", item: here.question as Id<string> });
      const known = typeof presented === "string" && Object.hasOwn(CALLERS, presented) ? CALLERS[presented] : undefined;
      const found = presented === "asking" ? asking : known;
      return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
    }),
  );
  value(
    provideOp(
      holdOf(CREDENTIALS_PACKAGE),
      keyStanding,
      async (_ctx, asked) => {
        const isTheirs = [...keys].some(([name, one]) => asked.member === actor(name) && String(asked.key) === one.key);
        return { ok: true, value: { accepted: isTheirs, why: isTheirs ? null : "key_absent" } };
      },
      null,
      null,
    ),
  );
  value(
    provideOp(
      holdOf(AUTHORITY_PACKAGE),
      ownFacts,
      async (ctx) => ({ ok: true, value: { member: ctx.caller, cover: here.covers.get(ctx.caller) ?? null } as never }),
      null,
      null,
    ),
  );
  /** What a member sees now: a project they left no longer. */
  const sightOf = (member: string): Sight => {
    const usual = SIGHTS[member] ?? { projects: [], skeleton: [], administers: false };
    const stays = (project: string) => !here.parted.has(`${project} ${member}`);
    return { ...usual, projects: (usual.projects as readonly Id<string>[]).filter(stays) };
  };
  value(
    registerSightProducer(
      ops,
      (caller): Outcome<Sight, string> => ({
        ok: true,
        value:
          caller.actsFor === null
            ? { projects: "all", skeleton: [], administers: false }
            : sightOf(String(caller.actsFor)),
      }),
    ),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => {
    const named = here.owners.get(project)?.map(actor);
    return named === undefined ? null : { owners: named, active: named };
  };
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
      joined: (ctx, project) => ctx.sight.projects === "all" || ctx.sight.projects.includes(project),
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
    ctx.sight.projects === "all" || !ctx.sight.projects.includes(project)
      ? null
      : (here.positions.get(`${project} ${ctx.caller}`) ?? ("joined" as const));
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  const joined = (project: Id<string>, member: string) =>
    !here.left.has(member) && (sightOf(member).projects as readonly string[]).includes(project);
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
  const pages = new Map<string, Page>();
  /** The hosts that answer: anything not among a host's pages is not found there. */
  const hosts = new Set<string>();
  const browser = {
    send: async ({ address, headers: sent }: { readonly address: string; readonly headers?: readonly Header[] }) => {
      const page = pages.get(address);
      const { host } = new URL(address);
      if (page === undefined && !hosts.has(host)) return { ok: false, code: "unreachable" };
      const { status = 200, type = "text/plain", body = new Uint8Array(0), breaks, etag } = page ?? { status: 404 };
      const range = sent?.find(({ name }) => name === "range")?.value.match(/^bytes=(\d+)-/)?.[1];
      const from = range === undefined ? 0 : Number(range);
      const headers = [
        { name: "content-type", value: type },
        ...(etag === undefined ? [] : [{ name: "etag", value: etag }]),
        ...(from === 0 ? [] : [{ name: "content-range", value: `bytes ${from}-${body.length - 1}/${body.length}` }]),
      ];
      // A body that breaks off gives what it had once, and the rest to whoever asks for it.
      const isBroken = breaks !== undefined && from < breaks;
      const its = body.slice(from, isBroken ? breaks : undefined);
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          for (let i = 0; i < its.length; i += 65_536) controller.enqueue(its.slice(i, i + 65_536));
          if (isBroken) controller.error(new Error("broken off"));
          else controller.close();
        },
      });
      return { ok: true, status: from > 0 ? 206 : status, headers, body: stream, at: at(clock.now()) };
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
      forgetters: [FILE_SAFETY_PACKAGE, ACQUISITION_PACKAGE, CONTENT_PACKAGE, OPERATIONS_PACKAGE].map(
        ({ name }) => name,
      ),
      resting: [INQUIRY_PACKAGE.name, CONTRADICTION_PACKAGE.name],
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
  // `slice/find`'s index stands in here as one that keeps nothing, since nothing is read without one.
  const nothing = (): void => undefined;
  value(registerTextIndex(acquiring, { take: nothing, drop: nothing, current: nothing }));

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
      owners,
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
      owners,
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
      cover: () => null,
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
    sight(ctx, project) || (PROJECTS.includes(project) && !here.hidden.has(project))
      ? ("open" as const)
      : ("fenced" as const);
  const hidden = (project: Id<string>) => {
    if (!PROJECTS.includes(project)) return null;
    const last = here.hidden.get(project) ?? here.lastHidden.get(project) ?? null;
    return { hidden: here.hidden.has(project), lastHidden: last as Instant | null };
  };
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
      projects: owners,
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
      projects: owners,
    }),
  );
  const whole: { ctx: CallContext | null } = { ctx: null };
  const inquiries = value(
    startInquiry({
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
      fence,
      hidden,
      owners,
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
    }),
  );
  value(registerRestingReader(capturing, INQUIRY_PACKAGE.name, restingReader(inquiries)));
  value(registerQuestionCheck(credentials.root, questionCheck(inquiries)));
  value(registerPurposeWords(acquiring, purposeWordsReader(inquiries)));
  value(registerCited(contents, citedReader(inquiries)));

  // A run is seen by whoever sees the project it was over, and one over a question or the record by everybody.
  const RUN_PROJECTS: Readonly<Record<string, Id<string>>> = { "RUN-1": TIPS, "RUN-2": MINE };
  const seesRun = (ctx: CallContext, named: Id<string>) => {
    const project = RUN_PROJECTS[named];
    return project === undefined || sight(ctx, project);
  };
  value(registerAuthority(looks, "run", seesRun));

  const wholeNow = (): CallContext => {
    if (whole.ctx === null) throw new Error("the whole object is not started yet");
    return whole.ctx;
  };
  const contradictions = value(
    startContradiction({
      store: bound(CONTRADICTION_PACKAGE),
      ops: holdOf(CONTRADICTION_PACKAGE),
      record: meaning(CONTRADICTION_PACKAGE),
      scheduler: schedulerOf(CONTRADICTION_PACKAGE),
      work: workOf(CONTRADICTION_PACKAGE, CONTRADICTION_WORK),
      items: value(bindItemPackage(catalog, CONTRADICTION_PACKAGE.name, [...CONTRADICTION_ITEMS])),
      dimension: dimensionOf(CONTRADICTION_PACKAGE),
      opener: value(bindQuestionOpener(inquiries, CONTRADICTION_PACKAGE.name)),
      inquiries,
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
      demandKinds: () => ["records_act_order"],
      whole: wholeNow,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capturing, CONTRADICTION_PACKAGE.name, contradictionsResting(contradictions)));
  value(registerContested(capturing, contestedReader(contradictions)));
  const operating = value(
    startOperations({
      store: bound(OPERATIONS_PACKAGE),
      ops: holdOf(OPERATIONS_PACKAGE),
      record: corpus(OPERATIONS_PACKAGE, OPERATIONS_BUNDLES),
      scheduler: schedulerOf(OPERATIONS_PACKAGE),
      work: value(bindWorkPackage(work, OPERATIONS_PACKAGE.name, [STANDING_WORK as never])),
      items: value(bindItemPackage(catalog, OPERATIONS_PACKAGE.name, [...OPERATIONS_ITEMS] as never)),
      fetching,
      capturing,
      safety,
      acquiring,
      provenance,
      looks,
      contribute,
      position,
      owners: owners as never,
      custody: () => ({ administrators: [actor("ann")], founder: null }),
      activeMember,
      demandKnown: () => true,
      zone: () => "America/Los_Angeles",
      clock,
    }),
  );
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
      inquiries,
      bias,
      publication,
      contribute,
      activeMember,
      position,
      team: () => "oakland-team" as TeamSlug,
      demandKnown: () => true,
      subjectNamed: (ctx, subject) => {
        const named = entityOf(entities, ctx, subject);
        return named.ok ? named.value.label : null;
      },
      clock,
      randomness,
    }),
  );
  const start: DeterminationsStart = {
    store: bound(DETERMINATIONS_PACKAGE),
    ops: holdOf(DETERMINATIONS_PACKAGE),
    record: meaning(DETERMINATIONS_PACKAGE, DETERMINATIONS_TYPES),
    scheduler: schedulerOf(DETERMINATIONS_PACKAGE),
    work: workOf(DETERMINATIONS_PACKAGE, [COMPARISON_WORK]),
    items: value(bindItemPackage(catalog, DETERMINATIONS_PACKAGE.name, [...DETERMINATIONS_ITEMS])),
    opener: value(bindQuestionOpener(inquiries, DETERMINATIONS_PACKAGE.name)),
    inquiries,
    contradictions,
    publication,
    importing,
    contents,
    norms,
    time,
    entities,
    analysis,
    money,
    held: {
      findings: (ctx, project, question) => ({
        held: here.held
          .filter((one) => one.project === project && one.finding.finding === question && sight(ctx, id(one.project)))
          .map((one) => one.finding)
          .filter(({ preparation }) => here.stands.get(preparation)?.is === "held"),
        untold: here.untold,
      }),
      stands: (_project, preparation) => here.stands.get(preparation) ?? null,
      movedAfter: (project, after, limit) => {
        const from = after ?? 0;
        const moved = here.moved
          .map((one, at) => ({ ...one, position: at + 1 }))
          .filter((one) => one.project === project && one.position > from)
          .slice(0, limit);
        return { moved, next: moved.at(-1)?.position ?? after };
      },
    },
    contribute,
    position,
    joined,
    owners,
    demandKinds: () => ["records_act_order"],
    whole: wholeNow,
    clock,
    randomness,
    ...options.start,
  };
  const determinations = value(startDeterminations(start));
  whole.ctx = value(await admitCaller(ops, "scheduler"));
  await startScheduler(scheduler);

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));

  /** What each project told of the questions it draws on, numbered as it told it. */
  let told = 0;
  /** Has a project draw on a question, or stop; or stand on a version of it and conclude so. */
  const draw = async (
    project: Id<string>,
    question: string,
    draws = true,
    on: {
      readonly version: string;
      readonly digest: string;
      readonly claim: string;
      readonly by: string;
    } | null = null,
  ): Promise<void> => {
    told += 1;
    const stands = on === null ? null : { version: on.version, digest: on.digest as never };
    const concluded = on === null ? null : { claim: on.claim, by: actor(on.by), at: at(clock.now()) };
    const drawing = { draws, stands, concluded };
    const change = { message: `m-${told}`, project, question: question as Id<string>, order: told, drawing };
    value(receiveDrawings(inquiries, await as("scheduler"), [change]));
  };

  return {
    state,
    store,
    ops,
    above,
    aboveStore,
    clock,
    here,
    start,
    determinations,
    contradictions,
    importing,
    publication,
    analysis,
    inquiries,
    hosts,
    /** What a member signs with. */
    keyOf: (name: string): Key => keys.get(name) ?? assert.fail(`${name} has no key`),
    laws,
    norms,
    money,
    contents,
    dimensions,
    verdicts,
    looks,
    time,
    capturing,
    entities,
    catalog,
    requests,
    scheduler,
    draw,
    as,
    alarm: () => alarm,
    /** What each address answers now, as the team's browser is given it. */
    pages,
    capture: { store: captureStore, record: captureRecord },
  };
}
