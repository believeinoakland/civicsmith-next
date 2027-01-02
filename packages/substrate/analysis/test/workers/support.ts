// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with
// an intake package that owns captured documents and provenance beside it; the ops kernel with callers admitted through
// it; entities, traverse, the scheduler, work, time, money, contracts, organisations, the norms core (with test layers
// for laws and judgments), policies, obligations and datasets started over them as the composition root would; analysis
// started over them, its capture reader and spreadsheet worker fakes the cases change, its slots filled; and the test
// jurisdiction Port Ellery.
import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { type WriteTable, writeSpreadsheet } from "@civicsmith/found-formats";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { Position } from "@civicsmith/kernel-authority";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionsReader,
  dimensionsReader,
  type Grade,
} from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Heading,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  parseId,
  type Sha256Hex,
  sha256,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type ForeignCode,
  type Op,
  type PackageOps,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  cascade,
  createRecord,
  declareBundleType,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  heldAndVisible,
  type MechanicalOperation,
  type Promoted,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  readBundle,
  registerProjectReader,
  registerRestrictionJudge,
  registerTeamReader,
  registerUseReader,
  replaceOriginal,
  restrictBundles,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  type Scheduler,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  askHold,
  bindEveryScope,
  bindPackage,
  type Clock,
  type ExpungeGround,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, type WorkHold } from "@civicsmith/kernel-work";
import { CALENDAR_PACKAGE, registerLiveDeadlines, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import {
  bindingResolver,
  type CaptureReader,
  DATASETS_PACKAGE,
  type Datasets,
  declareTable,
  registerHypothesisTest as registerDatasetsHypothesisTest,
  rosterSource,
  startDatasets,
} from "@civicsmith/substrate-datasets";
import {
  addIdentifier,
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  type Money,
  type MoneyFactId,
  recordFact,
  registerBindingResolver,
  registerKeptReader,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import { registerCommitmentsReader } from "@civicsmith/substrate-norm-binding";
import {
  declareNorm,
  type KindRegistration,
  type LayerRegistration,
  type LimitReader,
  type Norm,
  type Norms,
  openNorms,
  registerLayer,
  registerLimitReader,
  takenBackBy,
} from "@civicsmith/substrate-norms";
import {
  commitmentsReader,
  declareObligation,
  linkUse,
  liveDeadlines,
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  type Obligations,
  occurrencesOf,
  registerHypothesisTest as registerObligationsHypothesisTest,
  registerOccurrenceEvidence,
  registerProceedingReader,
  startObligations,
} from "@civicsmith/substrate-obligations";
import { OFFICE_ACTS_PACKAGE, OFFICE_ACTS_WORK_KIND, startOfficeActs } from "@civicsmith/substrate-office-acts";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  type Organisations,
  registerHypothesisTest as registerOrganisationsHypothesisTest,
  registerRosterSource,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import type { People } from "@civicsmith/substrate-people";
import {
  POLICIES_PACKAGE,
  type Policies,
  registerTextOriginCheck,
  startPolicies,
} from "@civicsmith/substrate-policies";
import {
  attest,
  type Event,
  type EventId,
  eventOf,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  ANALYSIS_PACKAGE,
  type Analysis,
  type AnalysisStart,
  occurrenceEvidence,
  registerAccountTest,
  registerHypothesisTest,
  type SheetEngine,
  staleAgain,
  startAnalysis,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

/** Asserts a refusal's code, and nothing else. */
export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

/** A clock that stands still until a case moves it. */
export type TestClock = Clock & { set(epoch: number): void };

function testClock(start = Date.UTC(2026, 2, 9, 16, 0, 0, 0)): TestClock {
  let now = start;
  return {
    now: () => now,
    set(epoch) {
      now = epoch;
    },
  };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));

// ---- the jurisdiction ----

type Jurisdiction = ReturnType<Parameters<typeof startEntities>[3]>;

/** The zone Port Ellery's profile holds. */
export const ZONE = "America/Halifax";

/** The test profile Port Ellery, with a space of suppliers' numbers. */
export function portEllery(): Profile {
  const id = profileId("test-port-ellery");
  const held = id === null ? null : get(id);
  if (held === null) assert.fail("the test profile is held");
  const profile = structuredClone(held) as Profile & { spaces: Record<string, JsonValue> };
  profile.spaces.vendor = {
    label: "supplier number",
    forms: [
      {
        form: "V-######",
        pattern: { re: "V-?(\\d{1,6})" },
        normal: ["V-", { group: 1, unpad: true }],
        clean: { spaces: "remove", upper: true },
        basis: "TEST",
      },
    ],
  };
  return profile;
}

function jurisdiction(...profiles: Profile[]): Jurisdiction {
  const combined = combine(profiles);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

/** A rule of Port Ellery's deadlines counted in 28 calendar days, on no closures. */
export const RULE = "examiner_reply";
/** A status of Port Ellery's response vocabulary. */
export const STATUS = "in_hand";

// ---- callers ----

/** The project Ann sees and Bo does not; Ada owns it. */
export const PROJECT_A = "PRJ-2026-0001" as Id<string>;
/** Two projects of Ada's that neither Ann nor Bo is in. Bea is in the first of them, and Carl there and in project A. */
export const PROJECT_B = "PRJ-2026-0002" as Id<string>;
export const PROJECT_C = "PRJ-2026-0003" as Id<string>;
/** These and three more, two more than are told apart one by one. */
export const PROJECTS: readonly Id<string>[] = [
  ...[PROJECT_A, PROJECT_B, PROJECT_C],
  ...["PRJ-2026-0004", "PRJ-2026-0005", "PRJ-2026-0006"].map((one) => one as Id<string>),
];

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  bea: { caller: actor("bea"), class: "interface", actsFor: actor("bea"), session: "s-4" as SessionId },
  carl: { caller: actor("carl"), class: "interface", actsFor: actor("carl"), session: "s-5" as SessionId },
  ada: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  /** The assistant in a run that Ann started over her project, by the caller of its other runs. */
  inRun: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: PROJECT_A } },
  },
  /** The assistant by another caller. */
  another: { caller: actor("ai-2"), class: "assistant", actsFor: actor("ann"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  bea: { projects: [PROJECT_B], skeleton: [], administers: false },
  carl: { projects: [PROJECT_A, PROJECT_B], skeleton: [], administers: false },
  ada: { projects: "all", skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<
    "ann" | "bo" | "bea" | "carl" | "ada" | "sessionless" | "assistant" | "inRun" | "another" | "scheduler",
    CallContext
  >
>;

// ---- the test layers ----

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

const DOC = value(declareIdKind("DOC", "sequential", null, false));
/** The id kind of a member's own account, which this fake intake holds as `slice/content` would. */
const OBS = value(declareIdKind("OBS", "opaque", null, false));
const INTAKE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC, OBS],
  dependsOn: [PROVENANCE_PACKAGE.name],
};
const machine = { states: ["captured"], legacyStates: [], transitions: [], retired: [], lowest: "captured" };
const documentType = value(
  declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: [] as Heading[], machine }]),
);
const accountType = value(
  declareBundleType("observation" as ObjectTypeName, OBS, [{ version: 1, headings: [] as Heading[], machine }]),
);

/** A capture the fake reader holds: its bytes, the document it lies in, its capture grade, and the size it is said to
 *  be where that is not its bytes'. */
export type HeldCapture = {
  readonly bytes: Uint8Array;
  readonly document: string;
  readonly grade: Grade;
  readonly size?: number;
};

/** Fakes of what the composition root gives analysis, which a case changes. */
export type Fakes = {
  /** Ids the hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** The captures the reader answers, by their address, each to a call that may see its document. */
  readonly captures: Map<string, HeldCapture>;
  /** Extents (as JSON) the passage reader says are past the last page of their document, which has one. */
  readonly missingPassages: Set<string>;
  /** Extents (as JSON) of which the passage reader cannot tell. */
  readonly untoldPassages: Set<string>;
  /** Documents in use of which nothing can be cited yet. */
  readonly notCitable: Set<string>;
  /** Documents the use reader holds out of use. */
  readonly notInUse: Set<string>;
  /** Which places of a document lie in a text kept inside the team; none of one that isn't here. */
  readonly kept: Map<string, (place: Extent) => boolean>;
  /** Each caller's position in a project, by `caller project`; where none is given, whoever sees the project has joined
   *  it. */
  readonly positions: Map<string, Position>;
  /** Lines by which one body is part of another from 2000 through 2030, each read in a document, and the event that bounds
   *  one, with when that one was recorded. */
  readonly parts: {
    readonly line: string;
    readonly from: string;
    readonly of: string;
    readonly document: string;
    readonly until?: { readonly event: EventId; readonly at: Instant };
  }[];
  /** Projects that are discoverable, so open to a caller who does not see them in full. */
  readonly discoverable: Set<string>;
  /** What is found of a figure typed in, in the words cited for it: that it can't be told, until a case says otherwise. */
  figures: AnalysisStart["figures"];
  /** Whether the words cited for a target's limit have it, asked as its norm is declared: they do, where no case says
   *  otherwise. */
  limits: LimitReader;
};

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly analysis: Analysis;
  readonly datasets: Datasets;
  readonly obligations: Obligations;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly policies: Policies;
  readonly money: Money;
  readonly time: Time;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly scheduler: Scheduler;
  readonly intake: { readonly store: PackageStore; readonly hold: RecordHold };
  /** Purges one document. */
  readonly purged: (document: string) => Promise<void>;
  /** Puts another profile in the place of Port Ellery's, as one that has changed. */
  readonly reprofile: (profile: Profile) => void;
  readonly ctx: Contexts;
  readonly fakes: Fakes;
  /** What is done once, as the record next answers whether a document holds a passage, or a capture was next read. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which intake puts another file in the place of a document's. */
  readonly replaces: MechanicalOperation;
  /** Whether a litigation hold stands, whatever is asked of. */
  readonly litigation: { stands: boolean };
};

export type Options = {
  /** Changes the test profile before the world reads it. */
  readonly profile?: (profile: Profile) => Profile;
  /** Leaves the record's use reader or passage reader unfilled. */
  readonly useReader?: boolean;
  readonly passageReader?: boolean;
  /** Leaves the hypothesis test unfilled. */
  readonly hypothesisTest?: boolean;
  /** The spreadsheet worker given, or none. */
  readonly sheets?: SheetEngine | null;
  /** Runs once analysis has started, before any call, with its start. */
  readonly before?: (analysis: Analysis, start: AnalysisStart) => void;
  /** A package that stands on analysis, for its own tests: started with its holds once analysis has started. */
  readonly above?: {
    readonly of: PackageDeclaration<"meaning">;
    readonly kinds: readonly unknown[];
    readonly start: (holds: AboveHolds) => void;
  };
};

/** What a package that stands on analysis is started with. */
export type AboveHolds = Pick<
  AnalysisStart,
  "store" | "ops" | "record" | "scheduler" | "datasets" | "jurisdiction" | "captures" | "clock"
> & { readonly work: WorkHold; readonly analysis: Analysis };

/** Binds every package as the composition root would and starts analysis. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, randomness));
  const litigation: World["litigation"] = { stands: false };
  value(registerHoldCheck(store, async () => litigation.stands));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  value(registerProjectReader(kernel, (project) => (PROJECTS.includes(project) ? { owners: [actor("ada")] } : null)));
  const missingPassages = new Set<string>();
  const untoldPassages = new Set<string>();
  const notInUse = new Set<string>();
  const notCitable = new Set<string>();
  const meanwhile: World["meanwhile"] = { run: null };
  const waited = async () => {
    const { run } = meanwhile;
    meanwhile.run = null;
    await run?.();
  };
  if (options.passageReader !== false)
    value(
      registerPassageReader(kernel, async (passage) => {
        await waited();
        const extent = JSON.stringify(passage.extent);
        if (notCitable.has(passage.document)) return { citable: false, why: "not_citable_yet" };
        if (missingPassages.has(extent))
          return { ok: false, code: "extent_outside", field: "page", value: 1, figure: 1 };
        if (untoldPassages.has(extent))
          return { ok: true, within: "undetermined", level: "page_count", why: "not_held" };
        return { ok: true, within: "inside" };
      }),
    );
  // Of a person or an organisation only Ann is told what went, as who alone could see each document that was removed.
  value(registerWentReader(kernel, (who) => who.caller === actor("ann")));
  if (options.useReader !== false)
    value(
      registerUseReader(kernel, (document) =>
        notInUse.has(document) ? { use: "held", code: "no_verdict" as ForeignCode } : { use: "released" },
      ),
    );
  const ops = createOps<"credential_unknown", never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const found = typeof presented === "string" ? CALLERS[presented] : undefined;
      return found === undefined
        ? { ok: false as const, code: "credential_unknown" as const }
        : { ok: true as const, value: found };
    }),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerSightProducer(ops, (caller) => ({
      ok: true as const,
      value:
        caller.actsFor !== null && SIGHTS[caller.actsFor] !== undefined
          ? (SIGHTS[caller.actsFor] as Sight)
          : { projects: "all" as const, skeleton: [], administers: false },
    })),
  );
  const dimensions = createDimensions();
  const intakeStore = value(bindPackage(store, INTAKE));
  const intakeHold = value(bindRecordPackage(kernel, stores.corpus, INTAKE, [documentType, accountType]));
  const replaces = value(declareMechanicalOperation(intakeHold, "replace_file", ["last_updated"]));
  value(registerRestrictionJudge(intakeHold, "document" as ObjectTypeName, () => true));
  const provenance = value(
    startProvenance(
      value(bindPackage(store, PROVENANCE_PACKAGE)),
      value(bindRecordPackage(kernel, stores.corpus, PROVENANCE_PACKAGE, [])),
      value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
      clock,
    ),
  );
  let current = jurisdiction((options.profile ?? ((p: Profile) => p))(portEllery()));
  const sight = (ctx: CallContext, document: Id<string>) => heldAndVisible(intakeHold, ctx, document).ok;
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      () => current,
      sight,
      clock,
    ),
  );
  const reader = dimensionsReader(dimensions);
  const traverse = value(startTraverse(value(bindOpsPackage(ops, TRAVERSE_PACKAGE)), reader));
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      { get: async () => await state.storage.getAlarm(), set: async () => {}, remove: async () => {} },
      value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore,
      10_000,
    ),
  );
  const work = createWork(randomness);
  const time = value(
    startTime({
      store: value(bindPackage(store, TIME_PACKAGE)),
      ops: value(bindOpsPackage(ops, TIME_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, TIME_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, TIME_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: () => current,
      clock,
    }),
  );
  const calendar = value(
    startCalendar({
      store: value(bindPackage(store, CALENDAR_PACKAGE)),
      ops: value(bindOpsPackage(ops, CALENDAR_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, CALENDAR_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, CALENDAR_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, CALENDAR_PACKAGE)),
      entities,
      time,
      traverse,
      jurisdiction: () => current,
      clock,
    }),
  );
  value(registerTimeHypothesisTest(time, () => false));
  const money = value(
    startMoney({
      store: value(bindPackage(store, MONEY_PACKAGE)),
      ops: value(bindOpsPackage(ops, MONEY_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, MONEY_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, MONEY_PACKAGE, [])),
      work: value(bindWorkPackage(work, MONEY_PACKAGE.name, MONEY_WORK_KINDS as never)),
      entities,
      time,
      traverse,
      jurisdiction: () => current,
      fiscalYear: () => null,
      // No set here names a project.
      position: () => null,
      fence: () => "fenced",
      clock,
    }),
  );
  value(registerMoneyHypothesisTest(money, () => false));
  const contracts = value(
    startContracts(
      value(bindPackage(store, CONTRACTS_PACKAGE)),
      value(bindOpsPackage(ops, CONTRACTS_PACKAGE)),
      value(bindRecordPackage(kernel, stores.meaning, CONTRACTS_PACKAGE, [CONTRACT_BUNDLE])),
      value(bindDimensionPackage(dimensions, CONTRACTS_PACKAGE)),
      entities,
      () => current,
      clock,
    ),
  );
  const organisations = value(
    startOrganisations({
      store: value(bindPackage(store, ORGANISATIONS_PACKAGE)),
      ops: value(bindOpsPackage(ops, ORGANISATIONS_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, ORGANISATIONS_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, ORGANISATIONS_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, ORGANISATIONS_PACKAGE)),
      work: value(bindWorkPackage(work, ORGANISATIONS_PACKAGE.name, ORGANISATIONS_WORK_KINDS as never)),
      entities,
      time,
      money,
      jurisdiction: () => current,
      cover: () => null,
      randomness,
      clock,
    }),
  );
  value(registerLineReader(money, lineReader(organisations)));
  value(registerOrganisationsHypothesisTest(organisations, () => false));
  const parts: Fakes["parts"] = [];
  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => value(bindPackage(store, of)),
    opsOf: (of) => value(bindOpsPackage(ops, of)),
    recordOf: (of, bundles) => value(bindRecordPackage(kernel, stores.meaning, of, bundles)),
    dimensionOf: (of) => value(bindDimensionPackage(dimensions, of)),
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    takenBackBy: takenBackBy(time, reader),
    jurisdiction: () => current,
    partsOf: (ctx, body) => ({
      lines: parts
        .filter(({ from, document }) => from === body && sight(ctx, document as Id<string>))
        .map(({ line, of }) => ({
          line: line as Id<string>,
          of: of as EntityId,
          valid: { valid: { from: "2000-01-01", to: "2030-12-31", precision: "day", zone: "UTC" } },
          shownOn: null,
        })),
      removed: [],
    }),
    clock,
  });
  value(registerLayer(norms, LAW));
  value(registerLayer(norms, JUDGMENTS));
  const policies = value(
    startPolicies(value(bindOpsPackage(ops, POLICIES_PACKAGE)), norms, () => current, entities, sight),
  );
  for (const name of ["team_sending", "member_account"] as const)
    value(registerTextOriginCheck(policies, name, () => "body"));
  value(openNorms(norms));
  const fakes: Fakes = {
    hypotheses: new Set(),
    captures: new Map(),
    missingPassages,
    untoldPassages,
    notInUse,
    kept: new Map(),
    notCitable,
    positions: new Map(),
    parts,
    discoverable: new Set(),
    figures: async () => ({ amount: null, period: null }),
    limits: async () => true,
  };
  const sees = (ctx: CallContext, project: string) =>
    ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
  const position = (ctx: CallContext, project: string) =>
    fakes.positions.get(`${ctx.caller} ${project}`) ?? (sees(ctx, project) ? "joined" : null);
  const obligations = value(
    startObligations({
      store: value(bindPackage(store, OBLIGATIONS_PACKAGE)),
      ops: value(bindOpsPackage(ops, OBLIGATIONS_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, OBLIGATIONS_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, OBLIGATIONS_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, OBLIGATIONS_PACKAGE)),
      work: value(bindWorkPackage(work, OBLIGATIONS_PACKAGE.name, OBLIGATIONS_WORK_KINDS as never)),
      entities,
      time,
      calendar,
      money,
      organisations,
      norms,
      bindings,
      contracts,
      jurisdiction: () => current,
      position,
      clock,
    }),
  );
  value(registerObligationsHypothesisTest(obligations, () => false));
  value(registerProceedingReader(obligations, () => false));
  // As the contract has it: a capture not released is refused by the reader itself, and so is one over the bytes asked.
  const captures: CaptureReader = async (ctx, capture, maxBytes) => {
    const held = fakes.captures.get(capture);
    if (held === undefined || !sight(ctx, held.document as Id<string>)) return { ok: false, code: "capture_unknown" };
    const document = held.document as Id<string>;
    if (notInUse.has(document)) return { ok: false, code: "document_not_in_use", items: [document] };
    const size = held.size ?? held.bytes.byteLength;
    if (maxBytes > 0 && size > maxBytes) return { ok: false, code: "capture_over", size };
    const bytes = maxBytes === 0 ? new Uint8Array() : held.bytes;
    await waited();
    return { ok: true, value: { bytes, document, grade: held.grade } };
  };
  /** The assistant is given nothing at the places that `fakes.kept` has; every other caller is given all. */
  const keptFrom: AnalysisStart["keptFrom"] = (ctx) => (document) =>
    ctx.class === "assistant" ? (fakes.kept.get(document) ?? null) : null;
  const shared = {
    time,
    obligations,
    jurisdiction: () => current,
    position,
    fence: (ctx: CallContext, project: string) =>
      sees(ctx, project) || fakes.discoverable.has(project) ? ("open" as const) : ("fenced" as const),
    captures,
    clock,
  };
  const officeActs = value(
    startOfficeActs({
      store: value(bindPackage(store, OFFICE_ACTS_PACKAGE)),
      ops: value(bindOpsPackage(ops, OFFICE_ACTS_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, OFFICE_ACTS_PACKAGE, [])),
      work: value(bindWorkPackage(work, OFFICE_ACTS_PACKAGE.name, [OFFICE_ACTS_WORK_KIND as never])),
      obligations,
      time,
      readAs: (office) => office,
      clock,
    }),
  );
  const datasets = value(
    startDatasets({
      ...shared,
      keptFrom,
      store: value(bindPackage(store, DATASETS_PACKAGE)),
      ops: value(bindOpsPackage(ops, DATASETS_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, DATASETS_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, DATASETS_PACKAGE)),
      money,
      officeActs,
      entities,
      organisations,
      // Nobody is classed here by where they live, which alone asks it.
      people: Object.freeze({}) as People,
      randomness,
    }),
  );
  const start: AnalysisStart = {
    ...shared,
    store: value(bindPackage(store, ANALYSIS_PACKAGE)),
    ops: value(bindOpsPackage(ops, ANALYSIS_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, ANALYSIS_PACKAGE)),
    record: value(bindRecordPackage(kernel, stores.meaning, ANALYSIS_PACKAGE, [])),
    scheduler: value(bindSchedulerPackage(scheduler, ANALYSIS_PACKAGE)),
    datasets,
    money,
    norms,
    bindings,
    lineSeenBy: (line) => {
      const held = parts.find((one) => one.line === line);
      if (held === undefined) return null;
      const { document, until } = held;
      return { documents: [document as Id<string>], events: until ? [until.event] : [], at: until?.at ?? null };
    },
    policies,
    keptFrom,
    figures: (ctx, passage, stated) => fakes.figures(ctx, passage, stated),
    sheets: options.sheets ?? null,
  };
  const analysis = value(startAnalysis(start));
  const isHypothesis = (id: string) => fakes.hypotheses.has(id);
  value(registerDatasetsHypothesisTest(datasets, isHypothesis));
  if (options.hypothesisTest !== false) value(registerHypothesisTest(analysis, isHypothesis));
  value(registerAccountTest(analysis, (id) => parseId(OBS, id).ok));
  options.before?.(analysis, start);
  // Refused where the case has registered its own just now.
  registerLimitReader(norms, (ctx, passage, figure) => fakes.limits(ctx, passage, figure));
  const { above } = options;
  above?.start({
    store: value(bindPackage(store, above.of)),
    ops: value(bindOpsPackage(ops, above.of)),
    record: value(bindRecordPackage(kernel, stores.meaning, above.of, [])),
    scheduler: value(bindSchedulerPackage(scheduler, above.of)),
    work: value(bindWorkPackage(work, above.of.name, above.kinds as never)),
    ...{ datasets, analysis, jurisdiction: () => current, captures, clock },
  });
  value(registerBindingResolver(money, bindingResolver(datasets)));
  value(registerKeptReader(money, (ctx) => (document) => keptFrom(ctx)(document)));
  value(registerRosterSource(organisations, "datasets", rosterSource(datasets)));
  value(registerOccurrenceEvidence(obligations, "analysis", occurrenceEvidence(analysis), staleAgain(analysis)));
  value(registerCommitmentsReader(bindings, commitmentsReader(obligations)));
  value(registerLiveDeadlines(calendar, "obligations", liveDeadlines(obligations)));
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [
        ...(above === undefined ? [] : [above.of.name]),
        ANALYSIS_PACKAGE.name,
        DATASETS_PACKAGE.name,
        OBLIGATIONS_PACKAGE.name,
        ...NORMS_FAMILY.map(({ name }) => name),
        POLICIES_PACKAGE.name,
        ORGANISATIONS_PACKAGE.name,
        MONEY_PACKAGE.name,
        TIME_PACKAGE.name,
        ENTITIES_PACKAGE.name,
      ],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    bea: value(await admitCaller(ops, "bea")),
    carl: value(await admitCaller(ops, "carl")),
    ada: value(await admitCaller(ops, "ada")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    inRun: value(await admitCaller(ops, "inRun")),
    another: value(await admitCaller(ops, "another")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    clock,
    analysis,
    datasets,
    obligations,
    organisations,
    norms,
    policies,
    money,
    time,
    entities,
    caller,
    reader,
    scheduler,
    intake: { store: intakeStore, hold: intakeHold },
    purged: async (document) => {
      value(
        await purge(store, value(parseStoreName("ellery-team")), { form: "bundle", bundle: document as Id<string> }),
      );
    },
    reprofile: (profile: Profile) => {
      current = jurisdiction(profile);
    },
    ctx,
    fakes,
    meanwhile,
    replaces,
    litigation,
  };
}

/** Calls an op as the caller package, as the context given (Ann's by default), with arguments from outside. */
export function act<A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
  w: World,
  op: Op<A, T, C, N>,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
) {
  return call(w.caller, ctx, op, args as A);
}

/** Calls an authored op and answers what it wrote. */
export async function wrote<A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "authored">,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
): Promise<T> {
  return value(await act(w, op, args, ctx)).written;
}

/** Calls a look and answers what it read. */
export async function looked<A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "look" | "propose">,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
): Promise<T> {
  return value(await act(w, op, args, ctx)) as T;
}

/** Fires the scheduler once, as its alarm would, at the clock's instant. */
export const fireOnce = (w: World) => fire(w.scheduler);

/** Moves the clock on by the minutes given. */
export const later = (w: World, minutes: number) => w.clock.set(w.clock.now() + minutes * 60_000);

// ---- what the record holds ----

function documentText(author: string, cites: readonly string[], type: "document" | "observation"): string {
  return writeDocument(
    {
      id: "X-2026-0000",
      object_type: type,
      schema: `${type}@1`,
      title: "A capture",
      current_state: "captured",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: author,
      group: "ellery-team",
      references: cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "what it rests on" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

let captures = 0;

/** A captured document, held team-wide, or restricted to project A, or to the project named, where asked, written by the
 *  author given and citing what is given; answers its id. */
export const captured = (
  w: World,
  restricted: boolean | Id<string> = false,
  author = "tester",
  cites: readonly string[] = [],
): string => bundled(w, "document", restricted, author, cites);

/** A member's own account, held team-wide, whose words are a file of its own and no captured one; answers its id. */
export const account = (w: World, author = "ann"): string => bundled(w, "observation", false, author, []);

function bundled(
  w: World,
  type: "document" | "observation",
  restricted: boolean | Id<string>,
  author: string,
  cites: readonly string[],
): string {
  captures += 1;
  const digest: Sha256Hex = sha256(`capture ${captures} ${Math.random()}`);
  let made: Promoted | undefined;
  value(
    transact(
      w.intake.store,
      { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ada") },
      (t) => {
        const promoted = promote(w.intake.hold, t, w.ctx.ada, {
          target: {
            create: type as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(restricted === false ? {} : { restrictedTo: [restricted === true ? PROJECT_A : restricted] }),
          },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: documentText(author, cites, type), sha256: null },
            type === "document"
              ? { held: "large", path: "capture.bin", sha256: digest, bytes: 1000 }
              : { held: "inline", path: "account.md", text: "I stood there.", sha256: null },
          ],
          ...(type === "document" ? { capture: "capture.bin" } : {}),
          resolves: [],
        });
        if (!promoted.ok) return promoted;
        made = promoted.value as Promoted;
        return { ok: true as const, value: null };
      },
    ),
  );
  if (made === undefined) assert.fail("the document was made");
  return made.bundle;
}

/** Limits a document that the team holds to project A, as whoever received it in confidence does afterwards. */
export function limitedSince(w: World, document: string): void {
  const { hold: docs, store } = w.intake;
  value(
    transact(store, { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ada") }, (tx) =>
      restrictBundles(docs, tx, w.ctx.ada, {
        bundles: [document as Id<string>],
        restrictedTo: [PROJECT_A],
        projects: [PROJECT_A],
        reason: "It was given in confidence.",
      }),
    ),
  );
}

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expungeDocument(w: World, document: string, ground: ExpungeGround): Promise<void> {
  const bundle = document as Id<string>;
  const { hold: record, store } = w.intake;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: w.ctx.ada.caller };
  const base = value(readBundle(record, w.ctx.ada, bundle)).version;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(record, tx, w.ctx.ada, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(record, tx, w.ctx.ada, { bundle, versions: "every", ground, hold });
      }),
    ),
  );
}

/** Puts a copy of the bytes given in the place of a document's file, as follows the expunging of another document, and
 *  tells it: of its captures only the copy is held then, whose address is answered. */
export async function givesWay(
  w: World,
  document: string,
  follows: string,
  bytes: Uint8Array | string,
): Promise<string> {
  const bundle = document as Id<string>;
  const { hold: record, store } = w.intake;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ada") };
  const held = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
  const file = { held: "large", path: "copy.bin", sha256: sha256(held), bytes: held.byteLength } as const;
  const replacing = { bundle, follows: follows as Id<string>, file, operation: w.replaces };
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(replaceOriginal(record, tx, w.ctx.ada, { ...replacing, hold }));
        return cascade(record, tx, w.ctx.ada, { cause: "source_status", source: bundle });
      }),
    ),
  );
  for (const [address, one] of w.fakes.captures) if (one.document === document) w.fakes.captures.delete(address);
  w.fakes.captures.set(file.sha256, { bytes: held, document, grade: B });
  return file.sha256;
}

/** A passage of one page of the document, counted from zero. */
export const page = (document: string, n = 0): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;

/** A day in Port Ellery's zone. */
export const day = (value: string) => ({ value, precision: "day", zone: ZONE });

/** The year 2025 in Port Ellery's zone, as a calculation's period. */
export const YEAR = { value: "2025", precision: "edtf", zone: ZONE };

/** A capture grade. */
export const B: Grade = { scale: "capture", letter: "B" };

/** Holds a capture of the bytes given in a fresh document (restricted where asked), and answers its address. */
export function capture(w: World, bytes: Uint8Array | string, restricted = false, grade: Grade = B): string {
  const held = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
  const address = sha256(held);
  w.fakes.captures.set(address, { bytes: held, document: captured(w, restricted), grade });
  return address;
}

/** Draws, from a document held, the day it states it was issued on, for a finding that cites it; answers the dated
 *  fact. */
export async function issuedOn(w: World, document: string, on: string, restricted = false) {
  const [fact] = await wrote(w, recordDatedFacts, {
    document,
    requestedBy: captured(w, restricted, "tester", [document]),
    facts: [{ passage: page(document), kind: "issued", value: day(on), method: "reader", grade: "B" }],
  });
  return fact;
}

/** Holds a capture of the text given in a fresh document that states the day it was issued on; answers its address. */
export async function issued(w: World, text: string, on: string): Promise<string> {
  const address = capture(w, text);
  await issuedOn(w, w.fakes.captures.get(address)?.document ?? "", on);
  return address;
}

/** A spreadsheet's bytes, written by `found/formats` from the tables given. */
export function spreadsheet(tables: readonly WriteTable[]): Uint8Array {
  const written = writeSpreadsheet(tables, null);
  if (!written.ok) assert.fail(`the spreadsheet was refused: ${JSON.stringify(written)}`);
  return written.bytes;
}

/** A column as declared, each field overridable. */
export const column = (name: string, type = "string", over: Record<string, unknown> = {}) => ({
  name,
  type,
  role: null,
  resolves: null,
  unit: null,
  combinedMeasure: false,
  locale: null,
  ...over,
});

/** Declares a table as Ann from a CSV held as a fresh capture (or the capture given), its header and columns as
 *  given. */
export async function table(
  w: World,
  csv: string,
  columns: readonly Record<string, unknown>[],
  over: Record<string, unknown> = {},
  ctx: CallContext = w.ctx.ann,
) {
  return act(
    w,
    declareTable,
    {
      capture: over.capture ?? capture(w, csv),
      extent: { whole: "file" },
      columns,
      header: columns.map((one) => one.name),
      vintage: null,
      focus: null,
      ...over,
    },
    ctx,
  );
}

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind = "office", label = "Town Clerk"): Promise<EntityId> {
  return (await wrote(w, createEntity, { kind, label, aliases: [] })).entity;
}

/** Gives an entity an identifier in a space, valid throughout. */
export async function identifier(w: World, entity: string, space: string, number: string): Promise<void> {
  const valid = { valid: { from: "2000-01-01", to: "2099-12-31", precision: "day" } };
  value(await act(w, addIdentifier, { entity, space, value: number, valid, basis: null }));
}

/** Holds an event of the kind given, attested by Ann's testimony stating the date given. */
export async function event(w: World, kind: string, date: unknown, concerns: readonly string[] = []): Promise<Event> {
  return wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date } },
    where: null,
    concerns,
    within: null,
  });
}

/** Records a paid payment of the figure from the payer to the payee, read from a fresh document (restricted where
 *  asked); answers its id. */
export async function payment(
  w: World,
  payer: string,
  payee: string,
  figure = "$1,000.00",
  restricted = false,
  over: Record<string, unknown> = {},
  ctx: CallContext = w.ctx.ann,
): Promise<MoneyFactId> {
  const side = (entity: string) => ({
    stated: true,
    entity,
    fund: null,
    account: null,
    asWritten: null,
    identifier: null,
  });
  return (
    await wrote(
      w,
      recordFact,
      {
        figure,
        kind: "payment",
        phase: "actual",
        stage: "paid",
        adjusts: null,
        standing: null,
        basis: "cash",
        period: { period: day("2025-03-01"), fiscal: null },
        debtPart: null,
        payer: side(payer),
        payee: side(payee),
        balanceClass: null,
        buys: null,
        concerns: [],
        source: { passage: page(captured(w, restricted)) },
        method: "typed",
        inquiry: null,
        ...over,
      },
      ctx,
    )
  ).fact;
}

/** Declares a policy as Ann, held as the text of a fresh document (restricted where asked, and the policy with it),
 *  issued by the body given (or, with `owner`, by a named council and owned by the body) and carrying a target of the
 *  comparator and figure given, its period stated in force 2020 through 2030, any field of the declaration overridable;
 *  answers it. */
export async function targetPolicy(
  w: World,
  body: string,
  comparator = "at_least",
  figure: Record<string, unknown> = { value: "90", sign: "+", precision: "exact", unit: "percent" },
  owner = false,
  restricted = false,
  start?: unknown,
  over: Record<string, unknown> = {},
): Promise<Norm> {
  const doc = captured(w, restricted);
  const stated = (value: string) => ({ stated: true, date: day(value), cites: page(doc) });
  return wrote(w, declareNorm, {
    citation: "Harbour Service Pledge 2020",
    kind: "policy",
    issuer: owner ? { name: "Harbour Pledge Council" } : { entity: body },
    held: { state: "text", text: [page(doc, 0), page(doc, 1), page(doc, 2)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: start ?? stated("2020-01-01"), end: stated("2030-12-31") },
    basis: null,
    supersedes: null,
    reason: "The harbour pledges its service.",
    inquiry: null,
    restrictedTo: restricted ? [PROJECT_A] : null,
    detail: {
      family: null,
      forceSource: null,
      owner: owner ? { entity: body } : null,
      target: {
        metric: { words: "requests answered", cites: page(doc, 0) },
        threshold: { comparator, figure, cites: page(doc, 1) },
        period: { words: "each year", cites: page(doc, 2) },
        definition: { stated: false },
      },
    },
    ...over,
  });
}

/** Attests an event from a dated fact of a document, restricted where asked, stating the day given; answers the
 *  attestation's id, the dated fact's and the document. */
export async function attested(w: World, event: string, on: string, restricted = false) {
  const document = captured(w, restricted);
  const fact = await issuedOn(w, document, on, restricted);
  const before = value(eventOf(w.time, w.ctx.ann, event)).attestations.map((one) => one.id);
  const after = await wrote(w, attest, { event, attestation: { datedFact: fact?.id, passage: null } });
  const made = after.attestations.find((one) => !before.includes(one.id));
  if (made === undefined) assert.fail("the event was attested");
  return { attestation: made.id, fact: fact?.id, document };
}

/** An event only a hidden document states. */
export const hiddenEvent = (w: World, kind: string, on: string, concerns: readonly string[] = []): Promise<Event> =>
  statedEvent(w, captured(w, true), kind, on, concerns, true);

/** An event that the document given states, restricted where that is. */
export async function statedEvent(
  w: World,
  document: string,
  kind: string,
  on: string,
  concerns: readonly string[] = [],
  restricted = false,
): Promise<Event> {
  const fact = await issuedOn(w, document, on, restricted);
  return wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: fact?.id, passage: null },
    where: null,
    concerns,
    within: null,
  });
}

/** What sets an obligation of `declaredUnder` off, by the office given. */
type TriggerOf = (clerk: EntityId) => unknown;
const onDay: TriggerOf = () => ({ kind: "date", date: day("2026-02-02") });

/** An office with a power or a duty under an ordinance in force (or, where asked, under a policy restricted to project
 *  A); answers the office, the obligation and the document that holds the norm's text. */
async function declaredUnder(
  w: World,
  { modality, act, clause }: { readonly modality: "power" | "duty"; readonly act: string; readonly clause: string },
  restricted: boolean,
  trigger: TriggerOf,
): Promise<{ readonly clerk: EntityId; readonly obligation: string; readonly ordinance: string }> {
  const clerk = await entity(w);
  const doc = captured(w, restricted);
  const stated = (value: string) => ({ stated: true, date: day(value), cites: page(doc) });
  const n = await wrote(w, declareNorm, {
    citation: "P.E.B.L. § 12",
    kind: restricted ? "policy" : "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: [page(doc)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: stated("2020-01-01"), end: stated("2099-12-31") },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the town under it.",
    inquiry: null,
    restrictedTo: restricted ? [PROJECT_A] : null,
    detail: null,
  });
  const { obligation } = await wrote(w, declareObligation, {
    fields: {
      modality,
      obligor: clerk,
      obligee: null,
      actingFor: null,
      performance: { act, moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm: n.id, path: null },
      commitsTo: null,
      trigger: trigger(clerk),
      due: { basis: "rule", rule: RULE, office: null },
      exceptions: [],
      enforcer: null,
      observers: [],
      matter: null,
      reported: [],
      delegation: null,
      reviews: null,
      focus: null,
    },
    clause,
  });
  return { clerk, obligation, ordinance: doc };
}

/** An office holding a power (`declaredUnder`), and events of the kinds given, each a use of the power a member linked;
 *  answers the office, the events, the power and the document that holds the norm's text. */
export async function heldUses(
  w: World,
  kinds: readonly string[],
  restricted = false,
): Promise<{
  readonly clerk: EntityId;
  readonly events: readonly Event[];
  readonly power: string;
  readonly ordinance: string;
}> {
  const may = { modality: "power", act: "waive a fee", clause: "§ 12(1): may waive a fee" } as const;
  const { clerk, obligation: power, ordinance } = await declaredUnder(w, may, restricted, onDay);
  const events: Event[] = [];
  for (const [i, kind] of kinds.entries()) {
    const one = await event(w, kind, `2026-02-${String(10 + i).padStart(2, "0")}`, [clerk]);
    await wrote(w, linkUse, { obligation: power, event: one.id, linked: true, reason: "it cites § 12" });
    events.push(one);
  }
  return { clerk, events, power, ordinance };
}

/** An office with a duty (`declaredUnder`), which derives one occurrence, as a power does not. */
// canon:a1s848 — Power
export const heldDuty = (w: World, trigger = onDay) =>
  declaredUnder(w, { modality: "duty", act: "answer a request", clause: "§ 12(2): shall answer" }, false, trigger);

/** The one occurrence that a duty derives, by its key. */
export async function occurrenceOf(w: World, obligation: string): Promise<string> {
  const read = await looked(w, occurrencesOf, { obligation, asOf: "2026-03-09T16:00:00Z", from: null, to: null });
  const [one, ...more] = read.occurrences;
  if (one === undefined || more.length > 0) assert.fail("the duty derives one occurrence");
  return one.key;
}

/** Takes from every calculation held what its evaluation read, or another part, as one made before that was kept has it. */
export function forgetRead(state: DurableObjectState, part = "read"): void {
  const db = state.storage.sql;
  const [table] = db
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%analysis%\\_held\\_json' ESCAPE '\\'")
    .toArray();
  if (table === undefined) assert.fail("no table of what is held in runs is held");
  db.exec(`DELETE FROM "${table.name}" WHERE holder LIKE '% ${part}'`);
}

/** Takes from every calculation held what was chosen of its figures and told of them, as one made before that has it. */
export function forgetFigures(state: DurableObjectState): void {
  const db = state.storage.sql;
  const named = (like: string) => {
    const [table] = db.exec(`SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '${like}'`).toArray();
    if (table === undefined) assert.fail(`no table like ${like} is held`);
    return `"${table.name}"`;
  };
  db.exec(`UPDATE ${named("%analysis%calculation")} SET terms = json_remove(terms, '$.figures')`);
  const held = named("%analysis%held_json");
  db.exec(`UPDATE ${held} SET run = json_remove(run, '$.figures') WHERE holder LIKE '% results'`);
  db.exec(`UPDATE ${held} SET run = json_remove(run, '$.judged') WHERE holder LIKE '% read'`);
}

/** Makes of the last staling marked one of before whom it concerns was kept: named by its calculation. */
export function forgetReading(state: DurableObjectState): void {
  const db = state.storage.sql;
  const [table] = db
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%analysis%staled'")
    .toArray();
  if (table === undefined) assert.fail("no table of stalings is held");
  db.exec(
    `UPDATE "${table.name}" SET supersession = 'judged:' || calculation, reading = NULL WHERE seq = (SELECT max(seq) FROM "${table.name}")`,
  );
}

/** The spreadsheet with one of its parts changed, for what the writer cannot write: in place, at the same length, and
 *  the part's checksum with it. */
export function remade(bytes: Uint8Array, part: string, root: string, change: (text: string) => string): Uint8Array {
  const before = new TextDecoder("latin1").decode(bytes);
  const start = before.indexOf(`${part}<?xml`) + part.length;
  const end = before.indexOf(`</${root}>`, start) + `</${root}>`.length;
  const text = change(before.slice(start, end));
  assert.equal(text.length, end - start);
  const changed = new TextEncoder().encode(text);
  const out = bytes.slice();
  out.set(changed, start);
  const view = new DataView(out.buffer);
  view.setUint32(start - part.length - 16, crc32(changed), true);
  view.setUint32(before.lastIndexOf(part) - 30, crc32(changed), true);
  return out;
}

/** The spreadsheet with its first text that reads as an error made a true error cell, which the writer cannot write. */
export const erring = (bytes: Uint8Array): Uint8Array =>
  remade(bytes, "xl/worksheets/sheet1.xml", "worksheet", (sheet) =>
    sheet.replace(/ t="inlineStr"><is><t xml:space="preserve">(#[^<]*)<\/t><\/is>/, (whole, error: string) => {
      const [open, rest] = [' t="e"', `><v>${error}</v>`];
      return open.padEnd(whole.length - rest.length) + rest;
    }),
  );
