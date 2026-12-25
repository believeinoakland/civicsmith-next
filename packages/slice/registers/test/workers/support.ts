// Helpers shared by the cases run in workerd: every package following depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; an internet and a scanner that answer as a case
// has it; a stand-in for the text index, without which nothing is read; and following started over them.
import assert from "node:assert/strict";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get, type View } from "@civicsmith/found-jurisdictions";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  releaseHold,
  standingHolds,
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
import { READING_WORK } from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { heldDocument, newerDocuments, registerWatchedReader } from "@civicsmith/intake-review";
import { registerRegisterFiles, registerTextIndex, textReader } from "@civicsmith/intake-text";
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
import { CONTENT_PACKAGE, OBSERVATION, registerRowPlaces, startContent } from "@civicsmith/slice-content";
import {
  followsResting,
  interestTurns,
  registerInterestSource,
  watchedReader,
} from "@civicsmith/slice-follow-readings";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  type FollowingStart,
  startFollowing,
} from "@civicsmith/slice-following";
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
import { openNorms } from "@civicsmith/substrate-norms";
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
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  ALERT_KEY,
  type AlertServiceName,
  importRegister,
  imports,
  interestSource,
  type ListedLimit,
  type ListedRegister,
  type ProjectFacts,
  planImport,
  REGISTER_WORK,
  REGISTERS_BUNDLES,
  REGISTERS_ITEMS,
  REGISTERS_PACKAGE,
  type RegisterImport,
  type RegisterStated,
  type Registers,
  type RegistersStart,
  type RowFilter,
  readImportAgain,
  registerInterestTurns,
  registerProjectFacts,
  registersResting,
  rowPlaces,
  searchRegisters,
  startRegisters,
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
    REGISTERS_PACKAGE.name,
    CONTENT_PACKAGE.name,
    FOLLOWING_PACKAGE.name,
    OPERATIONS_PACKAGE.name,
    ...NORMS_FAMILY.map(({ name }) => name),
    OBLIGATIONS_PACKAGE.name,
    ORGANISATIONS_PACKAGE.name,
    ACQUISITION_PACKAGE.name,
    ...CAPTURE_FAMILY.map(({ name }) => name),
    FILE_SAFETY_PACKAGE.name,
    ENTITIES_PACKAGE.name,
    TIES_PACKAGE.name,
    TIME_PACKAGE.name,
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

/** What an address answers: bytes with their type, and the size stated where a case has it state one or gives it a tag; a status with
 *  none; where it redirects; nothing at all; or that the team's own browser is not there, or stops at it. */
export type Answers =
  | {
      readonly type: string;
      readonly body: Uint8Array | string;
      readonly states?: number;
      /** The tag it is served under, by which a part of it is asked for; with none it is served only whole. */
      readonly etag?: string;
      readonly modified?: string;
      /** How many bytes come before the body breaks off. */
      readonly breaks?: number;
    }
  | { readonly status: number }
  | { readonly to: string }
  | "down"
  | "browser absent"
  | "browser stops";

// ---- the world ----

export type Options = {
  /** Whether no slot is filled, as before the packages above are there. */
  readonly bare?: true;
  /** Whether no route takes a proposal's work to an assistant. */
  readonly routeless?: true;
  /** Whether no key is set to seal secrets under. */
  readonly keyless?: true;
  /** How many requests a minute the team sends one host. */
  readonly appetite?: number;
  /** The profile the view is of. */
  readonly profile?: string;
};
export type World = Awaited<ReturnType<typeof world>>;

export const viewOf = ({ profile = "test-port-ellery" }: Options = {}): View => {
  const held = get(profile as never);
  const made: Combination = combine(held === null ? [] : [held]);
  if (!made.ok) throw new Error("the profile does not combine");
  return made.view;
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
    /** The registers and the limits the profiles give. */
    listed: [] as ListedRegister[],
    limits: [] as ListedLimit[],
    /** What each project is about. */
    facts: new Map<string, ProjectFacts | null>(),
    zone: "America/Los_Angeles" as string | null,
    /** What the active profiles say, as registers is given it. */
    view,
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
      options.keyless === true ? undefined : "a seal key of these cases only, long enough",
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
      contribute: () => false,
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
  const requests: {
    readonly address: string;
    readonly headers: readonly { readonly name: string; readonly value: string }[];
  }[] = [];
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
    send: async ({
      address,
      headers: sent = [],
    }: {
      readonly address: string;
      readonly headers?: readonly { readonly name: string; readonly value: string }[];
    }) => {
      requests.push({ address, headers: sent });
      asked.push(address);
      if (address.startsWith("https://web.archive.org/")) return fromArchive(address);
      // A host that is down answers in neither scheme.
      const page = pages.get(address) ?? pages.get(address.replace(/^http:/, "https:")) ?? { status: 404 };
      if (page === "browser absent") return { ok: false, code: "browser-unreachable" };
      if (page === "browser stops") return { ok: false, code: "browser-stopped" };
      if (page === "down") return { ok: false, code: "unreachable" };
      const at_ = at(clock.now());
      if ("to" in page)
        return { ok: true, status: 302, headers: [{ name: "location", value: page.to }], body: null, at: at_ };
      if ("status" in page) return { ok: true, status: page.status, headers: [], body: null, at: at_ };
      const body = typeof page.body === "string" ? bytesOf(page.body) : page.body;
      const header = (name: string) => sent.find((one) => one.name === name)?.value;
      const headers = [
        { name: "content-type", value: page.type },
        ...(page.etag === undefined ? [] : [{ name: "etag", value: page.etag }]),
        ...(page.modified === undefined ? [] : [{ name: "last-modified", value: page.modified }]),
      ];
      if (page.etag !== undefined && header("if-none-match") === page.etag)
        return { ok: true, status: 304, headers, body: null, at: at_ };
      const from = /^bytes=(\d+)-$/.exec(header("range") ?? "")?.[1];
      const isPart = page.etag !== undefined && from !== undefined && header("if-range") === page.etag;
      const begins = isPart ? Number(from) : 0;
      const given = piecesOf(body.subarray(begins), page.breaks ?? null);
      const states = page.states ?? (page.etag === undefined ? null : body.length - begins);
      const more = [
        ...(states === null ? [] : [{ name: "content-length", value: String(states) }]),
        ...(isPart ? [{ name: "content-range", value: `bytes ${begins}-${body.length - 1}/${body.length}` }] : []),
      ];
      return { ok: true, status: isPart ? 206 : 200, headers: [...headers, ...more], body: given, at: at_ };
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
  /** Whether the next use of this package's own files fails. */
  let fails: () => boolean = () => false;
  const bucket = timeless(env.FILES);
  const failable = new Proxy(bucket, {
    get: (target, name) => {
      const held = Reflect.get(target, name) as unknown;
      // Taking an upload up again asks the bucket nothing.
      if (typeof held !== "function" || name === "resumeMultipartUpload") return held;
      return async (...given: readonly unknown[]) => {
        if (fails()) throw new Error("the bucket is away");
        return Reflect.apply(held, target, given) as unknown;
      };
    },
  });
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
      ACQUISITION_PACKAGE.name,
      OPERATIONS_PACKAGE.name,
      FOLLOWING_PACKAGE.name,
      CONTENT_PACKAGE.name,
      REGISTERS_PACKAGE.name,
    ],
    resting: [FOLLOWING_PACKAGE.name, REGISTERS_PACKAGE.name],
    clock,
    randomness,
  });
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));

  /** What the scanner says of each file by its digest; of every other that it is clean. */
  const verdicts = new Map<string, readonly string[]>();
  let flagged = false;
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) =>
      here.scanning
        ? {
            ok: true,
            verdicts: targets.map(({ digest }): Verdict => {
              const findings = verdicts.get(digest) ?? (flagged ? ["Eicar-Signature"] : undefined);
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

  const acquisition: AcquisitionStart = {
    store: bound(ACQUISITION_PACKAGE),
    capturing,
    reviewing,
    withholding,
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
  // `slice/find`'s index stands in here as one that keeps nothing, since nothing is read without it.
  const nothing = (): void => undefined;
  value(registerTextIndex(acquiring, { take: nothing, drop: nothing, current: nothing }));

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
    acquiring,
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

  const followed: FollowingStart = {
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
    acquiring,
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
  const following = value(startFollowing(followed));
  value(registerRestingReader(withholding, FOLLOWING_PACKAGE.name, followsResting(following)));
  value(registerWatchedReader(reviewing, watchedReader(following)));
  const contents = value(
    startContent({
      store: bound(CONTENT_PACKAGE),
      derived: value(openFiles(bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
      capturing,
      reviewing,
      withholding,
      safety,
      acquiring,
      provenance,
      ops: holdOf(CONTENT_PACKAGE),
      record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
      scheduler: schedulerOf(CONTENT_PACKAGE),
      contribute,
      position,
      activeMember,
      owners: owners as never,
      ties,
      jurisdiction: jurisdiction as never,
      demandKnown: (kind: string) => kind === "official_contact",
      clock,
      randomness,
    }),
  );
  const derived = value(openFiles(failable, filesOf, "derived", REGISTERS_PACKAGE.name));
  const start: RegistersStart = {
    store: bound(REGISTERS_PACKAGE),
    derived,
    ops: holdOf(REGISTERS_PACKAGE),
    record: corpus(REGISTERS_PACKAGE, [...REGISTERS_BUNDLES]),
    scheduler: schedulerOf(REGISTERS_PACKAGE),
    work: value(bindWorkPackage(work, REGISTERS_PACKAGE.name, [REGISTER_WORK as never])),
    items: value(bindItemPackage(catalog, REGISTERS_PACKAGE.name, [...REGISTERS_ITEMS] as never)),
    secrets: value(bindSecretsPackage(credentials.sealed, REGISTERS_PACKAGE.name, [ALERT_KEY])),
    fetching,
    capturing,
    gathering,
    reviewing,
    withholding,
    safety,
    provenance,
    looks,
    operating,
    contents,
    following,
    entities,
    view: () => here.view,
    listed: () => ({ registers: here.listed, limits: here.limits }),
    zone: () => here.zone,
    contribute,
    position,
    joined,
    owners: followed.owners,
    activeProject: followed.activeProject,
    activeMember,
    demandKnown: (kind) => kind === "official_contact",
    clock,
    randomness,
  };
  const registers: Registers = value(startRegisters(start));
  value(registerRestingReader(withholding, REGISTERS_PACKAGE.name, registersResting(registers)));
  value(registerRowPlaces(contents, rowPlaces(registers)));
  value(registerRegisterFiles(acquiring, rowPlaces(registers).holds));
  if (options.bare !== true) {
    value(registerInterestSource(following, interestSource(registers)));
    value(registerInterestTurns(registers, interestTurns(following)));
    value(registerProjectFacts(registers, (_ctx, project) => here.facts.get(project) ?? null));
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
  const threw = (report: Awaited<ReturnType<typeof fire>>): void => {
    if (!mayThrow) assert.deepEqual(report.threw, []);
  };
  let mayThrow = false;
  async function settle(firings = 60): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      if (alarm === null || alarm > clock.now()) return;
      threw(await fire(scheduler));
    }
  }
  /** Lets time pass, running what falls due on the way. */
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 400 && alarm !== null && alarm <= until; i += 1) {
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      threw(await fire(scheduler));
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
    requests,
    registers,
    contents,
    derived,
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
    acquiring,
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
    /** The name the store keeps a table of this package's under. */
    table: (name: string): string =>
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
        .toArray()
        .map((one) => String(one.name))
        .find((one) => one.includes("slice_registers") && one.endsWith(`_${name}`)) ?? assert.fail(`no table ${name}`),
    /** Every row of every table there is, as text. */
    every: (): string =>
      JSON.stringify(
        state.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
          .toArray()
          .map(({ name }) => String(name))
          .filter((name) => !name.startsWith("_cf") && !name.startsWith("sqlite"))
          .map((name) => state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()),
      ),
    begin: async (plan_: string): Promise<string> => (await done("ann", importRegister, { plan: plan_ })).import.import,
    imports: async () =>
      (await done("ann", imports, { register: null, project: null, watched: false, ...paged })).items,
    refusedSearch: (who: CallerName, args: ArgsOf<typeof searchRegisters>) => refused(who, searchRegisters, args),
    planned: (given: Bringing) => ask("ann", planImport, askedOf(given)),
    /** How a document stands, as capture tells it. */
    held: (document: string) => done("ann", heldDocument, { document }),
    /** Every file kept for this team, as text. */
    files: async (): Promise<string> => {
      const { objects } = await env.FILES.list({ limit: 1000 });
      const all: string[] = [];
      for (const { key } of objects)
        if (key.includes(state.id.toString().toLowerCase()))
          all.push(new TextDecoder("latin1").decode(await (await env.FILES.get(key))?.arrayBuffer()));
      return all.join("\n");
    },
    /** Has the scanner find something in every file it is given, or in none. */
    flagAll: (is: boolean): void => {
      flagged = is;
    },
    /** Has two members release every file a scanner found something in. */
    release: async (): Promise<void> => {
      const { items } = await done("ann", standingHolds, { after: null, limit: 50 } as never);
      const reason = "It is a false alarm.";
      for (const { hold } of items as readonly { readonly hold: string }[]) {
        await done("ann", releaseHold, { hold, reason });
        await done("bo", releaseHold, { hold, reason });
      }
    },
    /** Has uses of this package's files fail as a case says. */
    failing: (when: () => boolean): void => {
      fails = when;
      mayThrow = true;
    },
    again: (id_: string, who: CallerName = "ann", document: string | null = null): Promise<RegisterImport> =>
      done(who, readImportAgain, {
        import: id_,
        from: document === null ? { at: "source" } : { at: "document", document },
      }),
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
    /** What registers and following put before a caller, each producer having answered as its contract asks. */
    items: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers
        .filter(
          ({ producer }) => producer.owner === REGISTERS_PACKAGE.name || producer.owner === FOLLOWING_PACKAGE.name,
        )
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

/** Every row of every table of registers', as text, for what must be nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("slice_registers"))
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
export const paged = { after: null, limit: 50 } as const;

/** A body's bytes in pieces, breaking off after so many where a case has it. */
function piecesOf(bytes: Uint8Array, breaks: number | null): ReadableStream<Uint8Array> {
  let at = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (breaks !== null && at >= breaks) return controller.error(new Error("the body broke off"));
      if (at >= bytes.length) return controller.close();
      const end = Math.min(bytes.length, at + 65_536, breaks === null || breaks <= at ? bytes.length : breaks);
      controller.enqueue(bytes.slice(at, end));
      at = end;
    },
  });
}

// ---- what the cases ask for ----

/** The whole of a document, as a passage of it. */
export const whole = (document: string) => ({ document, extent: { kind: "document", ref: "the whole document" } });

/** An entity of a kind, with an identifier in a space of the profiles' where one is given. */
export async function entity(
  w: World,
  kind: EntityKind,
  label: string,
  identifier: { readonly space: string; readonly value: string } | null = null,
): Promise<Id<string>> {
  const { entity: made } = await w.done("ann", createEntity, { kind, label, aliases: [] });
  if (identifier !== null)
    await w.done("ann", addIdentifier, { entity: made, ...identifier, valid: null, basis: null });
  return made;
}

export const ANY: RowFilter = {
  names: null,
  organizations: null,
  identifiers: null,
  amount: null,
  days: null,
  places: null,
  entryKinds: null,
};

// ---- a register, and bringing it in ----

export const FILINGS = "filings";
export const FILE_AT = "https://filings.example.gov/contributions.csv";
/** A register of contributions as the profiles list it, unless a case has it otherwise. */
export const listing = (over: Partial<ListedRegister> = {}): ListedRegister => ({
  key: FILINGS,
  kind: "campaign_finance",
  name: "Contributions to local committees",
  source: "Port Ellery Ethics Commission",
  address: "https://filings.example.gov/about",
  access: "open",
  basis: "The commission's open data page.",
  read: at(START - WEEK),
  files: [{ name: "contributions", address: FILE_AT, inside: null, bytes: null, rows: null }],
  form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } },
  columns: [
    { heading: "id", keeps: true, role: { holds: "identifier", is: "other", space: null } },
    { heading: "filer", keeps: true, role: { holds: "identifier", is: "filer", space: "person" } },
    { heading: "last", keeps: true, role: { holds: "name", part: { of: "giver", is: "family" } } },
    { heading: "first", keeps: true, role: { holds: "name", part: { of: "giver", is: "given" } } },
    { heading: "committee", keeps: true, role: { holds: "organization" } },
    { heading: "amount", keeps: true, role: { holds: "amount", currency: "USD" } },
    { heading: "date", keeps: true, role: { holds: "day", order: "month_day_year" } },
    { heading: "city", keeps: true, role: { holds: "place", is: "town" } },
    { heading: "memo", keeps: true, role: { holds: "words" } },
    { heading: "phone", keeps: false, why: "phone" },
  ],
  keyed: ["id"],
  limit: null,
  answers: [{ is: "filer", address: "https://filings.example.gov/filer/{value}" }],
  rowsFor: [],
  ...over,
});
export type Giving = {
  readonly id: number;
  readonly filer?: string;
  readonly last: string;
  readonly first?: string;
  readonly committee?: string;
  readonly amount: string;
  readonly date?: string;
  readonly city?: string;
  readonly memo?: string;
};
export const filed = (...rows: readonly Giving[]): string =>
  [
    "id,filer,last,first,committee,amount,date,city,memo,phone",
    ...rows.map((one) =>
      [
        one.id,
        one.filer ?? "",
        one.last,
        one.first ?? "",
        one.committee ?? "Friends of the Harbor",
        one.amount,
        one.date ?? "03/04/2025",
        one.city ?? "Port Ellery",
        one.memo ?? "",
        "510-555-0100",
      ]
        .map((cell) => (/[",]/.test(String(cell)) ? `"${String(cell).replaceAll('"', '""')}"` : String(cell)))
        .join(","),
    ),
  ].join("\r\n");
export const THREE: readonly Giving[] = [
  { id: 1, last: "Roe", first: "Jane", amount: "250.00", filer: "77" },
  { id: 2, last: "Poe", first: "Edgar", amount: "1,000", date: "05/06/2025", committee: "Dock Workers PAC" },
  { id: 3, last: "Róe", first: "Janet", amount: "50", date: "13/13/2025", city: "Elsewhere" },
];

/** Has the register served as it is now, under a tag of its own. */
export function serve_(w: World, text: string | Uint8Array, etag: string | null = '"1"', address = FILE_AT): void {
  w.pages.set(address, { type: "text/csv", body: text, ...(etag === null ? {} : { etag }) });
}

export type Bringing = {
  readonly register?: string;
  readonly parts?: readonly string[] | null;
  readonly filter?: Partial<RowFilter>;
  readonly document?: string;
  readonly project?: string | null;
  readonly by?: "estimate" | "count";
};
const askedOf = ({
  register = FILINGS,
  parts = null,
  filter = {},
  document,
  project = null,
  by = "estimate",
}: Bringing) =>
  ({
    register,
    parts,
    filter: { ...ANY, ...filter },
    from: document === undefined ? { at: "source" } : { at: "document", document },
    for: project === null ? "team" : { project },
    by,
  }) as Parameters<typeof planned>[0];
declare const planned: (args: ArgsOf<typeof planImport>) => void;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export const plan = (w: World, given: Bringing = {}, who: CallerName = "ann") =>
  w.done(who, planImport, askedOf(given));
export const notPlanned = (w: World, given: Bringing = {}, who: CallerName = "ann") =>
  w.ask(who, planImport, askedOf(given));
/** Brings a register in, and answers the import as its reading ended. */
export async function brought(w: World, given: Bringing = {}, who: CallerName = "ann"): Promise<RegisterImport> {
  const { plan: id_ } = await plan(w, given, who);
  const { import: made } = await w.done(who, importRegister, { plan: id_ });
  await w.settle();
  return importOf(w, made.import, who);
}
export const importOf = async (w: World, id_: string, who: CallerName = "ann"): Promise<RegisterImport> => {
  const { items } = await w.done(who, imports, { register: null, project: null, watched: false, ...paged });
  const found = items.find((one) => one.import === id_);
  return found ?? assert.fail("the import is not told");
};
export const search = (w: World, filter: Partial<RowFilter> = {}, over: object = {}, who: CallerName = "ann") =>
  w.done(who, searchRegisters, {
    registers: null,
    filter: { ...ANY, ...filter },
    standing: false,
    order: "as_filed",
    ...paged,
    ...over,
  });
/** The words of a cell of each row, by its heading. */
export const cellsOf = (
  rows: {
    readonly items: readonly {
      readonly latest: { readonly cells: readonly { readonly heading: string; readonly written: string | null }[] };
    }[];
  },
  heading: string,
) => rows.items.map(({ latest }) => latest.cells.find((cell) => cell.heading === heading)?.written ?? null);
export type { AlertServiceName, RegisterStated };

export const refusedCode = (answer: { readonly ok: boolean; readonly code?: string }): string =>
  answer.ok ? "accepted" : String(answer.code);
