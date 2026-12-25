// Helpers shared by the cases run in workerd: every package following depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; an internet and a scanner that answer as a case
// has it; a stand-in for the text index, without which nothing is read; and following started over them.
import assert from "node:assert/strict";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get, type View } from "@civicsmith/found-jurisdictions";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments, registerWatchedReader } from "@civicsmith/intake-review";
import { registerReadingListener, registerTextIndex, textReader } from "@civicsmith/intake-text";
import { expungeDocument, registerRestingReader } from "@civicsmith/intake-withholding";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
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
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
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
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import { readPassage, registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  heldAndVisible,
  promote,
  RECORD_PACKAGE,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
  restrictBundles,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  heal,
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
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRoute } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import {
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  type OperationsStart,
  startOperations,
} from "@civicsmith/slice-operations";
import { OPERATIONS_BUNDLES } from "@civicsmith/slice-standing-acts";
import { STANDING_WORK } from "@civicsmith/slice-sweeps";
import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import {
  addIdentifier,
  createEntity,
  ENTITIES_PACKAGE,
  type EntityKind,
  registerPassageJudge,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import { declareNorm, type Norm, openNorms } from "@civicsmith/substrate-norms";
import {
  declareObligation,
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
import {
  ACQUISITION_FAMILY,
  ACQUISITION_FAMILY_FORGETTERS,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  type Following,
  type FollowingStart,
  type FollowSettings,
  type FollowSubject,
  followLooks,
  followReadings,
  followSubject,
  followsResting,
  type MarkableChange,
  type MarkableReader,
  type PlanReader,
  registerFollowOrder,
  registerMarkable,
  registerPlanReader,
  registerStandingQuestions,
  type StandingQuestions,
  startFollowing,
  watchedReader,
} from "../../contract.ts";
import { keepTime, MINUTE, START, timeless, WEEK } from "./time.ts";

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

const FIND = value(declareIdKind("FIND", "opaque", null, false));
const machine = {
  states: ["draft", "verified", "retired"],
  legacyStates: [],
  transitions: [
    { from: "draft", to: "verified", binds: true },
    { from: "draft", to: "retired", binds: false },
  ],
  retired: ["retired"],
  lowest: "draft",
};
/** A finding, which cites documents. */
const FINDING = value(
  declareBundleType("finding" as ObjectTypeName, FIND, [
    { version: 1, headings: ["## Body" as Heading], machine },
  ] as never),
);

/** A package above acquisition, through which the cases call its ops and hold findings that cite documents. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-above"),
  scope: "corpus",
  tables: [],
  idKinds: [FIND],
  dependsOn: [
    FOLLOWING_PACKAGE.name,
    OPERATIONS_PACKAGE.name,
    ...NORMS_FAMILY.map(({ name }) => name),
    OBLIGATIONS_PACKAGE.name,
    ORGANISATIONS_PACKAGE.name,
    ...ACQUISITION_FAMILY.map(({ name }) => name),
    ...CAPTURE_FAMILY.map(({ name }) => name),
    FILE_SAFETY_PACKAGE.name,
    ENTITIES_PACKAGE.name,
    TIES_PACKAGE.name,
    TIME_PACKAGE.name,
    CALENDAR_PACKAGE.name,
    LOOKS_PACKAGE.name,
  ],
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Three projects: ann owns the first two, bo has joined the first and cy the second; the third is hidden, and sam's
 *  alone. ada administers, and sees the first two without having joined either. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
export const HUSH = id("PROJ-cccccccccccccccccccccccccc");
const OWNERS: Readonly<Record<string, string>> = { [TIPS]: "ann", [DUES]: "ann", [HUSH]: "sam" };
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
  sam: { projects: [HUSH], skeleton: [], administers: false },
  ada: { projects: [TIPS, DUES], skeleton: [], administers: true },
};
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  sam: session("sam"),
  ada: session("ada"),
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: TIPS } },
  },
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "ann" | "bo" | "cy" | "sam" | "ada" | "run" | "away" | "scheduler";

/** What an address answers: bytes with their type, and the size stated where a case has it state one; a status with
 *  none; where it redirects; nothing at all; or that the team's own browser is not there, or stops at it. */
export type Answers =
  | { readonly type: string; readonly body: Uint8Array | string; readonly states?: number }
  | { readonly status: number }
  | { readonly to: string }
  | "down"
  | "browser absent"
  | "browser stops"
  /** The bytes come so slowly that the team's own call ends before any part of them is kept. */
  | "never ends";

// ---- the world ----

export type Options = {
  /** Whether no slot is filled, as before the packages above are there. */
  readonly bare?: true;
  /** Whether the profiles give no words that a court's register is read by. */
  readonly courtless?: true;
  /** Whether the profiles give no words for a vote. */
  readonly voteless?: true;
  /** Whether no route takes a proposal's work to an assistant. */
  readonly routeless?: true;
  /** How many requests a minute the team sends one host. */
  readonly appetite?: number;
};
export type World = Awaited<ReturnType<typeof world>>;

export const viewOf = (options: Pick<Options, "voteless" | "courtless"> = {}): View => {
  const profile = get("oakland-alameda" as never);
  const made: Combination = combine(profile === null ? [] : [profile]);
  if (!made.ok) throw new Error("the profile does not combine");
  const vocabulary: Record<string, unknown> = { ...(made.view.vocabulary as object) };
  if (options.voteless === true) delete vocabulary.vote_values;
  if (options.courtless === true) delete vocabulary.register_words;
  return { ...made.view, vocabulary } as unknown as View;
};

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(START);
  const view = viewOf(options);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const aboveStore = bound(ABOVE);
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  const here = {
    /** Members who may not contribute, and those who left the team. */
    idle: new Set<string>(),
    left: new Set<string>(),
    /** The projects that are not active any more. */
    closed: new Set<string>(),
    /** The plans held, and which of their promises were met and when. */
    plans: new Map<string, PlanHeld>(),
    /** The members' standing questions. */
    questions: new Map<string, { member: string; until: string | null; ended: boolean }>(),
    /** The things another package offers to be marked, each with what changed of it. */
    things: new Map<string, Thing>(),
    serves: new Map<string, "objective_gap" | "aspiration">(),
    zone: "America/Los_Angeles" as string | null,
    hold: false as boolean | null,
    /** Whether the file scanner answers. */
    scanning: true,
  };
  value(registerHoldCheck(store, async () => here.hold));
  const credentials = value(
    startCredentials(
      bound(CREDENTIALS_PACKAGE),
      holdOf(CREDENTIALS_PACKAGE),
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
  value(registerQuestionCheck(credentials.root, async () => true));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => {
    const owner = OWNERS[project];
    return owner === undefined ? null : { owners: [actor(owner)], active: [actor(owner)] };
  };
  value(registerProjectReader(record, owners));
  // `slice/content` reads passages; every one named here is a whole document.
  value(registerPassageReader(record, () => ({ ok: true, within: "inside" })));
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
  const position = (ctx: CallContext, project: Id<string>) => {
    if (ctx.sight.projects === "all") return "uninvited" as const;
    if (!ctx.sight.projects.includes(project)) return null;
    if (OWNERS[project] === ctx.caller) return "owner" as const;
    return ctx.sight.administers ? ("uninvited" as const) : ("joined" as const);
  };
  const joined = (project: string, member: string): boolean =>
    member !== "ada" && ((SIGHTS[member]?.projects as readonly string[] | undefined)?.includes(project) ?? false);
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = corpus(ABOVE, [FINDING]);
  const jurisdiction = () => ({ view, conflicts: [] });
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
  if (options.routeless !== true)
    value(
      registerRoute(work, {
        route: "member",
        registered: () => undefined,
        take: async () => ({ ok: true, value: true }),
      }),
    );
  const meaning = (declaration: PackageDeclaration<"meaning">) =>
    value(bindRecordPackage(record, scopes.meaning, declaration, []));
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

  value(registerTimeHypothesisTest(time, () => false));
  const money = value(
    startMoney({
      store: bound(MONEY_PACKAGE),
      ops: holdOf(MONEY_PACKAGE),
      dimension: dimensionOf(MONEY_PACKAGE),
      record: meaning(MONEY_PACKAGE),
      scheduler: schedulerOf(MONEY_PACKAGE),
      work: value(bindWorkPackage(work, MONEY_PACKAGE.name, MONEY_WORK_KINDS as never)),
      entities,
      time,
      traverse,
      jurisdiction: jurisdiction as never,
      fiscalYear: () => null,
      contribute: () => false,
      clock,
    }),
  );
  value(registerMoneyHypothesisTest(money, () => false));
  const contracts = value(
    startContracts(
      bound(CONTRACTS_PACKAGE),
      holdOf(CONTRACTS_PACKAGE),
      value(bindRecordPackage(record, scopes.meaning, CONTRACTS_PACKAGE, [CONTRACT_BUNDLE])),
      dimensionOf(CONTRACTS_PACKAGE),
      entities,
      jurisdiction as never,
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
      work: value(bindWorkPackage(work, ORGANISATIONS_PACKAGE.name, ORGANISATIONS_WORK_KINDS as never)),
      entities,
      time,
      money,
      jurisdiction: jurisdiction as never,
      cover: () => null,
      clock,
    }),
  );
  value(registerLineReader(money, lineReader(organisations)));
  value(registerOrganisationsHypothesisTest(organisations, () => false));
  const { norms, bindings } = startNormsFamily({
    storeOf: bound,
    opsOf: holdOf,
    recordOf: (of, bundles) => value(bindRecordPackage(record, scopes.meaning, of, bundles)),
    dimensionOf,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction: jurisdiction as never,
    clock,
  });
  value(startPolicies(holdOf(POLICIES_PACKAGE), norms, jurisdiction as never, entities, sees));
  value(startStandards(holdOf(STANDARDS_PACKAGE), norms, bindings));
  value(openNorms(norms));
  const obligations = value(
    startObligations({
      store: bound(OBLIGATIONS_PACKAGE),
      ops: holdOf(OBLIGATIONS_PACKAGE),
      dimension: dimensionOf(OBLIGATIONS_PACKAGE),
      record: meaning(OBLIGATIONS_PACKAGE),
      scheduler: schedulerOf(OBLIGATIONS_PACKAGE),
      work: value(bindWorkPackage(work, OBLIGATIONS_PACKAGE.name, OBLIGATIONS_WORK_KINDS as never)),
      entities,
      time,
      calendar,
      money,
      organisations,
      norms,
      bindings,
      contracts,
      jurisdiction: jurisdiction as never,
      position,
      clock,
    }),
  );

  value(registerObligationsHypothesisTest(obligations, () => false));

  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  /** What each address answers now, as the team's browser is given it, and how often each was asked. */
  const pages = new Map<string, Answers>();
  const asked: string[] = [];
  /** What the web archive holds, each one copy of an address and when it was made. */
  const copies = new Map<string, { readonly text: string; readonly made: number }>();
  const fromArchive = (address: string) => {
    const index = /\/cdx\/search\/cdx\?.*url=([^&]*)/.exec(address);
    const original =
      index === null ? address.slice(address.indexOf("id_/") + 4) : `https://${decodeURIComponent(index[1] ?? "")}`;
    const copy = copies.get(original);
    const text = copy?.text;
    const made = new Date(copy?.made ?? 0);
    const answer = (body: string, headers: readonly { readonly name: string; readonly value: string }[]) => ({
      ok: true,
      status: 200,
      headers,
      body: new Response(body).body,
      at: at(clock.now()),
    });
    if (index !== null) {
      const stamp = made.toISOString().replace(/\D/g, "").slice(0, 14);
      const row = [stamp, original, "text/plain", "200", "A".repeat(32)];
      const rows = [
        ["timestamp", "original", "mimetype", "statuscode", "digest"],
        ...(text === undefined ? [] : [row]),
      ];
      return answer(JSON.stringify(text === undefined ? [] : rows), [
        { name: "content-type", value: "application/json" },
      ]);
    }
    if (text === undefined) return { ok: true, status: 404, headers: [], body: null, at: at(clock.now()) };
    return answer(text, [
      { name: "content-type", value: "text/plain" },
      { name: "memento-datetime", value: made.toUTCString() },
      { name: "link", value: `<${original}>; rel="original"` },
    ]);
  };
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      asked.push(address);
      if (address.startsWith("https://web.archive.org/")) return fromArchive(address);
      // A host that is down answers in neither scheme.
      const page = pages.get(address) ?? pages.get(address.replace(/^http:/, "https:")) ?? { status: 404 };
      if (page === "browser absent") return { ok: false, code: "browser-unreachable" };
      if (page === "browser stops") return { ok: false, code: "browser-stopped" };
      if (page === "down") return { ok: false, code: "unreachable" };
      const at_ = at(clock.now());
      if (page === "never ends") {
        const pull = (to: ReadableStreamDefaultController<Uint8Array>) => {
          clock.advance(5 * MINUTE);
          to.enqueue(bytesOf("x"));
        };
        const headers = [{ name: "content-type", value: "text/html" }];
        return { ok: true, status: 200, headers, body: new ReadableStream({ pull }, { highWaterMark: 0 }), at: at_ };
      }
      if ("to" in page)
        return { ok: true, status: 302, headers: [{ name: "location", value: page.to }], body: null, at: at_ };
      if ("status" in page) return { ok: true, status: page.status, headers: [], body: null, at: at_ };
      const body = typeof page.body === "string" ? bytesOf(page.body) : page.body;
      const headers = [
        { name: "content-type", value: page.type },
        ...(page.states === undefined ? [] : [{ name: "content-length", value: String(page.states) }]),
      ];
      return { ok: true, status: 200, headers, body: new Response(body).body, at: at_ };
    },
    // It stops at every page it is to show, so that none is rendered.
    visit: async () => ({ ok: false, code: "browser-stopped" }),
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
      settings: { appetitePerMinute: options.appetite ?? 60 },
      clock,
      randomness: {
        fill: (bytes: Uint8Array) => {
          randomness.fill(bytes);
          // Four bytes are a chance drawn, the first the greatest part of it: the gap after a request is then never so
          // short that a run of redirects spends the host's allowance.
          if (bytes.length === 4) bytes[0] = 128;
        },
      },
    }),
  );
  value(registerMandateReader(fetching, "run", () => null));
  value(registerActReader(provenance, "run", () => true));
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
  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const { keeping, capturing, gathering, reviewing, withholding, rawFiles } = startCaptureFamily({
    holds: (of) => ({
      store: of === CAPTURE_PACKAGE ? captureStore : bound(of),
      ops: holdOf(of),
      scheduler: schedulerOf(of),
    }),
    recordOf: (of, types) => (of === CAPTURE_PACKAGE ? captureRecord : corpus(of, types)),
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
    joined,
    owners,
    everyProject: () => [TIPS, DUES, HUSH] as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      OPERATIONS_PACKAGE.name,
      FOLLOWING_PACKAGE.name,
    ],
    resting: [FOLLOWING_PACKAGE.name],
    clock,
    randomness,
  });
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));

  /** What the scanner says of each file by its digest; of every other that it is clean. */
  const verdicts = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) =>
      here.scanning
        ? {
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
          }
        : { ok: false, code: "worker-unreachable", status: null },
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

  const { text, interpreting } = startAcquisitionFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never)),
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
  // `slice/find`'s index and `slice/content`'s listener stand in here as ones that keep nothing, since nothing is read
  // without them.
  const nothing = (): void => undefined;
  value(registerReadingListener(text, nothing));
  value(registerTextIndex(text, { take: nothing, drop: nothing, current: nothing }));

  const operations: OperationsStart = {
    store: bound(OPERATIONS_PACKAGE),
    ops: holdOf(OPERATIONS_PACKAGE),
    record: corpus(OPERATIONS_PACKAGE, OPERATIONS_BUNDLES),
    scheduler: schedulerOf(OPERATIONS_PACKAGE),
    work: value(bindWorkPackage(work, OPERATIONS_PACKAGE.name, [STANDING_WORK as never])),
    items: value(bindItemPackage(catalog, OPERATIONS_PACKAGE.name, [...OPERATIONS_ITEMS] as never)),
    fetching,
    capturing,
    gathering,
    reviewing,
    withholding,
    safety,
    text,
    interpreting,
    provenance,
    looks,
    contribute,
    position,
    owners: owners as never,
    custody: () => ({ administrators: [actor("ada")], founder: null }),
    activeMember,
    demandKnown: (kind) => kind === "official_contact",
    zone: () => here.zone,
    clock,
  };
  const operating = value(startOperations(operations));

  const start: FollowingStart = {
    store: bound(FOLLOWING_PACKAGE),
    ops: holdOf(FOLLOWING_PACKAGE),
    record: corpus(FOLLOWING_PACKAGE, [FOLLOW_BUNDLE]),
    scheduler: schedulerOf(FOLLOWING_PACKAGE),
    work: value(bindWorkPackage(work, FOLLOWING_PACKAGE.name, [FOLLOW_WORK as never])),
    items: value(bindItemPackage(catalog, FOLLOWING_PACKAGE.name, [...FOLLOWING_ITEMS] as never)),
    fetching,
    capturing,
    gathering,
    reviewing,
    withholding,
    safety,
    text,
    provenance,
    looks,
    operating,
    entities,
    time,
    calendar,
    norms,
    obligations,
    view: () => view,
    zone: () => here.zone,
    contribute,
    position,
    joined,
    owners: ((project: Id<string>) => {
      const held = owners(project);
      return held === null ? null : { ...held, active: held.active.filter((one) => activeMember(one)) };
    }) as never,
    activeProject: (project) => !here.closed.has(project),
    custody: () => ({ administrators: [actor("ada")], founder: null }),
    activeMember,
    demandKnown: (kind) => kind === "official_contact",
    clock,
    randomness,
  };
  const following: Following = value(startFollowing(start));
  value(registerRestingReader(withholding, FOLLOWING_PACKAGE.name, followsResting(following)));
  value(registerWatchedReader(reviewing, watchedReader(following)));
  if (options.bare !== true) {
    value(registerPlanReader(following, plansOf(here.plans)));
    value(registerStandingQuestions(following, questionsOf(here.questions)));
    value(registerMarkable(following, "thing", thingsOf(here.things)));
    value(registerFollowOrder(following, ({ followed }) => here.serves.get(followed) ?? null));
  }
  await startScheduler(scheduler);

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<T, string, { readonly [more: string]: unknown }>> {
    const answer = (await call(above, await as(who), op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer as never;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  };
  const refused = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<string> => {
    const answer = await ask(who, op, args);
    return answer.ok ? "accepted" : answer.code;
  };

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 60): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      if (alarm === null || alarm > clock.now()) return;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
  }
  /** Lets time pass, running what falls due on the way. */
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 400 && alarm !== null && alarm <= until; i += 1) {
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }

  /** Brings a file in as a member, unscanned yet, answering its document. */
  async function bring(
    who: CallerName,
    bytes: Uint8Array | string,
    given: Partial<FileStated> = {},
  ): Promise<Id<string>> {
    const body = typeof bytes === "string" ? bytesOf(bytes) : bytes;
    const { upload } = await done(who, beginUpload, stated(body, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < body.length; index += 1)
      await done(who, putUploadPart, {
        upload,
        index,
        bytes: body.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    return (await done(who, finishUpload, { upload })).document;
  }

  /** Has a member capture an address, which answers so, and answers the document, read. */
  async function fetched(who: CallerName, address: string, body: string, type = "text/plain"): Promise<Id<"INFO">> {
    pages.set(address, { type, body });
    const outcome = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: "declined",
      signIn: null,
    });
    if (outcome.outcome !== "captured" && outcome.outcome !== "already_held")
      assert.fail(`not captured: ${JSON.stringify(outcome)}`);
    await settle();
    return outcome.document;
  }

  return {
    fetched,
    pages,
    asked,
    /** Has the web archive hold a copy of an address, made at an instant: before anything a case fetches, unless said. */
    archive: (address: string, text: string, made = Date.UTC(2026, 3, 1)): void =>
      void copies.set(address, { text, made }),
    /** Has the alarm looked at as any request that reaches the copy does. */
    wake: async (): Promise<void> => void (await heal(scheduler)),
    catalog,
    state,
    store,
    above,
    aboveName: ABOVE.name,
    aboveStore,
    aboveRecord,
    clock,
    here,
    start,
    following,
    operating,
    organisations,
    norms,
    time,

    scheduler,
    provenance,
    ties,
    capturing,
    safety,
    looks,
    entities,
    verdicts,
    as,
    ask,
    done,
    refused,
    settle,
    pass,
    bring,
    /** A file brought in, scanned and read. */
    read: async (bytes: Uint8Array | string, given: Partial<FileStated> = {}, who: CallerName = "ann") => {
      const document = await bring(who, bytes, given);
      await settle();
      return document;
    },
    /** Limits a document to projects by the record alone: every way in keeps what was published open today, and what a
     *  limited one is told as does not rest on that. */
    limit: async (who: CallerName, document: string, restrictedTo: readonly Id<string>[]): Promise<void> => {
      const ctx = await as(who);
      const reason = "it was given in confidence";
      const asked = { bundles: [id(document)], restrictedTo, projects: [TIPS, DUES, HUSH], reason };
      const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
      value(transact(captureStore, by, (tx) => restrictBundles(captureRecord, tx, ctx, asked)));
    },
    /** What following puts before a caller, each producer having answered as its contract asks. */
    items: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers
        .filter(({ producer }) => producer.owner === FOLLOWING_PACKAGE.name)
        .flatMap((one) => (one.answered ? one.items : assert.fail(`${one.producer.name} failed with ${one.failure}`)));
    },
    /** Runs work in a transaction of a package above. */
    transact: <T>(run: (tx: Transaction) => T): T =>
      value(
        transact(
          aboveStore,
          { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("above") },
          (tx) => ({ ok: true as const, value: run(tx) }),
        ),
      ),
    /** Has the scanner find something in a file that was in use. */
    hold: async (capture: string): Promise<void> => {
      verdicts.set(capture, ["Eicar-Signature"]);
      await pass(WEEK + MINUTE);
      await settle();
    },
    /** A finding by a member that cites a document, limited to projects where asked. */
    finding: async (document: string, limitedTo: readonly Id<string>[] | null = null): Promise<Id<string>> => {
      const ctx = await as("ann");
      return value(
        transact(aboveStore, { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("ann") }, (tx) => {
          const landed = promote(aboveRecord, tx, ctx, {
            target: {
              create: "finding" as ObjectTypeName,
              year: 2026,
              slug: null,
              ...(limitedTo === null ? {} : { restrictedTo: limitedTo }),
            },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text: findingText(document), sha256: null }],
            resolves: [],
          } as never);
          if (!landed.ok) return { ok: false as const, code: landed.code };
          return { ok: true as const, value: (landed.value as { readonly bundle: Id<string> }).bundle };
        }),
      );
    },
    expunge: (document: string, ground: JsonValue = { ground: "unlawful_to_hold" }) =>
      done("ann", expungeDocument as never, { document, ground, reason: "it may not be held" } as never),
    /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
    atDoor: async (who: CallerName, op: string, args: unknown): Promise<string> => {
      const answer = await serve(ops, { op, args, credential: who, dryRun: undefined, target: undefined });
      return answer.ok ? "accepted" : answer.code;
    },
    sha256: (text: string) => String(sha256(bytesOf(text))),
    /** The next firing is due when; or nothing is. */
    alarm: () => (alarm === null ? null : at(alarm)),
    fire: () => fire(scheduler),
  };
}

const findingText = (document: string): string =>
  writeDocument(
    {
      id: "X-2026-0000",
      object_type: "finding",
      schema: "finding@1",
      title: "A finding",
      current_state: "draft",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "oakland-team",
      references: [{ kind: "cites", target: document, status: "confirmed", note: "rests on it" }],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Body\nText.\n",
  );

/** Every row of every table of following's, as text, for what must be nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("slice_following"))
      .map((name) => [name, w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()]),
  );

// ---- arguments ----

export const NOTHING = { question: null, project: null } as const;
export const FACT = { classification: "fact", criticality: "supporting" } as const;
export const FOR_TIPS = { question: null, project: TIPS } as const;

export const stated = (bytes: Uint8Array, given: Partial<FileStated> = {}): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
  ...given,
});
/** What a member says of a file that was published at an address. */
export const from = (address: string): Partial<FileStated> => ({
  arrival: { came: "given", from: "the city's site", where: { address } },
});

export const sha256Of = (bytes: Uint8Array): Sha256Hex => sha256(bytes);

export const SITE = "https://city.example.org";
/** A page that is only an application's shell. */
export const SHELL = `<!doctype html><html><head></head><body><div id="root"></div><script>${"window.app=1;".repeat(300)}</script></body></html>`;
/** A page of links, each an address with its words. */
export const linksPage = (...links: readonly (readonly [string, string])[]): string =>
  `<!doctype html><html><head><title>List</title></head><body><main><h1>Agendas of the council</h1><p>Every agenda and set of minutes the council has published, the newest first, with what each is.</p><ul>${links
    .map(([address, words]) => `<li><a href="${address}">${words}</a></li>`)
    .join("")}</ul></main></body></html>`;
export const paged = { after: null, limit: 50 } as const;
export const SETTINGS: FollowSettings = { every: "daily", page: "as_served", access: "open", archiveSave: "declined" };

// ---- what stands in for the packages above ----

export type PlanHeld = {
  readonly project: Id<string> | null;
  readonly matters: readonly Id<string>[];
  closed: Instant | null;
  /** When every promise the matters given rest on was met, or `null`. */
  met: (matters: readonly Id<string>[] | null) => Instant | null;
};

const plansOf = (held: ReadonlyMap<string, PlanHeld>): PlanReader => ({
  seen: (ctx, plan) => {
    const one = held.get(plan);
    if (one === undefined) return false;
    return one.project === null || ctx.sight.projects === "all" || ctx.sight.projects.includes(one.project);
  },
  standing: (plan) => {
    const one = held.get(plan);
    return one === undefined ? null : { project: one.project, matters: one.matters, closed: one.closed };
  },
  met: (plan, matters) => held.get(plan)?.met(matters) ?? null,
});

type QuestionHeld = { member: string; until: string | null; ended: boolean };

const questionsOf = (held: Map<string, QuestionHeld>): StandingQuestions => {
  const own = (ctx: CallContext, question: string): QuestionHeld | null => {
    const one = held.get(question);
    return one !== undefined && one.member === ctx.caller ? one : null;
  };
  const change = async (ctx: CallContext, question: string, to: Partial<QuestionHeld>) => {
    const one = own(ctx, question);
    if (one === null) return { ok: false as const, code: "question_unknown" as never };
    Object.assign(one, to);
    return { ok: true as const, value: true as const };
  };
  return {
    read: (ctx, question) => {
      const one = own(ctx, question);
      return one === null ? null : { member: actor(one.member), until: one.until, ended: one.ended };
    },
    keep: (ctx, question, until) => change(ctx, question, { until }),
    stop: (ctx, question) => change(ctx, question, { ended: true }),
  };
};

export type Thing = {
  readonly title: string | null;
  readonly changes: { at: Instant; what: MarkableChange }[];
};

const thingsOf = (held: ReadonlyMap<string, Thing>): MarkableReader => ({
  titled: (_ctx, thing) => {
    const one = held.get(thing);
    return one === undefined ? { ok: false, code: "item_unknown" } : { ok: true, value: one.title };
  },
  changes: (_ctx, thing) => held.get(thing)?.changes ?? [],
});

// ---- what the cases ask for ----

/** The whole of a document, as a passage of it. */
export const whole = (document: string) => ({ document, extent: { kind: "document", ref: "the whole document" } });
const UNSTATED = { stated: false } as const;

/** An entity of a kind, with an identifier in a space of the profiles' where one is given. */
export async function entity(
  w: World,
  kind: EntityKind,
  label: string,
  identifier: string | null = null,
): Promise<Id<string>> {
  const { entity: made } = await w.done("ann", createEntity, { kind, label, aliases: [] });
  if (identifier !== null)
    await w.done("ann", addIdentifier, {
      entity: made,
      space: kind,
      value: identifier,
      valid: null,
      basis: whole(await w.read(`${label} is number ${identifier} in the city's own system.`)),
    });
  return made;
}

/** Has a member follow a subject, daily unless asked otherwise, and answers the follow. */
export const following = async (
  w: World,
  who: CallerName,
  subject: FollowSubject,
  given: {
    readonly settings?: Partial<FollowSettings>;
    readonly project?: string | null;
    readonly until?: string;
  } = {},
) =>
  (
    await w.done(who, followSubject, {
      subject,
      settings: { ...SETTINGS, ...given.settings },
      project: given.project ?? null,
      until: given.until ?? null,
    })
  ).follow;

/** Has a member declare a policy whose text is a document. */
export const policy = async (
  w: World,
  document: string,
  over: Record<string, unknown> = {},
  who: CallerName = "ann",
): Promise<Norm> =>
  await w.done(who, declareNorm, {
    citation: "AI 4101",
    kind: "policy",
    issuer: { name: "City Administrator" },
    held: { state: "text", text: [whole(document)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: UNSTATED, end: UNSTATED },
    basis: null,
    supersedes: null,
    reason: "The city buys by it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
    ...over,
  } as never);

/** Has a member declare a duty of an office under a policy, triggered and due on days stated. */
export const duty = async (w: World, office: string, norm: string): Promise<Id<string>> => {
  const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
  const { obligation } = await w.done("ann", declareObligation, {
    fields: {
      modality: "duty",
      obligor: office,
      obligee: null,
      actingFor: null,
      performance: { act: "answer the auditor's report", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path: null },
      commitsTo: null,
      trigger: { kind: "date", date: on("2026-12-01") },
      due: { basis: "window", date: on("2027-01-15") },
      exceptions: [],
      enforcer: null,
      observers: [],
      matter: null,
      reported: [],
      delegation: null,
      reviews: null,
      focus: null,
    },
    clause: "Clause 3: answer within the days stated",
  } as never);
  return obligation;
};

/** The readings of something followed, oldest first. */
export const readings = async (w: World, followed: string, who: CallerName = "ann") =>
  [...(await w.done(who, followReadings, { followed, ...paged })).items].reverse();
/** The looks made at something followed, oldest first. */
export const looksAt = async (w: World, followed: string, who: CallerName = "ann") =>
  [...(await w.done(who, followLooks, { followed, reading: null, ...paged })).items].reverse();
/** What each look found, as one word, a change with how it was judged. */
export const found = async (w: World, followed: string): Promise<readonly string[]> =>
  (await looksAt(w, followed)).map(({ found: { found: word, ...more } }) =>
    "judged" in more ? `${word} ${more.judged}` : word,
  );
