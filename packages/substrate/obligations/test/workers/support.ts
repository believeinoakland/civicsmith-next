// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with
// an intake package that owns captured documents and provenance beside it; the ops kernel with callers admitted through
// it; entities, traverse, the scheduler, work, time, money, organisations, contracts and the norms core (with test
// layers for laws, policies and judgments) started over them as the composition root would; obligations started over
// them, its slots filled with fakes of their exact types; and the test jurisdiction Port Ellery, with a reply rule of
// calendar days that rolls past no closure.

import assert from "node:assert/strict";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
import type { Position } from "@civicsmith/kernel-authority";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionHold,
  type DimensionsReader,
  dimensionsReader,
} from "@civicsmith/kernel-dimension";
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
import { type PassageReader, registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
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
  registerHoldCheck,
  type Store,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRunReads,
  type WorkKernel,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import { CALENDAR_PACKAGE, registerLiveDeadlines, startCalendar } from "@civicsmith/substrate-calendar";
import {
  type ClauseRef,
  CONTRACT_BUNDLE,
  CONTRACTS_PACKAGE,
  type Contracts,
  holdClause,
  holdTerms,
  recordContract,
  startContracts,
} from "@civicsmith/substrate-contracts";
import {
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
  type Phase,
  recordFact,
  registerBindingResolver,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  type Stage,
  startMoney,
} from "@civicsmith/substrate-money";
import { registerCommitmentsReader } from "@civicsmith/substrate-norm-binding";
import {
  declareNorm,
  holdPortion,
  type KindRegistration,
  type LayerHold,
  type LayerRegistration,
  type Norm,
  type Norms,
  openNorms,
  registerLayer,
  takenBackBy,
} from "@civicsmith/substrate-norms";
import {
  lineReader,
  linesConcerning,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  type Organisations,
  recordLine,
  registerHypothesisTest as registerOrganisationsHypothesisTest,
  setSector,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import {
  type DatedFactId,
  type DayReader,
  type Event,
  holdEvent,
  recordDatedFacts,
  registerDayReader as registerTimeDayReader,
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  commitmentsReader,
  declareObligation,
  liveDeadlines,
  type MeasuredEvidence,
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  type ObligationId,
  type Obligations,
  type ObligationsStart,
  registerHypothesisTest,
  registerOccurrenceEvidence,
  registerProceedingReader,
  registerTriggerSource,
  startObligations,
  type TriggerItem,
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

/** The test profile Port Ellery, with a second contracts source whose body the profile marks as publishing no
 *  contract numbers. */
export function portEllery(): Profile {
  const id = profileId("test-port-ellery");
  const held = id === null ? null : get(id);
  if (held === null) assert.fail("the test profile is held");
  const profile = structuredClone(held);
  (profile.standard_sources as JsonValue[]).push({
    source: "Ellery Water Board agreements",
    kind: "contract",
    issuer: "Ellery Water Board",
    level: "city",
    key: "water-board",
    cite: { re: "\\bEllery\\s+Water\\s+Board\\s+agreement\\b", flags: "i" },
    publication: { published: false, basis: "TEST" },
    basis: "TEST",
  });
  return profile;
}

export function jurisdiction(...profiles: Profile[]): Jurisdiction {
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
/** Another, which neither sees. */
export const PROJECT_B = "PRJ-2026-0008" as Id<string>;
/** Three between these two, by their ids. */
export const PROJECTS_BETWEEN = ["PRJ-2026-0002", "PRJ-2026-0003", "PRJ-2026-0004"].map((id) => id as Id<string>);

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  ada: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  /** The assistant in a run that Ann started over her project. */
  inRun: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: PROJECT_A } },
  },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  ada: { projects: "all", skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<"ann" | "bo" | "ada" | "sessionless" | "assistant" | "inRun" | "scheduler", CallContext>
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
  roles: (["amends", "repeals"] as const).map((role) => ({ role, from: null, to: null })),
  own: [],
  detail: {},
};
const POLICIES: LayerRegistration = {
  layer: pkg("substrate-policies"),
  kinds: [kind("policy", { restrictable: true }), kind("commitment", { restrictable: true })],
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
const INTAKE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [PROVENANCE_PACKAGE.name],
};
const machine = { states: ["captured"], legacyStates: [], transitions: [], retired: [], lowest: "captured" };
const documentType = value(
  declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: [] as Heading[], machine }]),
);

/** Fakes of what fills obligations' slots, which a case changes. */
export type Fakes = {
  /** Ids the hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** Proceedings the proceeding reader finds, each with the actors who may see it (all where empty). */
  readonly proceedings: Map<string, readonly string[]>;
  /** What the trigger source `requests` holds, answered by the window or by the one reference asked, or a refusal
   *  code. */
  requests: readonly TriggerItem[] | string;
  /** What the evidence source `analysis` answers, by occurrence key, or for the sight that asks, or a refusal code. */
  evidence:
    | ReadonlyMap<string, readonly MeasuredEvidence[]>
    | ((ctx: CallContext, occurrence: string) => readonly MeasuredEvidence[])
    | string;
  /** What the evidence source `analysis` does as it is asked anew by what a calculation is stale. */
  again: (calculation: string) => void;
  /** Callers to whom the trigger source and the evidence source answer nothing, as a project's material they may not
   *  see. */
  readonly withheldFrom: Set<string>;
  /** Each caller's position in a project, by `caller project`; where none is given, whoever sees it has joined it. */
  readonly positions: Map<string, Position>;
  /** The passage that each table was read from, by its key; none is named of any other. */
  readonly tables: Map<string, CitedPassage>;
  /** The project outside which the binding of a table is answered to nobody, by the table's key. */
  readonly boundIn: Map<string, Id<string>>;
  /** Since when a call could read a table, by what it sees, by the table's key; before all else of any other. */
  readonly readSince: Map<string, (sight: Sight) => Instant>;
  /** Documents the use reader holds out of use. */
  readonly notInUse: Set<string>;
  /** What the passage reader answers of a document's passages; `true` where none is given. */
  readonly holds: Map<string, boolean | null>;
  /** What the jurisdiction in force holds; a case replaces it as the team's profiles would change. */
  jurisdiction: Jurisdiction;
};

/** Makes holds for obligations in kernels where it has registered nothing yet. */
export type Fresh = { readonly record: () => RecordHold; readonly dimension: () => DimensionHold };

/** Everything a case starts from. */
export type World = {
  readonly store: Store;
  readonly clock: TestClock;
  readonly obligations: Obligations;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly contracts: Contracts;
  readonly money: Money;
  readonly time: Time;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly scheduler: Scheduler;
  readonly intake: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  readonly fakes: Fakes;
  /** What is done once, while the record next answers whether a document holds a passage. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which intake puts another file in the place of a document's. */
  readonly replaces: MechanicalOperation;
  /** Whether a litigation hold stands, whatever is asked of. */
  readonly litigation: { stands: boolean };
  /** The policies layer's hold, which writes an override. */
  readonly policies: LayerHold;
  /** The laws layer's hold, which writes an amendment or a repeal. */
  readonly laws: LayerHold;
  readonly work: WorkKernel;
  /** Who may see all that a run had read by an instant. */
  readonly reads: { seen: RunReads["seen"] };
};

export type Options = {
  /** Changes the test profile before the world reads it. */
  readonly profile?: (profile: Profile) => Profile;
  /** Leaves these slots unfilled, the first two the record's. */
  readonly useReader?: boolean;
  readonly passageReader?: boolean;
  readonly hypothesisTest?: boolean;
  readonly proceedingReader?: boolean;
  readonly triggerSource?: boolean;
  readonly evidence?: boolean;
  /** Whether norms read what a body is part of by the lines held, as in the product; else no body is part of another. */
  readonly parts?: boolean;
  /** Whether a passage gives the day of a dated fact; nothing tells it where none is given. */
  readonly days?: DayReader;
  /** Runs once obligations has started, before any call, with what makes a fresh record hold and a fresh dimension
   *  hold for obligations, in which it has registered nothing. */
  readonly before?: (obligations: Obligations, start: ObligationsStart, fresh: Fresh) => void;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would and starts obligations. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, randomness));
  const litigation = { stands: false };
  value(registerHoldCheck(store, async () => litigation.stands));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  value(
    registerProjectReader(kernel, (project) =>
      [PROJECT_A, ...PROJECTS_BETWEEN, PROJECT_B].includes(project) ? { owners: [actor("ada")] } : null,
    ),
  );
  const notInUse = new Set<string>();
  const holds = new Map<string, boolean | null>();
  const meanwhile: World["meanwhile"] = { run: null };
  if (options.passageReader !== false)
    value(
      registerPassageReader(kernel, async ({ document }) => {
        const { run } = meanwhile;
        meanwhile.run = null;
        await run?.();
        const held = holds.get(document);
        return boundsOf(held === undefined ? true : held);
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
  const intakeHold = value(bindRecordPackage(kernel, stores.corpus, INTAKE, [documentType]));
  value(registerRestrictionJudge(intakeHold, "document" as ObjectTypeName, () => true));
  const replaces = value(declareMechanicalOperation(intakeHold, "replace_file", ["last_updated"]));
  const provenance = value(
    startProvenance(
      value(bindPackage(store, PROVENANCE_PACKAGE)),
      value(bindRecordPackage(kernel, stores.corpus, PROVENANCE_PACKAGE, [])),
      value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
      clock,
    ),
  );
  const current = jurisdiction((options.profile ?? ((p: Profile) => p))(portEllery()));
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      () => current,
      (ctx, document) => heldAndVisible(intakeHold, ctx, document).ok,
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
  // Any call may see all that a run had read, or it would be told no word of a machine's; a case says otherwise.
  const reads: World["reads"] = { seen: () => () => true };
  value(registerRunReads(work, { seen: (ctx) => reads.seen(ctx) }));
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
  if (options.days !== undefined) value(registerTimeDayReader(time, options.days));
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
  // Every binding is one Ann adopted, and names no document its table is from but where a case says one.
  const tables: Fakes["tables"] = new Map();
  const boundIn: Fakes["boundIn"] = new Map();
  const readSince: Fakes["readSince"] = new Map();
  value(
    registerBindingResolver(money, ({ sight }, table, binding) => {
      const within = boundIn.get(table);
      if (within !== undefined && sight.projects !== "all" && !sight.projects.includes(within))
        return { ok: false, code: "binding_unknown" as ForeignCode };
      const at = readSince.get(table)?.(sight) ?? ("2026-01-01T00:00:00.000Z" as Instant);
      const by = { adoptedBy: actor("ann"), at };
      const passage = tables.get(table);
      return { ok: true, value: { binding, table, ...(passage && { passage }), ...by } };
    }),
  );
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
    ...(options.parts === true && {
      partsOf: (ctx, body) => ({
        lines: value(linesConcerning(organisations, ctx, body, ["part_of"], "from", null, 1000)).lines.flatMap(
          ({ id, to, valid }) => ("entity" in to ? [{ line: id, of: to.entity, valid, shownOn: null }] : []),
        ),
        removed: [],
      }),
    }),
    jurisdiction: () => current,
    clock,
  });
  const laws = value(registerLayer(norms, LAW));
  const policies = value(registerLayer(norms, POLICIES));
  value(registerLayer(norms, JUDGMENTS));
  value(openNorms(norms));
  const start: ObligationsStart = {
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
    jurisdiction: () => fakes.jurisdiction,
    position: (ctx, project) =>
      fakes.positions.get(`${ctx.caller} ${project}`) ??
      (ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project) ? "joined" : null),
    clock,
  };
  const obligations = value(startObligations(start));
  const fakes: Fakes = {
    hypotheses: new Set(),
    proceedings: new Map(),
    positions: new Map(),
    requests: [],
    evidence: new Map(),
    again: () => undefined,
    tables,
    boundIn,
    readSince,
    withheldFrom: new Set(),
    notInUse,
    holds,
    jurisdiction: current,
  };
  if (options.hypothesisTest !== false) value(registerHypothesisTest(obligations, (id) => fakes.hypotheses.has(id)));
  if (options.proceedingReader !== false)
    value(
      registerProceedingReader(obligations, (ctx, proceeding) => {
        const seenBy = fakes.proceedings.get(proceeding);
        return seenBy !== undefined && (seenBy.length === 0 || seenBy.includes(ctx.caller));
      }),
    );
  if (options.triggerSource !== false)
    value(
      registerTriggerSource(obligations, "requests", (ctx, ask) => {
        if (typeof fakes.requests === "string") return { ok: false, code: fakes.requests as ForeignCode };
        if (fakes.withheldFrom.has(ctx.caller)) return { ok: true, value: [] };
        const asked = ({ ref, when }: TriggerItem) =>
          ask.ref === null ? when === null || (when.value >= ask.from && when.value <= ask.to) : ref === ask.ref;
        return { ok: true, value: fakes.requests.filter(asked) };
      }),
    );
  if (options.evidence !== false)
    value(
      registerOccurrenceEvidence(
        obligations,
        "analysis",
        (ctx, ask) =>
          typeof fakes.evidence === "string"
            ? { ok: false, code: fakes.evidence as ForeignCode }
            : {
                ok: true,
                value: {
                  evidence:
                    ask.occurrence === null || fakes.withheldFrom.has(ctx.caller)
                      ? []
                      : typeof fakes.evidence === "function"
                        ? fakes.evidence(ctx, ask.occurrence)
                        : (fakes.evidence.get(ask.occurrence) ?? []),
                  removed: [],
                },
              },
        (_, calculation) => fakes.again(calculation),
      ),
    );
  const fresh: Fresh = {
    record: () => value(bindRecordPackage(createRecord(clock, randomness), stores.meaning, OBLIGATIONS_PACKAGE, [])),
    dimension: () => value(bindDimensionPackage(createDimensions(), OBLIGATIONS_PACKAGE)),
  };
  options.before?.(obligations, start, fresh);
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
        OBLIGATIONS_PACKAGE.name,
        ...NORMS_FAMILY.map(({ name }) => name),
        CONTRACTS_PACKAGE.name,
        ORGANISATIONS_PACKAGE.name,
        MONEY_PACKAGE.name,
        TIME_PACKAGE.name,
        CALENDAR_PACKAGE.name,
        ENTITIES_PACKAGE.name,
      ],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    ada: value(await admitCaller(ops, "ada")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    inRun: value(await admitCaller(ops, "inRun")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    store,
    clock,
    obligations,
    organisations,
    norms,
    contracts,
    money,
    time,
    entities,
    caller,
    reader,
    scheduler,
    intake: { store: intakeStore, hold: intakeHold },
    ctx,
    fakes,
    meanwhile,
    replaces,
    litigation,
    policies,
    laws,
    work,
    reads,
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

/** Fires the scheduler as its alarm would until nothing is due at the clock's instant, each firing a wake of its own, and
 *  answers how many it took. */
export async function firePass(w: World): Promise<number> {
  for (let fired = 1; fired <= 50; fired++) {
    const { next } = await fireOnce(w);
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (next === null || Date.parse(next) > w.clock.now()) return fired;
  }
  assert.fail("the consumers never came to an end");
}

/** Sets the clock to an instant written `YYYY-MM-DDTHH:MM:SSZ`. */
export const at = (w: World, instant: string) => w.clock.set(Date.parse(instant));

/** Makes the days held for an event other than its attestations give, as a purge of the document stating it does until
 *  the rebuild has run. Answers what puts it back. */
export function staleWhen(state: DurableObjectState, event: string): () => void {
  const db = state.storage.sql;
  const named = "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%time%\\_event\\_when' ESCAPE '\\'";
  const [table] = db.exec(named).toArray();
  if (table === undefined) assert.fail("no table of whens is held");
  const [held] = db.exec(`SELECT days FROM "${table.name}" WHERE event = ?`, event).toArray();
  const set = (days: unknown) => db.exec(`UPDATE "${table.name}" SET days = ? WHERE event = ?`, days, event);
  set("[]");
  return () => void set(held?.days);
}

// ---- what the record holds ----

function documentText(type: string, cites: readonly string[] = []): string {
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
      produced_by: "tester",
      group: "ellery-team",
      references: cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

let captures = 0;

/** A captured document, held team-wide, or restricted to project A where asked, citing the bundles given; answers its
 *  id. */
export function captured(w: World, restricted: boolean | Id<string> = false, cites: readonly string[] = []): string {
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
            create: "document" as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(restricted === false ? {} : { restrictedTo: [restricted === true ? PROJECT_A : restricted] }),
          },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: documentText("document", cites), sha256: null },
            { held: "large", path: "capture.bin", sha256: digest, bytes: 1000 },
          ],
          capture: "capture.bin",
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

/** Limits documents that the team holds to project A, or the one given, as whoever received them in confidence does
 *  afterwards. */
export function limitedSince(w: World, documents: readonly string[], to = PROJECT_A): void {
  const { hold: docs, store } = w.intake;
  value(
    transact(store, { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ada") }, (tx) =>
      restrictBundles(docs, tx, w.ctx.ada, {
        bundles: documents as readonly Id<string>[],
        restrictedTo: [to],
        projects: [to],
        reason: "It was given in confidence.",
      }),
    ),
  );
}

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expunged(w: World, document: string, ground: ExpungeGround): Promise<void> {
  const bundle = document as Id<string>;
  const { hold: docs, store } = w.intake;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ada") };
  const base = value(readBundle(docs, w.ctx.ada, bundle)).version;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(docs, tx, w.ctx.ada, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(docs, tx, w.ctx.ada, { bundle, versions: "every", ground, hold });
      }),
    ),
  );
}

/** Puts a copy in the place of a document's file, as follows the expunging of another document, and tells it. */
export async function givesWay(w: World, document: string, follows: string): Promise<void> {
  const bundle = document as Id<string>;
  const { hold: docs, store } = w.intake;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ada") };
  captures += 1;
  const file = { held: "large", path: "copy.bin", sha256: sha256(`copy ${captures}`), bytes: 900 } as const;
  const replacing = { bundle, follows: follows as Id<string>, file, operation: w.replaces };
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(replaceOriginal(docs, tx, w.ctx.ada, { ...replacing, hold }));
        return cascade(docs, tx, w.ctx.ada, { cause: "source_status", source: bundle });
      }),
    ),
  );
}

/** A passage of one page of the document, counted from zero. */
export const page = (document: string, n = 0): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;

/** A day in Port Ellery's zone. */
export const day = (value: string) => ({ value, precision: "day", zone: ZONE });

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind = "office", label = "Town Clerk"): Promise<EntityId> {
  return (await wrote(w, createEntity, { kind, label, aliases: [] })).entity;
}

/** Sets an organisation's sector, on Ann's word. */
export async function sector(w: World, entity: string, sector: string): Promise<void> {
  await wrote(w, setSector, { entity, sector, basis: null });
}

/** Records a standing line between two entities, on Ann's testimony. */
export async function line(w: World, kind: string, from: string, to: string): Promise<void> {
  await wrote(w, recordLine, {
    kind,
    from,
    to,
    role: null,
    capacity: null,
    title: null,
    valid: { valid: { from: "2020-01-01", to: null, precision: "day", zone: ZONE } },
    basis: { testimony: { author: "ann", statement: "I read the agreement." } },
  });
}

/** Declares a norm as Ann, or as the call given: an ordinance of Port Ellery held as the text of a fresh document (restricted to project A
 *  where asked), each field overridable; answers it. */
export async function norm(
  w: World,
  over: Record<string, unknown> = {},
  restricted = false,
  ctx: CallContext = w.ctx.ann,
): Promise<Norm> {
  const doc = captured(w, restricted);
  const given = {
    citation: "P.E.B.L. § 12",
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: [page(doc)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: false }, end: { stated: false } },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the town under it.",
    inquiry: null,
    restrictedTo: restricted ? [PROJECT_A] : null,
    detail: null,
    ...over,
  };
  return wrote(w, declareNorm, given, ctx);
}

/** Declares a norm as `norm` does, its text and its period read from one fresh document that states it in force from
 *  2020 through 2030; answers it. */
export async function inForceNorm(w: World, over: Record<string, unknown> = {}): Promise<Norm> {
  const doc = captured(w);
  const stated = (value: string) => ({ stated: true, date: day(value), cites: page(doc) });
  return norm(w, {
    held: { state: "text", text: [page(doc)] },
    period: { start: stated("2020-01-01"), end: stated("2030-12-31") },
    ...over,
  });
}

/** Holds a portion of the norm at the path, its passage the norm's first text passage. */
export async function portion(w: World, n: Norm, path: string): Promise<void> {
  const first = n.held.state === "text" ? n.held.text[0] : undefined;
  if (first === undefined) assert.fail("the norm holds text");
  await wrote(w, holdPortion, { norm: n.id, path, passage: first, requires: [] });
}

/** Holds an event of the kind given, attested by Ann's testimony stating the date given (a day, a date-time, or
 *  none). */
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

/** A dated fact drawn from the first page of a fresh document, restricted to project A or the one given where asked, for a
 *  request citing it; answers its id. */
export async function heldFact(w: World, date: string, restricted: boolean | Id<string> = false): Promise<DatedFactId> {
  const doc = captured(w, restricted);
  const given = {
    document: doc,
    requestedBy: captured(w, restricted, [doc]),
    facts: [{ passage: page(doc), kind: "meeting", value: date, method: "a member's reading", grade: "B" }],
  };
  const [fact] = await wrote(w, recordDatedFacts, given, typeof restricted === "string" ? w.ctx.ada : w.ctx.ann);
  if (fact === undefined) assert.fail("the dated fact was held");
  return fact.id;
}

/** A dated fact of a document restricted to project A, which Ann sees and Bo does not. */
export const hiddenFact = (w: World, date: string): Promise<DatedFactId> => heldFact(w, date, true);

/** Records a paid payment of $1,000.00 from the payer to the payee, read from a fresh document (restricted where
 *  asked) or the source given, concerning what is given, in March 2026's accounting period or the one given; or of another
 *  phase and stage (`over`); answers its id. */
export async function payment(
  w: World,
  payer: string,
  payee: string,
  figure = "$1,000.00",
  concerns: readonly string[] = [],
  restricted = false,
  period: unknown = { period: day("2026-03-01"), fiscal: null },
  source: unknown = { passage: page(captured(w, restricted)) },
  over: { readonly phase?: Phase; readonly stage?: Stage | null } = {},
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
    await wrote(w, recordFact, {
      figure,
      kind: "payment",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      standing: null,
      basis: "cash",
      period,
      debtPart: null,
      payer: side(payer),
      payee: side(payee),
      balanceClass: null,
      buys: null,
      concerns,
      source,
      method: "typed",
      inquiry: null,
      ...over,
    })
  ).fact;
}

/** A contract entity with its record, its terms held from a fresh document (under the citation given, by default one
 *  whose number is published; restricted to Ann's project where asked) and one clause at 4.2; answers the contract,
 *  the clause's reference and the document they are read from. */
export async function contractClause(
  w: World,
  citation = "Port Ellery Contract No. 2025-031",
  restricted = false,
): Promise<{ readonly contract: EntityId; readonly clause: ClauseRef; readonly document: string }> {
  const made = await entity(w, "contract", "Harbour waste franchise");
  await wrote(w, recordContract, { contract: made, kind: "franchise", reason: "It is so." });
  const doc = captured(w, restricted);
  await wrote(w, holdTerms, {
    contract: made,
    citation,
    text: [page(doc, 3)],
    amendedBy: null,
    follows: null,
  });
  const clause = await wrote(w, holdClause, {
    contract: made,
    version: 1,
    path: "4.2",
    passage: page(doc, 3),
    requires: [],
  });
  return { contract: made, clause, document: doc };
}

/** An obligation's fields: a duty of the office to the obligee under the norm, triggered on 2 February 2026, due by
 *  Port Ellery's reply rule; the fields given replace these. */
export function fields(office: string, n: Norm, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    modality: "duty",
    obligor: office,
    obligee: null,
    actingFor: null,
    performance: { act: "answer the examiner's report", moneyFacts: [], reaches: [] },
    source: { kind: "norm", norm: n.id, path: null },
    commitsTo: null,
    trigger: { kind: "date", date: day("2026-02-02") },
    due: { basis: "rule", rule: RULE, office: null },
    exceptions: [],
    enforcer: null,
    observers: [],
    matter: null,
    reported: [],
    delegation: null,
    reviews: null,
    focus: null,
    ...over,
  };
}

/** Declares an obligation with the fields given as the context given (Ann's), naming a clause; answers its id. */
export async function declared(
  w: World,
  given: Record<string, unknown>,
  ctx: CallContext = w.ctx.ann,
): Promise<ObligationId> {
  return (await wrote(w, declareObligation, { fields: given, clause: "§ 12(1): answer within the rule's days" }, ctx))
    .obligation;
}

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** A proposal's id in the form work makes, under which nothing is held. */
export const UNHELD_PROPOSAL = `proposal-${"0".repeat(32)}`;

/** Obligations' own tables, held through a second handle on the world's storage. */
export const heldApart = (state: DurableObjectState): PackageStore =>
  value(
    bindPackage(
      value(
        openStore(state.storage, value(parseStoreName("ellery-team")), testClock(), {
          fill: (bytes) => crypto.getRandomValues(bytes),
        }),
      ),
      OBLIGATIONS_PACKAGE,
    ),
  );

/** Writes to Obligations' own tables, as only what an earlier release left there, or two acts in one instant, could. */
export function writing(state: DurableObjectState, write: (tx: Transaction) => void): void {
  const by = { producedBy: { component: OBLIGATIONS_PACKAGE.name, version: "test" }, actor: actor("ann") };
  value(
    transact(heldApart(state), by, (tx) => {
      write(tx);
      return { ok: true as const, value: null };
    }),
  );
}
