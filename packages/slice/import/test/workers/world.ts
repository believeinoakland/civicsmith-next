// The world the cases run in: every package import depends on, bound over the case's own object and started as the
// composition root starts them; callers known by name; and import started over them, last.
import assert from "node:assert/strict";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get } from "@civicsmith/found-jurisdictions";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture, waitingFiles } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { SOURCES_ITEMS } from "@civicsmith/intake-inbox";
import { READING_WORK, registerPurposeWords } from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { SOURCES_PACKAGE, startSources } from "@civicsmith/intake-sources";
import { registerTextIndex, textReader } from "@civicsmith/intake-text";
import { CAPTURE_ITEMS, registerRestingReader } from "@civicsmith/intake-withholding";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  keyStanding,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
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
import { bindWorkPackage, createWork, registerRoute, type WorkRequest } from "@civicsmith/kernel-work";
import { BIAS_BUNDLE, BIAS_PACKAGE, POLICY_STATEMENTS_WORK, startBias } from "@civicsmith/slice-bias";
import { VERSION_WORK } from "@civicsmith/slice-citing";
import { CONTENT_PACKAGE, OBSERVATION, passageReader, registerCited, startContent } from "@civicsmith/slice-content";
import {
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_TYPES,
  type InquiryStart,
  startInquiry,
} from "@civicsmith/slice-inquiry";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import {
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  type OperationsStart,
  startOperations,
} from "@civicsmith/slice-operations";
import { PUBLICATION_PACKAGE, startPublication } from "@civicsmith/slice-publication";
import { citedReader, purposeWordsReader, questionCheck, restingReader } from "@civicsmith/slice-question-reading";
import { OPERATIONS_BUNDLES } from "@civicsmith/slice-standing-acts";
import { STANDING_WORK } from "@civicsmith/slice-sweeps";
import {
  ANALYSIS_PACKAGE,
  ANALYSIS_WORK_KINDS,
  registerHypothesisTest as registerAnalysisHypothesisTest,
  startAnalysis,
} from "@civicsmith/substrate-analysis";
import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { ENTITIES_PACKAGE, entityOf, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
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
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  acceptedFindings,
  IMPORT_ITEMS,
  IMPORT_PACKAGE,
  type ImportStart,
  importsResting,
  startImport,
} from "../../contract.ts";
import { newKey } from "./case.ts";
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
    IMPORT_PACKAGE,
    OPERATIONS_PACKAGE,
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
    ...NORMS_FAMILY,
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

/** Three projects: ann works in all of them and owns them; bo in the first, cy in the second alone. The first two can be
 *  found by anybody; the third is hidden, and joined by nobody but ann. */
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
export const MINE = id("PROJ-2026-cccccccccccccccc");
const PROJECTS = [TIPS, DUES, MINE];
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: PROJECTS, skeleton: [], administers: true },
  bo: { projects: [TIPS], skeleton: [DUES], administers: false },
  cy: { projects: [DUES], skeleton: [TIPS], administers: false },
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
  /** The assistant, in a run ann started in the first project; in her hidden one; and over the team's record. */
  run: run("RUN-1", { kind: "project", item: TIPS }),
  hidden: run("RUN-2", { kind: "project", item: MINE }),
  team: run("RUN-3", { kind: "record" }),
  /** Ann, with no signed-in session of hers behind the call. */
  unsigned: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null },
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "ann" | "bo" | "cy" | "run" | "hidden" | "team" | "away" | "unsigned" | "scheduler";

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

/** What an address answers. `breaks` is where its body breaks off, `etag` what it can be taken up again by. */
export type Page = {
  readonly type?: string;
  readonly body?: Uint8Array;
  readonly status?: number;
  readonly breaks?: number;
  readonly etag?: string;
};
type Header = { readonly name: string; readonly value: string };

// ---- the world ----

export type World = Awaited<ReturnType<typeof world>>;

const viewOf = () => {
  const profile = get("test-port-ellery" as never);
  const made: Combination = combine(profile === null ? [] : [profile]);
  if (!made.ok) throw new Error("the test profile does not combine");
  return { view: made.view, conflicts: made.conflicts };
};

/** What a case may change of what import is given. */
export type Options = {
  readonly start?: Partial<ImportStart>;
  /** What is done with what import is given before it starts. */
  readonly before?: (start: ImportStart) => void;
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
  /** What is true now, which a case may change. */
  const here = {
    idle: new Set<string>(),
    left: new Set<string>(),
    hold: false as boolean | null,
    /** The projects nobody but their creator ever joined. */
    ownMatters: new Set<string>([MINE]),
    /** Whether a request of import's to the bucket fails now. */
    bucketDown: () => false,
    /** What the team's browser answers in place of a source, where it carries nothing. */
    browser: null as null | { readonly code: string; readonly until?: string },
    /** How a member stands in the projects they see, where that is not as one who joined. */
    positions: new Map<string, "uninvited" | "invited">(),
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
            ? { projects: "all", skeleton: [], administers: false }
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
    ctx.sight.projects === "all" || !ctx.sight.projects.includes(project) ? null : ("joined" as const);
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
  const pages = new Map<string, Page>();
  /** The hosts that answer: anything not among a host's pages is not found there. */
  const hosts = new Set<string>();
  const asked: string[] = [];
  const browser = {
    send: async ({ address, headers: sent }: { readonly address: string; readonly headers?: readonly Header[] }) => {
      if (here.browser !== null) return { ok: false, ...here.browser };
      asked.push(address);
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
  for (const kind of ["follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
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
      forgetters: [FILE_SAFETY_PACKAGE, ACQUISITION_PACKAGE, CONTENT_PACKAGE, OPERATIONS_PACKAGE].map(
        ({ name }) => name,
      ),
      resting: [INQUIRY_PACKAGE.name, IMPORT_PACKAGE.name],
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
      withholding: capturing,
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
    reviewing: capturing,
    withholding: capturing,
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

  const active = (project: Id<string>) =>
    PROJECTS.includes(project) ? { owners: [actor("ann")], active: [actor("ann")] } : null;
  const contents = value(
    startContent({
      store: bound(CONTENT_PACKAGE),
      derived: value(openFiles(bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
      capturing,
      reviewing: capturing,
      withholding: capturing,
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
      gathering: capturing,
      withholding: capturing,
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
      cover: () => null,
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
      bindings,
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
  const operations: OperationsStart = {
    store: bound(OPERATIONS_PACKAGE),
    ops: holdOf(OPERATIONS_PACKAGE),
    record: corpus(OPERATIONS_PACKAGE, OPERATIONS_BUNDLES),
    scheduler: schedulerOf(OPERATIONS_PACKAGE),
    work: value(bindWorkPackage(work, OPERATIONS_PACKAGE.name, [STANDING_WORK as never])),
    items: value(bindItemPackage(catalog, OPERATIONS_PACKAGE.name, [...OPERATIONS_ITEMS] as never)),
    fetching,
    capturing,
    gathering: capturing,
    reviewing: capturing,
    withholding: capturing,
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
  };
  const operating = value(startOperations(operations));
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
    hidden: (project) => (PROJECTS.includes(project) ? ({ hidden: project === MINE, since: null } as never) : null),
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
  // The bucket as import reaches it, which a case may have fail for a while.
  const failing = new Proxy(bucket as object, {
    get: (target, name) => {
      const held: unknown = Reflect.get(target, name);
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) => {
        if (here.bucketDown()) throw new Error("the bucket is down");
        return Reflect.apply(held, target, given);
      };
    },
  });
  const importedFiles = value(openFiles(failing, filesOf, "imported"));
  const start: ImportStart = {
    store: bound(IMPORT_PACKAGE),
    files: importedFiles,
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
    position: (ctx, project) => {
      const at = position(ctx, project);
      return at === null ? null : ctx.caller === actor("ann") ? "owner" : (here.positions.get(ctx.caller) ?? at);
    },
    team: () => "oakland-team" as TeamSlug,
    demandKnown: (kind) => kind === "records_act_order",
    subjectNamed: (ctx, subject) => {
      const named = entityOf(entities, ctx, subject);
      return named.ok ? named.value.label : null;
    },
    clock,
    randomness,
    ...options.start,
  };
  options.before?.(start);
  const importing = value(startImport(start));
  value(registerRestingReader(capturing, IMPORT_PACKAGE.name, importsResting(importing)));
  whole.ctx = value(await admitCaller(ops, "scheduler"));
  await startScheduler(scheduler);

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));

  return {
    state,
    store,
    ops,
    above,
    aboveStore,
    clock,
    here,
    start,
    inquiries: held,
    importing,
    /** What the key of every imported file begins with. */
    importedPrefix: fileKey(filesOf, "imported", sha256("")).slice(0, -64),
    accepted: acceptedFindings(importing),
    hosts,
    /** Every address asked for, in order. */
    asked,
    contents,
    acquiring,
    bias,
    biasStore,
    laws,
    provenance,
    ties,
    capturing,
    sources,
    publication,
    publishedFiles,
    entities,
    organisations,
    norms,
    obligations,
    analysis,
    catalog,
    dimensions,
    requests,
    scheduler,
    as,
    alarm: () => alarm,
    /** What each address answers now, as the team's browser is given it. */
    pages,
    recordKernel: record,
    /** What the scanner finds in a file, by its digest. */
    verdicts,
    /** What ann signs with. */
    key,
    capture: { store: captureStore, record: captureRecord },
  };
}
