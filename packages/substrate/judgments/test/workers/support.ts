// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with
// an intake package that owns captured documents and provenance beside it; the ops kernel with callers admitted
// through it; entities, traverse, the scheduler, work, time, money, organisations and the norms core started over them;
// judgments started as the composition root starts it, with a test layer of laws and policies beside it; and the test
// jurisdiction Port Ellery combined by `found/jurisdictions`.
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
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { type PassageReader, registerPassageReader } from "@civicsmith/kernel-passages";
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
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Attribution,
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
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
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
  registerHypothesisTest as moneyHypotheses,
  registerLineReader,
  startMoney,
} from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import {
  declareNorm,
  holdPortion,
  type KindRegistration,
  type LayerRegistration,
  type Norm,
  type Norms,
  openNorms,
  registerLayer,
} from "@civicsmith/substrate-norms";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  type Organisations,
  registerHypothesisTest as organisationsHypotheses,
  recordLine,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import {
  type Event,
  holdEvent,
  recordDatedFacts,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
  registerHypothesisTest as timeHypotheses,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import {
  JUDGMENTS_PACKAGE,
  type Judgments,
  type JudgmentsStart,
  judgmentsFollowExpunged,
  registerProceeding,
  startJudgments,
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

export type TestClock = Clock & { advance(milliseconds: number): void };

function testClock(start = Date.UTC(2026, 11, 21, 17, 30, 0, 250)): TestClock {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
  };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));

// ---- the jurisdiction ----

type Jurisdiction = ReturnType<JudgmentsStart["jurisdiction"]>;

/** The test profile Port Ellery: its zone America/Halifax, and its two proceeding kinds, `commitment_suit` (heard in
 *  a court) and `harbour_inquiry` (in a commission). */
export function portEllery(): Profile {
  const id = profileId("test-port-ellery");
  const held = id === null ? null : get(id);
  if (held === null) assert.fail("the test profile is held");
  return structuredClone(held);
}

export function jurisdiction(...profiles: Profile[]): Jurisdiction {
  const combined = combine(profiles);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

// ---- callers ----

/** The project Ann sees and Bo does not; Ada owns it. */
export const PROJECT_A = "PRJ-2026-0001" as Id<string>;

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  ada: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("bo"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  ada: { projects: [PROJECT_A], skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<Record<"ann" | "bo" | "ada" | "sessionless" | "assistant", CallContext>>;

// ---- the test layer ----

const kind = (k: KindRegistration["kind"]): KindRegistration => ({
  kind: k,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
});

/** Laws and policies, the norms a judgment's link reaches: their kinds, and nothing else. */
const OTHERS: LayerRegistration = {
  layer: pkg("substrate-law"),
  kinds: [kind("statute"), kind("regulation"), kind("ordinance"), kind("policy")],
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

export type World = {
  readonly clock: TestClock;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly judgments: Judgments;
  readonly organisations: Organisations;
  readonly time: Time;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly intake: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** Whether the record answers that a document holds a passage, and that a captured document is released for use. */
  readonly passages: { holds: boolean | null; inUse: boolean };
  /** The documents that a litigation hold covers; while there is one, a hold stands in the store. */
  readonly holds: Set<string>;
  /** What is done once, while the record next answers whether a document holds a passage. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which intake puts another file in the place of a document's. */
  readonly replaces: MechanicalOperation;
  readonly start: JudgmentsStart;
  /** Fires the scheduler once, as its alarm would. */
  readonly fireOnce: () => ReturnType<typeof fire>;
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
};

export type Options = {
  /** Runs in place of judgments' start, before the core opens; judgments is then not started. */
  readonly instead?: (start: JudgmentsStart) => void;
};

/** The bound the passage reader could not check, as it answers it. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
/** The bound the passage reader answers a passage lies outside. */
const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;

/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would, starts the core and judgments, registers the test layer and
 *  opens the core. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, randomness));
  const holds: World["holds"] = new Set();
  value(registerHoldCheck(store, async (over) => (over.form === "whole" ? holds.size > 0 : holds.has(over.bundle))));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  value(registerProjectReader(kernel, (project) => (project === PROJECT_A ? { owners: [actor("ada")] } : null)));
  const passages: World["passages"] = { holds: true, inUse: true };
  const meanwhile: World["meanwhile"] = { run: null };
  value(
    registerPassageReader(kernel, async () => {
      const { run } = meanwhile;
      meanwhile.run = null;
      await run?.();
      return boundsOf(passages.holds);
    }),
  );
  value(
    registerUseReader(kernel, () =>
      passages.inUse ? { use: "released" } : { use: "held", code: "threat_found" as ForeignCode },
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
          : { projects: caller.class === "scheduler" ? "all" : [], skeleton: [], administers: false },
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
  let current = jurisdiction(portEllery());
  const documents = (ctx: CallContext, document: Id<string>) => heldAndVisible(intakeHold, ctx, document).ok;
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      () => current,
      documents,
      clock,
    ),
  );
  const traverse = value(startTraverse(value(bindOpsPackage(ops, TRAVERSE_PACKAGE)), dimensionsReader(dimensions)));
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
  value(timeHypotheses(time, () => false));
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
  value(moneyHypotheses(money, () => false));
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
  value(organisationsHypotheses(organisations, () => false));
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
  const start: JudgmentsStart = {
    store: value(bindPackage(store, JUDGMENTS_PACKAGE)),
    ops: value(bindOpsPackage(ops, JUDGMENTS_PACKAGE)),
    norms,
    entities,
    organisations,
    time,
    jurisdiction: () => current,
    documents,
    clock,
  };
  let judgments: Judgments | null = null;
  if (options.instead === undefined) {
    judgments = value(startJudgments(start));
    const record = value(bindRecordPackage(kernel, stores.meaning, JUDGMENTS_PACKAGE, []));
    value(judgmentsFollowExpunged(judgments, record, value(bindSchedulerPackage(scheduler, JUDGMENTS_PACKAGE))));
  } else options.instead(start);
  value(registerLayer(norms, OTHERS));
  value(openNorms(norms));
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [
        JUDGMENTS_PACKAGE.name,
        ...NORMS_FAMILY.map(({ name }) => name),
        ORGANISATIONS_PACKAGE.name,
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
  };
  return {
    clock,
    norms,
    bindings,
    passages,
    holds,
    meanwhile,
    replaces,
    judgments: judgments as Judgments,
    organisations,
    time,
    entities,
    caller,
    intake: { store: intakeStore, hold: intakeHold },
    ctx,
    start,
    fireOnce: () => fire(scheduler),
    setJurisdiction(j) {
      current = j;
    },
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
  op: Op<A, T, C, "look">,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
): Promise<T> {
  return value(await act(w, op, args, ctx)) as T;
}

const attribution = (who = "ann"): Attribution => ({
  producedBy: { component: pkg("slice-intake"), version: "1.0.0" },
  actor: actor(who),
});

function documentText(cites: readonly string[] = []): string {
  return writeDocument(
    {
      id: "DOC-2026-0000",
      object_type: "document",
      schema: "document@1",
      title: "A captured document",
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

/** A captured document, created by intake as Ann, its sight restricted to Ann's project where asked. */
export function captured(w: World, restricted = false, cites: readonly string[] = []): Id<string> {
  captures += 1;
  const digest: Sha256Hex = sha256(`capture ${captures} ${Math.random()}`);
  let made: Promoted | undefined;
  value(
    transact(w.intake.store, attribution(), (t: Transaction) => {
      const promoted = promote(w.intake.hold, t, w.ctx.ann, {
        target: {
          create: "document" as ObjectTypeName,
          year: 2026,
          slug: null,
          ...(restricted ? { restrictedTo: [PROJECT_A] } : {}),
        },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text: documentText(cites), sha256: null },
          { held: "large", path: "capture.bin", sha256: digest, bytes: 1000 },
        ],
        capture: "capture.bin",
        resolves: [],
      });
      if (!promoted.ok) return promoted;
      made = promoted.value as Promoted;
      return { ok: true as const, value: null };
    }),
  );
  if (made === undefined) assert.fail("the document was made");
  return made.bundle;
}

/** Deletes a captured document and expunges its history, as unlawful to hold unless another ground is given, as Ann. */
export async function expunged(
  w: World,
  bundle: Id<string>,
  ground: ExpungeGround = { ground: "unlawful_to_hold" },
): Promise<void> {
  const { hold: record, store } = w.intake;
  const base = value(readBundle(record, w.ctx.ann, bundle)).version;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, attribution(), (tx) => {
        value(deleteBundle(record, tx, w.ctx.ann, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(record, tx, w.ctx.ann, { bundle, versions: "every", ground, hold });
      }),
    ),
  );
}

/** Puts a copy in the place of a captured document's file, as follows the expunging of another document, and tells it. */
export async function givesWay(w: World, bundle: Id<string>, follows: Id<string>): Promise<void> {
  const { hold: record, store } = w.intake;
  captures += 1;
  const file = { held: "large", path: "copy.txt", sha256: sha256(`copy ${captures}`), bytes: 900 } as const;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, attribution(), (tx) => {
        const operation = w.replaces;
        value(replaceOriginal(record, tx, w.ctx.ann, { bundle, follows, file, operation, hold }));
        return cascade(record, tx, w.ctx.ann, { cause: "source_status", source: bundle });
      }),
    ),
  );
}

/** A passage of one page of the document, counted from zero. */
export const page = (document: string, n: number): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;

/** A stated day bound, in the port's zone, citing the passage given. */
export const on = (day: string, cites: CitedPassage) => ({
  stated: true,
  date: { value: day, precision: "day", zone: "America/Halifax" },
  cites,
});

export const UNSTATED = { stated: false } as const;
const COPY = { declared: "official", saysOfItself: [], currentThrough: null } as const;

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind: string, label: string): Promise<EntityId> {
  return (await wrote(w, createEntity, { kind, label, aliases: [] })).entity;
}

/** A judgment's detail: a decision made in no proceeding, with no reporter or agreement, each field overridable. */
export const detail = (over: Record<string, unknown> = {}) => ({
  form: "decision",
  madeIn: null,
  reporters: [],
  approves: null,
  ...over,
});

/** The arguments of a declaration: a court's decision held as three pages of the document given, issued by the name
 *  given, its period unstated, each overridable. */
export function declaration(document: string, over: Record<string, unknown> = {}) {
  return {
    citation: "Harbour Trust v. Port Ellery",
    kind: "court",
    issuer: { name: "Marlow County Court" },
    held: { state: "text", text: [page(document, 0), page(document, 1), page(document, 2)] },
    copy: COPY,
    period: { start: UNSTATED, end: UNSTATED },
    basis: null,
    supersedes: null,
    reason: "The court's order governs the harbour's budget.",
    inquiry: null,
    restrictedTo: null,
    detail: detail(),
    ...over,
  };
}

/** Declares a norm as Ann from a fresh document unless one is given, and answers it. */
export async function norm(
  w: World,
  over: Record<string, unknown> = {},
  document: string = captured(w),
  ctx: CallContext = w.ctx.ann,
): Promise<Norm> {
  return wrote(w, declareNorm, declaration(document, over), ctx);
}

/** Declares a court's decision whose stated start is the day given (unstated where `null`). */
export async function decision(
  w: World,
  start: string | null,
  over: Record<string, unknown> = {},
  document: string = captured(w),
): Promise<Norm> {
  const startBound = start === null ? UNSTATED : on(start, page(document, 0));
  return norm(w, { period: { start: startBound, end: UNSTATED }, ...over }, document);
}

/** Declares an ordinance, held as the document's first page, with a portion at the path given. */
export async function law(w: World, path = "12", kindOf = "ordinance"): Promise<Norm> {
  const document = captured(w);
  const held = await norm(
    w,
    { kind: kindOf, citation: "P.E.B.L. § 12", issuer: { name: "Port Ellery Selectboard" }, detail: null },
    document,
  );
  await portion(w, held, path);
  return held;
}

/** Holds a portion of the norm at the path, its passage the norm's first text passage. */
export async function portion(w: World, n: Norm, path: string): Promise<void> {
  const text = n.held.state === "text" ? n.held.text : [];
  const first = text[0];
  if (first === undefined) assert.fail("the norm holds text");
  await wrote(w, holdPortion, { norm: n.id, path, passage: first, requires: [] });
}

/** Holds an event, attested by Ann's testimony stating the date given (or none). */
export async function event(w: World, date: string | null = "2026-03-01"): Promise<Event> {
  return wrote(w, holdEvent, {
    kind: "enactment",
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date } },
    where: null,
    concerns: [],
    within: null,
  });
}

/** Holds an event attested by a dated fact (of the day given) of a document restricted to Ann's project, so Bo may
 *  not see it. */
export async function hiddenEvent(w: World, date: string): Promise<Event> {
  const doc = captured(w, true);
  const [fact] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: captured(w, false, [doc]),
    facts: [{ passage: page(doc, 0), kind: "issued", value: date, method: "a member's reading", grade: "B" }],
  });
  if (fact === undefined) assert.fail("a dated fact was held");
  return wrote(w, holdEvent, {
    kind: "enactment",
    status: "scheduled",
    attestation: { datedFact: fact.id, passage: page(doc, 0) },
    where: null,
    concerns: [],
    within: null,
  });
}

/** Records a party line from the entity to the proceeding, with its role, held from 2020 through 2030. */
export async function party(w: World, who: string, proceeding: string, role: string): Promise<void> {
  await wrote(w, recordLine, {
    kind: "party_to",
    from: who,
    to: proceeding,
    role,
    capacity: null,
    title: null,
    valid: { valid: { from: "2020-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
    basis: { testimony: { author: "ann", statement: "The caption names them." } },
  });
}

/** The arguments registering a proceeding's facet: a suit on a budget commitment, numbered and described, with no
 *  caption, each overridable. */
export const facetArgs = (proceeding: string, forum: string, over: Record<string, unknown> = {}) => ({
  proceeding,
  forum,
  number: "MC-2026-114",
  kind: "commitment_suit",
  description: "Suit on the harbour dredging commitment",
  caption: null,
  reason: "It is so.",
  ...over,
});

/** Registers a court (an institution), a proceeding before it and the proceeding's facet; answers the two ids. */
export async function proceeding(
  w: World,
  forumKind = "institution",
): Promise<{ readonly proceeding: EntityId; readonly forum: EntityId }> {
  const forum = await entity(w, forumKind, "Marlow County Court");
  const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
  await wrote(w, registerProceeding, facetArgs(held, forum));
  return { proceeding: held, forum };
}

/** The two refusals `citedOver` answers for a passage in a document: why the document is held, and the bound the
 *  passage lies outside. */
export const refusedOver = (document: string) => [
  { ok: false, code: "document_not_in_use", items: [document], heldFor: "threat_found" },
  { ok: false, code: "passage_outside_document", items: [document], outside: OUTSIDE },
];

/** Runs an act that cites a passage while its document is not in use, while the passage lies outside it, and while its
 *  place cannot be told, and answers what came of the three: the two refusals whole, and the last, which is written. */
export async function citedOver<T>(
  w: World,
  done: () => Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }>,
): Promise<{ readonly refused: readonly unknown[]; readonly written: T }> {
  const refused: unknown[] = [];
  for (const [holds, inUse] of [
    [true, false],
    [false, true],
  ] as const) {
    Object.assign(w.passages, { holds, inUse });
    const out = await done();
    refused.push(out);
  }
  w.passages.holds = null;
  const last = await done();
  w.passages.holds = true;
  if (!last.ok) assert.fail(`refused with ${last.code}`);
  return { refused, written: last.value };
}
