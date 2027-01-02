// Helpers shared by the cases run in workerd: a store over the case's own object, every package beneath this one started
// as the composition root starts it, with callers admitted, and this package over them; and offices, powers, uses and
// documents for the cases.
import assert from "node:assert/strict";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Heading,
  type Id,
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
import { registerPassageReader } from "@civicsmith/kernel-passages";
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
  registerTeamReader,
  registerUseReader,
  replaceOriginal,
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
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRoute,
  registerRunReads,
  type WorkKernel,
  type WorkRequest,
} from "@civicsmith/kernel-work";
import { CALENDAR_PACKAGE, registerLiveDeadlines, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type EntityId,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import {
  declareNorm,
  type KindRegistration,
  type LayerRegistration,
  openNorms,
  registerLayer,
} from "@civicsmith/substrate-norms";
import {
  declareObligation,
  linkUse,
  liveDeadlines,
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  registerHypothesisTest as registerObligationsHypothesisTest,
  registerProceedingReader,
  startObligations,
} from "@civicsmith/substrate-obligations";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  registerHypothesisTest as registerOrganisationsHypothesisTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import {
  type Event,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  OFFICE_ACTS_PACKAGE,
  OFFICE_ACTS_WORK_KIND,
  type OfficeActs,
  officeActsFollowExpunged,
  registerKeptReader,
  registerTextReader,
  startOfficeActs,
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

// ---- callers ----

/** The project Ann sees and Bo does not; Ada owns it. */
export const PROJECT_A = "PRJ-2026-0001" as Id<string>;

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  ada: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  /** The assistant in a run that Ann started over her project. */
  assistant: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: PROJECT_A } },
  },
  /** The assistant in a run that Ann started over the team's record alone. */
  teamRun: {
    caller: actor("ai-2"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-2" as RunId, context: { kind: "record" } },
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
  Record<"ann" | "bo" | "ada" | "sessionless" | "assistant" | "teamRun" | "scheduler", CallContext>
>;

// ---- the test layers ----

const kind = (k: KindRegistration["kind"], over: Partial<KindRegistration> = {}): KindRegistration => ({
  kind: k,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
  ...over,
});

/** The layer whose norms grant the powers: laws, and policies that one project may keep to itself. */
const LAW: LayerRegistration = {
  layer: pkg("substrate-law"),
  kinds: [kind("ordinance", { imposes: true }), kind("policy", { imposes: true, restrictable: true })],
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

/** Fakes of what the composition root gives this package, which a case changes. */
export type Fakes = {
  /** Whether a document's text holds words: it does, until a case says otherwise. */
  texts: (words: string) => boolean | null | Promise<boolean | null>;
  /** The documents whose text is kept inside the team. */
  readonly kept: Set<string>;
  /** The documents whose files wait to be released for use. */
  readonly waiting: Set<string>;
  /** What tells a call whether it may see all that a run had read: it may, until a case says otherwise. */
  seen: RunReads["seen"];
  /** Whether a litigation hold stands: none does, until a case says otherwise. */
  held: boolean;
};

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly acts: OfficeActs;
  readonly caller: PackageOps;
  readonly scheduler: Scheduler;
  readonly work: WorkKernel;
  readonly intake: {
    readonly store: PackageStore;
    readonly hold: RecordHold;
    readonly replaces: MechanicalOperation;
  };
  readonly ctx: Contexts;
  readonly fakes: Fakes;
  /** The requests that the member's route took, the latest last. */
  readonly requests: readonly WorkRequest[];
};

/** Binds every package as the composition root would and starts patterns. */
export async function world(state: DurableObjectState): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, randomness));
  const fakes: Fakes = {
    ...{ texts: () => true, kept: new Set(), waiting: new Set() },
    ...{ seen: () => () => true, held: false },
  };
  value(registerHoldCheck(store, async () => fakes.held));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  value(registerProjectReader(kernel, (project) => (project === PROJECT_A ? { owners: [actor("ada")] } : null)));
  value(registerPassageReader(kernel, () => ({ ok: true, within: "inside" })));
  value(
    registerUseReader(kernel, (bundle) =>
      fakes.waiting.has(bundle) ? { use: "held", code: "waiting" as ForeignCode } : { use: "released" },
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
  const replaces = value(declareMechanicalOperation(intakeHold, "replace_file", ["last_updated"]));
  const provenance = value(
    startProvenance(
      value(bindPackage(store, PROVENANCE_PACKAGE)),
      value(bindRecordPackage(kernel, stores.corpus, PROVENANCE_PACKAGE, [])),
      value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
      clock,
    ),
  );
  const current = jurisdiction(portEllery());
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
  value(registerRunReads(work, { seen: (ctx) => fakes.seen(ctx) }));
  const requests: WorkRequest[] = [];
  const take = async (_ctx: unknown, request: WorkRequest) => {
    requests.push(request);
    return { ok: true, value: true } as const;
  };
  value(registerRoute(work, { route: "member", registered: () => undefined, take }));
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
  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => value(bindPackage(store, of)),
    opsOf: (of) => value(bindOpsPackage(ops, of)),
    recordOf: (of, bundles) => value(bindRecordPackage(kernel, stores.meaning, of, bundles)),
    dimensionOf: (of) => value(bindDimensionPackage(dimensions, of)),
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction: () => current,
    clock,
  });
  value(registerLayer(norms, LAW));
  value(openNorms(norms));
  const position = () => "joined" as const;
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
  const actsScheduler = value(bindSchedulerPackage(scheduler, OFFICE_ACTS_PACKAGE));
  const acts = value(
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
  value(registerTextReader(acts, async (_ctx, _document, words) => fakes.texts(words)));
  value(registerKeptReader(acts, () => (document) => (fakes.kept.has(document) ? () => true : null)));
  value(officeActsFollowExpunged(acts, actsScheduler));
  value(registerLiveDeadlines(calendar, "obligations", liveDeadlines(obligations)));
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [
        OFFICE_ACTS_PACKAGE.name,
        OBLIGATIONS_PACKAGE.name,
        ...NORMS_FAMILY.map(({ name }) => name),
        TIME_PACKAGE.name,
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
    teamRun: value(await admitCaller(ops, "teamRun")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  const intake = { store: intakeStore, hold: intakeHold, replaces };
  return { clock, acts, caller, scheduler, work, intake, ctx, fakes, requests };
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

function documentText(author: string, cites: readonly string[]): string {
  return writeDocument(
    {
      id: "X-2026-0000",
      object_type: "document",
      schema: "document@1",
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

/** A captured document, held team-wide, or restricted to project A where asked, written by the author given and citing
 *  what is given; answers its id. */
export function captured(w: World, restricted = false, author = "tester", cites: readonly string[] = []): string {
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
            ...(restricted ? { restrictedTo: [PROJECT_A] } : {}),
          },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: documentText(author, cites), sha256: null },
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

/** A passage of one page of the document, counted from zero. */
export const page = (document: string, n = 0): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;

/** A day in Port Ellery's zone. */
export const day = (value: string) => ({ value, precision: "day", zone: ZONE });

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind = "office", label = "Town Clerk"): Promise<EntityId> {
  return (await wrote(w, createEntity, { kind, label, aliases: [] })).entity;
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

/** An event dated by a passage of the document given, which so attests it. */
export async function attested(
  w: World,
  document: string,
  kind = "discretion",
  concerns: readonly string[] = [],
): Promise<Event> {
  const requestedBy = captured(w, false, "tester", [document]);
  const [fact] = await wrote(w, recordDatedFacts, {
    document,
    requestedBy,
    facts: [
      { passage: page(document), kind: "effective", value: "2026-02-10", method: "a member's reading", grade: "B" },
    ],
  });
  if (fact === undefined) assert.fail("a dated fact was drawn");
  return wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: fact.id, passage: null },
    where: null,
    concerns,
    within: null,
  });
}

/** An obligation or a power of the office, under an ordinance in force. */
export async function obligationOf(w: World, office: EntityId, over: object = {}): Promise<string> {
  const doc = captured(w);
  const stated = (value: string) => ({ stated: true, date: day(value), cites: page(doc) });
  const n = await wrote(w, declareNorm, {
    citation: `P.E.B.L. § ${captures}`,
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: [page(doc)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: stated("2020-01-01"), end: stated("2099-12-31") },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the town under it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  });
  const { obligation } = await wrote(w, declareObligation, {
    fields: {
      modality: "power",
      obligor: office,
      obligee: null,
      actingFor: null,
      performance: { act: "waive a fee", moneyFacts: [], reaches: [] },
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
    },
    clause: "§ 12(1): may waive a fee",
  });
  return obligation;
}

/** Links an event to a power as its use, or takes the link back. */
export const link = (w: World, power: string, event: string, linked = true) =>
  wrote(w, linkUse, { obligation: power, event, linked, reason: "It cites the rule." });

/** A power of an office with one use of it, attested by a document: the start of most cases. */
export async function used(w: World, kind = "discretion") {
  const office = await entity(w);
  const power = await obligationOf(w, office);
  const document = captured(w);
  const event = await attested(w, document, kind);
  await link(w, power, event.id);
  return { office, power, document, event: event.id as string, act: { power, event: event.id as string } };
}

/** Deletes a document and expunges it, as one that is unlawful to hold. */
export async function expunged(w: World, bundle: string): Promise<void> {
  const { hold: docs, store } = w.intake;
  const of = bundle as Id<string>;
  const base = value(readBundle(docs, w.ctx.ann, of)).version;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ann") };
  await askHold(store, { form: "bundle", bundle: of }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(docs, tx, w.ctx.ann, { bundle: of, base, reason: "It may not be held." }));
        const ground = { ground: "unlawful_to_hold" } as const;
        return expungeHistory(docs, tx, w.ctx.ann, { bundle: of, versions: "every", ground, hold });
      }),
    ),
  );
}

/** Puts a copy without a passage in the place of a document's file, as follows the expunging of another document. */
export async function givesWay(w: World, document: string, follows: string): Promise<void> {
  const { hold: docs, store, replaces: operation } = w.intake;
  const bundle = document as Id<string>;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ann") };
  const file = { held: "large", path: "copy.bin", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(replaceOriginal(docs, tx, w.ctx.ann, { bundle, follows: follows as Id<string>, file, operation, hold }));
        return cascade(docs, tx, w.ctx.ann, { cause: "source_status", source: bundle });
      }),
    ),
  );
}
