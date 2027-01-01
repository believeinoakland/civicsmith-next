// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with
// an intake package that owns captured documents and provenance beside it; the ops kernel with callers admitted
// through it; entities, the scheduler, work and time started over them; norms and this package started as the
// composition root starts them, with three test layers registered (laws, policies, standards) and one with a set of its
// own (judgments); and a test jurisdiction combined by `found/jurisdictions`.
import assert from "node:assert/strict";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionsReader,
  dimensionsReader,
} from "@civicsmith/kernel-dimension";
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
import {
  type PassageReader,
  type RemovedNote,
  registerNewerDocumentsReader,
  registerPassageReader,
  registerWentReader,
} from "@civicsmith/kernel-passages";
import {
  PROVENANCE_PACKAGE,
  type Provenance,
  recordReceipt,
  registerBytes,
  startProvenance,
} from "@civicsmith/kernel-provenance";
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
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRunReads,
  type WorkKernel,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  type DetailPart,
  declareNorm,
  holdPortion,
  type KindRegistration,
  type LayerHold,
  type LayerRegistration,
  type NamedDetail,
  NORM_BUNDLE,
  NORMS_PACKAGE,
  type Norm,
  type Norms,
  namedDetail,
  openNorms,
  registerLayer,
  releaseNorm,
  startNorms,
  takenBackBy,
} from "@civicsmith/substrate-norms";
import {
  type Event,
  type EventId,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest,
  setStatus,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import {
  bindingsFollowExpunged,
  NORM_BINDING_PACKAGE,
  NORMS_WORK_KIND,
  type NormBindingStart,
  type NormBindings,
  type PartLine,
  registerEditionsReader,
  startNormBinding,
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

/** A refusal by the code, and what it tells of why: each fact by its name with its value, or its code and the package
 *  whose code it is. */
export function refusedTelling<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  facts: readonly object[],
  label?: string,
): void {
  refusedWith(outcome, code, label);
  assert.deepEqual((outcome as { readonly facts?: unknown }).facts, facts, label);
}

/** A part of what an act was given, or what a passage had to lie in, as a refusal tells it by the norms core's code. */
export const toldPart = (name: "field" | "within", code: string) => ({
  name,
  code,
  owner: "@civicsmith/substrate-norms",
});

export type TestClock = Clock & { advance(milliseconds: number): void; set(epoch: number): void };

export function testClock(start = Date.UTC(2026, 11, 21, 17, 30, 0, 250)): TestClock {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
    set(epoch) {
      now = epoch;
    },
  };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));

// ---- the jurisdiction ----

type Jurisdiction = ReturnType<Parameters<typeof startEntities>[3]>;

/** The test profile Port Ellery. */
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
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("bo"), session: null },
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
  ada: { projects: [PROJECT_A], skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<"ann" | "bo" | "ada" | "sessionless" | "away" | "assistant" | "inRun", CallContext>
>;

// ---- the test layers ----

const kind = (k: KindRegistration["kind"], over: Partial<KindRegistration> = {}): KindRegistration => ({
  kind: k,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
  ...over,
});

/** Laws: statutes, regulations, ordinances and court decisions, which impose; the
 *  temporal roles and refers to, defines, excepts. */
export const LAW: LayerRegistration = {
  layer: pkg("substrate-law"),
  kinds: [
    kind("statute", { imposes: true }),
    kind("regulation", { imposes: true }),
    kind("ordinance", { imposes: true }),
    kind("court"),
  ],
  roles: ["amends", "repeals", "renumbers", "recodifies", "refers_to", "defines", "excepts"].map((role) => ({
    role: role as never,
    from: null,
    to: null,
  })),
  own: [],
  detail: {},
};

/** Whether a detail asks the test layer to echo what its validator is shown. */
const echoes = (detail: JsonValue) =>
  detail !== null && typeof detail === "object" && (detail as { readonly echo?: unknown }).echo === true;

/** A test layer's detail with the parts that name passages and events: a passage at `lone`, each of a list at `list`,
 *  and an event's id at `when`. */
export function named(detail: JsonValue): JsonValue | NamedDetail {
  if (detail === null || typeof detail !== "object" || Array.isArray(detail)) return detail;
  const given = detail as { readonly lone?: JsonValue; readonly list?: JsonValue; readonly when?: JsonValue };
  const names: DetailPart[] = [];
  if (typeof given.when === "string") names.push({ at: ["when"], rests: [], events: [given.when as EventId] });
  if (given.lone !== undefined && given.lone !== null)
    names.push({ at: ["lone"], rests: [given.lone as unknown as CitedPassage] });
  if (Array.isArray(given.list))
    given.list.forEach((one, n) => {
      names.push({ at: ["list", n], rests: [one as unknown as CitedPassage] });
    });
  return names.length === 0 ? detail : namedDetail(detail, names);
}

/** Policies: restrictable; a policy's detail is an object, `{ bad: true }` refused, and a force's
 *  any, each naming the passages and the event as `named` does; a detail `{ echo: true }` is held as what the validator
 *  is shown of the norm held cited, or of the provision, and a policy's `{ parts: [...] }` is answered naming the parts
 *  given as they are. Claims `implements`, from a policy to a law; a relation's detail any, named as `named` does, and
 *  an adoption's any; for both, `{ echo: true }` held as the norms' details the validator is shown. */
export const POLICIES: LayerRegistration = {
  layer: pkg("substrate-policies"),
  kinds: [kind("policy", { restrictable: true }), kind("commitment", { restrictable: true })],
  roles: [{ role: "implements", from: ["policy"], to: ["statute", "ordinance", "regulation"] }],
  own: [],
  detail: {
    norm: (_ctx, judged) => {
      const given = judged.detail as { readonly bad?: unknown; readonly echo?: unknown } | null;
      if (given !== null && typeof given === "object" && given.bad === true)
        return { ok: false, code: "policy_detail_bad" as ForeignCode };
      if (given !== null && typeof given === "object" && given.echo === true)
        return { ok: true, value: { citedBy: judged.citedBy as unknown as JsonValue } };
      const parts = (given as { readonly parts?: unknown } | null)?.parts;
      if (Array.isArray(parts)) return { ok: true, value: namedDetail(judged.detail, parts as DetailPart[]) };
      return { ok: true, value: named(judged.detail) };
    },
    force: (_ctx, judged) => {
      const given = judged.detail as { readonly echo?: unknown } | null;
      if (given !== null && typeof given === "object" && given.echo === true)
        return { ok: true, value: { provision: judged.provision as unknown as JsonValue } };
      return { ok: true, value: named(judged.detail) };
    },
    relation: (_ctx, judged) =>
      echoes(judged.detail)
        ? { ok: true, value: { from: judged.from.detail, to: judged.to.detail } }
        : { ok: true, value: named(judged.detail) },
    adoption: (_ctx, judged) =>
      echoes(judged.detail)
        ? { ok: true, value: { adopted: judged.adopted.detail } }
        : { ok: true, value: judged.detail },
  },
};

/** Standards: a reading-room text kept inside the team; claims `incorporates`, to a standard; a
 *  standard's detail any, naming the passages at `lone` and in `list`; an adoption's and an incorporation's detail
 *  any, but for an adoption's `{ bad: true }`, which is refused. */
export const STANDARDS: LayerRegistration = {
  layer: pkg("substrate-standards"),
  kinds: [
    kind("standard", {
      textKeptInTeam: (detail) =>
        detail !== null && typeof detail === "object" && (detail as { access?: unknown }).access === "reading_room",
    }),
  ],
  roles: [{ role: "incorporates", from: null, to: ["standard"] }],
  own: [],
  detail: {
    norm: (_ctx, judged) => ({ ok: true, value: named(judged.detail) }),
    relation: (_ctx, judged) =>
      judged.detail === null
        ? { ok: false, code: "edition_missing" as ForeignCode }
        : { ok: true, value: judged.detail },
    adoption: (_ctx, judged) =>
      (judged.detail as { readonly bad?: unknown } | null)?.bad === true
        ? { ok: false, code: "mode_unknown" as ForeignCode }
        : { ok: true, value: judged.detail },
  },
};

/** Judgments: agency decisions, with a set of its own, court links, whose hub bound is two. */
export const JUDGMENTS: LayerRegistration = {
  layer: pkg("substrate-judgments"),
  kinds: [kind("agency")],
  roles: [],
  own: [{ name: "court_interprets", set: "court_links", from: ["agency"], to: null, hubBound: 2 }],
  detail: {},
};

export type Layers = {
  readonly law: LayerHold;
  readonly policies: LayerHold;
  readonly standards: LayerHold;
  readonly judgments: LayerHold;
};

// ---- the world ----

const DOC = value(declareIdKind("DOC", "sequential", null, false));
const PRJ = value(declareIdKind("PRJ", "sequential", null, false));
const INTAKE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [PROVENANCE_PACKAGE.name],
};
const INQUIRY: PackageDeclaration<"meaning"> = {
  name: pkg("slice-inquiry"),
  scope: "meaning",
  tables: [],
  idKinds: [PRJ],
  dependsOn: [],
};
const machine = { states: ["captured"], legacyStates: [], transitions: [], retired: [], lowest: "captured" };
const documentType = value(
  declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: [] as Heading[], machine }]),
);
const inquiryType = value(
  declareBundleType("inquiry" as ObjectTypeName, PRJ, [{ version: 1, headings: [] as Heading[], machine }]),
);

export type World = {
  readonly clock: TestClock;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly scheduler: Scheduler;
  readonly work: WorkKernel;
  /** Whether a call may see all that a run had read: any may, until a case says otherwise. */
  readonly reads: { seen: RunReads["seen"] };
  /** Whether a litigation hold stands, whatever is asked of. */
  readonly holds: { stands: boolean };
  readonly layers: Layers;
  readonly time: Time;
  readonly entities: Entities;
  readonly provenance: Provenance;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly intake: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly inquiry: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** What the passage reader answers: of a passage in the document given, or, until that is set, of every one. */
  readonly passages: { holds: boolean | null; of: ((document: string) => boolean | null) | null };
  /** What is done once, while the record next answers whether a document holds a passage. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which intake puts another file in the place of a document's. */
  readonly replaces: MechanicalOperation;
  /** The digests of captured files withdrawn from use. */
  readonly withdrawn: Set<string>;
  /** The later captures of a document's address, newest first, by the document; one not named here has none, and
   *  `null` where the address's history cannot be read. */
  readonly recaptures: Map<string, readonly Id<string>[] | null>;
  /** The office read in the place of each that was corrected. */
  readonly corrected: Map<string, EntityId>;
  /** The lines `part_of` the reader gives, each from the body it was recorded of; one `hidden` is told only to a call
   *  that may see `PROJECT_A`. */
  readonly parts: { readonly from: EntityId; readonly line: PartLine; readonly hidden?: true }[];
  /** What the reader tells went from the lines at a body. */
  readonly partsGone: Map<string, RemovedNote>;
  /** What this package was started with. */
  readonly start: NormBindingStart;
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
};

export type Options = {
  /** Fills the bytes the store draws ids from, in place of chance. */
  readonly draws?: (bytes: Uint8Array) => void;
  /** Runs once this package is started, before the layers register. */
  readonly before?: (bindings: NormBindings) => void;
  /** Whether nothing says how much a relation takes in. */
  readonly untold?: true;
  /** Registers no project reader with the record, so no project can be read. */
  readonly projectsUnread?: boolean;
  /** Registers no passage reader with the record, so no passage can be judged. */
  readonly passagesUnread?: boolean;
  /** Registers no use reader with the record, so no captured document is in use. */
  readonly usesUnread?: boolean;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would, starts the core, registers the test layers and opens it. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const ids = { fill: options.draws ?? randomness.fill };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, ids));
  const holds = { stands: false };
  value(registerHoldCheck(store, async () => holds.stands));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  if (options.projectsUnread !== true)
    value(registerProjectReader(kernel, (project) => (project === PROJECT_A ? { owners: [actor("ada")] } : null)));
  const passages: World["passages"] = { holds: true, of: null };
  const meanwhile: World["meanwhile"] = { run: null };
  if (options.passagesUnread !== true)
    value(
      registerPassageReader(kernel, async ({ document }) => {
        const { run } = meanwhile;
        meanwhile.run = null;
        await run?.();
        return boundsOf(passages.of === null ? passages.holds : passages.of(document));
      }),
    );
  // Of a person or an organisation only Ann is told what went, as who alone could see each document that was removed.
  value(registerWentReader(kernel, (who) => who.caller === actor("ann")));
  const withdrawn = new Set<string>();
  const recaptures = new Map<string, readonly Id<string>[] | null>();
  value(
    registerNewerDocumentsReader(kernel, (document) =>
      recaptures.has(document) ? (recaptures.get(document) ?? null) : [],
    ),
  );
  if (options.usesUnread !== true)
    value(
      registerUseReader(kernel, (_document, files) =>
        files.some((file) => withdrawn.has(file))
          ? { use: "held", code: "threat_found" as ForeignCode }
          : { use: "released" },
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
  const inquiryStore = value(bindPackage(store, INQUIRY));
  const inquiryHold = value(bindRecordPackage(kernel, stores.meaning, INQUIRY, [inquiryType]));
  const provenance = value(
    startProvenance(
      value(bindPackage(store, PROVENANCE_PACKAGE)),
      value(bindRecordPackage(kernel, stores.corpus, PROVENANCE_PACKAGE, [])),
      value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
      clock,
    ),
  );
  let current = jurisdiction(portEllery());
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
  const reads: World["reads"] = { seen: () => () => true };
  value(registerRunReads(work, { seen: (of) => reads.seen(of) }));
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
  value(registerHypothesisTest(time, () => false));
  const norms = value(
    startNorms({
      store: value(bindPackage(store, NORMS_PACKAGE)),
      ops: value(bindOpsPackage(ops, NORMS_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, NORMS_PACKAGE, [NORM_BUNDLE])),
      dimension: value(bindDimensionPackage(dimensions, NORMS_PACKAGE)),
      provenance,
      entities,
      time,
      takenBackBy: takenBackBy(time, reader),
      jurisdiction: () => current,
      clock,
    }),
  );
  const corrected = new Map<string, EntityId>();
  const parts: World["parts"] = [];
  const partsGone: World["partsGone"] = new Map();
  const readAs: NormBindingStart["readAs"] = (body) => corrected.get(body) ?? body;
  const start: NormBindingStart = {
    store: value(bindPackage(store, NORM_BINDING_PACKAGE)),
    ops: value(bindOpsPackage(ops, NORM_BINDING_PACKAGE)),
    record: value(bindRecordPackage(kernel, stores.meaning, NORM_BINDING_PACKAGE, [])),
    work: value(bindWorkPackage(work, NORM_BINDING_PACKAGE.name, [NORMS_WORK_KIND as never])),
    norms,
    entities,
    time,
    partsOf: ({ sight: { projects } }, body) => {
      const seesHidden = projects === "all" || projects.includes(PROJECT_A);
      const gone = partsGone.get(body);
      return {
        lines: parts
          .filter(({ from, hidden }) => readAs(from) === readAs(body) && (seesHidden || !hidden))
          .map(({ line }) => line),
        removed: gone === undefined ? [] : [gone],
      };
    },
    readAs,
    clock,
  };
  const bindings = value(startNormBinding(start));
  value(bindingsFollowExpunged(bindings, value(bindSchedulerPackage(scheduler, NORM_BINDING_PACKAGE))));
  options.before?.(bindings);
  // The test layer of standards says nothing of it in a relation's detail: one that names no portion takes in the whole. One
  // that a case registered stands.
  if (options.untold !== true)
    registerEditionsReader(bindings, { areEditions: () => false, takesWhole: () => true, isAmended: () => false });
  const layers: Layers = {
    law: value(registerLayer(norms, LAW)),
    policies: value(registerLayer(norms, POLICIES)),
    standards: value(registerLayer(norms, STANDARDS)),
    judgments: value(registerLayer(norms, JUDGMENTS)),
  };
  value(openNorms(norms));
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [NORM_BINDING_PACKAGE.name, NORMS_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    ada: value(await admitCaller(ops, "ada")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    away: value(await admitCaller(ops, "away")),
    assistant: value(await admitCaller(ops, "assistant")),
    inRun: value(await admitCaller(ops, "inRun")),
  };
  return {
    clock,
    norms,
    bindings,
    scheduler,
    work,
    reads,
    holds,
    layers,
    time,
    entities,
    provenance,
    caller,
    reader,
    intake: { store: intakeStore, hold: intakeHold },
    inquiry: { store: inquiryStore, hold: inquiryHold },
    ctx,
    passages,
    meanwhile,
    replaces,
    withdrawn,
    recaptures,
    corrected,
    parts,
    partsGone,
    start,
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

const attribution = (who = "ann"): Attribution => ({
  producedBy: { component: pkg("slice-intake"), version: "1.0.0" },
  actor: actor(who),
});

function documentText(
  type: string,
  references: readonly { readonly target: string }[] = [],
  id = "DOC-2026-0000",
): string {
  return writeDocument(
    {
      id,
      object_type: type,
      schema: `${type}@1`,
      title: "A captured document",
      current_state: "captured",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "ellery-team",
      references: references.map(({ target }) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

/** Fires the scheduler once, as its alarm would. */
export const fireOnce = (w: World) => fire(w.scheduler);

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expunged(w: World, bundle: Id<string>, ground: ExpungeGround): Promise<void> {
  const { hold: docs, store } = w.intake;
  const base = value(readBundle(docs, w.ctx.ann, bundle)).version;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, attribution(), (tx) => {
        value(deleteBundle(docs, tx, w.ctx.ann, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(docs, tx, w.ctx.ann, { bundle, versions: "every", ground, hold });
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
        value(replaceOriginal(record, tx, w.ctx.ann, { bundle, follows, file, operation: w.replaces, hold }));
        return cascade(record, tx, w.ctx.ann, { cause: "source_status", source: bundle });
      }),
    ),
  );
}

let captures = 0;

/** A captured document, created by intake as Ann, or as the context given (its sight restricted to the projects given, if any); with
 *  `receivedAt`, its bytes registered and a receipt of them recorded at that instant. */
export function captured(
  w: World,
  options: {
    readonly restrictedTo?: readonly Id<string>[];
    readonly receivedAt?: number;
    readonly ctx?: CallContext;
  } = {},
): Id<string> {
  captures += 1;
  const digest: Sha256Hex = sha256(`capture ${captures} ${Math.random()}`);
  let made: Promoted | undefined;
  const now = w.clock.now();
  if (options.receivedAt !== undefined) w.clock.set(options.receivedAt);
  const tx = transact(w.intake.store, attribution(), (t: Transaction) => {
    const promoted = promote(w.intake.hold, t, options.ctx ?? w.ctx.ann, {
      target: {
        create: "document" as ObjectTypeName,
        year: 2026,
        slug: null,
        ...(options.restrictedTo === undefined ? {} : { restrictedTo: options.restrictedTo }),
      },
      writer: { writer: "authored" },
      files: [
        { held: "inline", path: "bundle.md", text: documentText("document"), sha256: null },
        { held: "large", path: "capture.bin", sha256: digest, bytes: 1000 },
      ],
      capture: "capture.bin",
      resolves: [],
    });
    if (!promoted.ok) return promoted;
    made = promoted.value as Promoted;
    if (options.receivedAt !== undefined) {
      const home = registerBytes(w.provenance, t, w.ctx.ann, digest, made.bundle, []);
      if (!home.ok) return home;
      const receipt = recordReceipt(w.provenance, t, w.ctx.ann, digest, made.bundle, "document", {
        route: "direct",
        locator: { locator: "address", address: `https://clerk.example.gov/${captures}.pdf` },
        fetch: {
          retrievedFrom: `https://clerk.example.gov/${captures}.pdf`,
          onBehalfOf: w.ctx.ann.caller,
          directedBy: { directed: "none" },
          signedInAs: null,
        },
        servedBy: "clerk.example.gov",
        hostAlone: true,
        otherOrigins: [],
      });
      if (!receipt.ok) return receipt;
    }
    return { ok: true as const, value: null };
  });
  w.clock.set(now);
  value(tx);
  if (made === undefined) assert.fail("the document was made");
  return made.bundle;
}

/** Revises a captured document as Ann: a new live version of the same document, its bytes changed. */
export function revised(w: World, document: string): void {
  const view = value(readBundle(w.intake.hold, w.ctx.ann, document as Id<string>));
  value(
    transact(w.intake.store, attribution(), (t) =>
      promote(w.intake.hold, t, w.ctx.ann, {
        target: { bundle: view.id, base: view.version },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text: documentText("document", [], document), sha256: null },
          { held: "large", path: "capture.bin", sha256: sha256(`revision ${Math.random()}`), bytes: 1000 },
        ],
        capture: "capture.bin",
        resolves: [],
      }),
    ),
  );
}

/** Withdraws a captured document from use, or releases it again. */
export function inUse(w: World, document: string, released: boolean): void {
  for (const file of value(readBundle(w.intake.hold, w.ctx.ann, document as Id<string>)).files)
    if (file.held === "large") {
      if (released) w.withdrawn.delete(file.sha256);
      else w.withdrawn.add(file.sha256);
    }
}

/** An inquiry bundle in the meaning scope, restricted to Ann's project. */
export function inquiry(w: World): Id<string> {
  let made: Promoted | undefined;
  value(
    transact(w.inquiry.store, attribution(), (t) => {
      const promoted = promote(w.inquiry.hold, t, w.ctx.ann, {
        target: { create: "inquiry" as ObjectTypeName, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
        writer: { writer: "authored" },
        files: [{ held: "inline", path: "bundle.md", text: documentText("inquiry"), sha256: null }],
        resolves: [],
      });
      if (!promoted.ok) return promoted;
      made = promoted.value as Promoted;
      return { ok: true as const, value: null };
    }),
  );
  if (made === undefined) assert.fail("the inquiry was made");
  return made.bundle;
}

/** An event Ann holds from a dated fact of the document given, dated as given, of the kind given: the dated fact drawn
 *  for an inquiry of Ann's that cites the document. */
export async function attestedEvent(
  w: World,
  document: string,
  date = "2026-03-01",
  kind = "enactment",
  concerns: readonly string[] = [],
): Promise<Event> {
  let request: string | undefined;
  value(
    transact(w.inquiry.store, attribution(), (t) => {
      const promoted = promote(w.inquiry.hold, t, w.ctx.ann, {
        target: { create: "inquiry" as ObjectTypeName, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text: documentText("inquiry", [{ target: document }]), sha256: null },
        ],
        resolves: [],
      });
      if (!promoted.ok) return promoted;
      request = (promoted.value as Promoted).bundle;
      return { ok: true as const, value: null };
    }),
  );
  const facts = value(
    await call(w.caller, w.ctx.ann, recordDatedFacts, {
      document,
      requestedBy: request as string,
      facts: [{ passage: page(document, 0), kind: "effective", value: date, method: "a member's reading", grade: "B" }],
    }),
  ).written;
  const fact = facts[0];
  if (fact === undefined) assert.fail("a dated fact was drawn");
  const held = await call(w.caller, w.ctx.ann, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: fact.id, passage: null },
    where: null,
    concerns,
    within: null,
  } as never);
  return value(held).written;
}

/** An event Ann holds from a dated fact of a document restricted to her project, dated as given, which Bo may not
 *  see. */
export async function hiddenEvent(w: World, date = "2026-03-01"): Promise<Event> {
  return attestedEvent(w, captured(w, { restrictedTo: [PROJECT_A] }), date);
}

/** The live version of a document. */
export const versionOf = (w: World, document: string) =>
  value(readBundle(w.intake.hold, w.ctx.ann, document as Id<string>)).version;

/** A passage of the whole document. */
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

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
export const COPY = { declared: "official", saysOfItself: [], currentThrough: null } as const;

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind = "body", label = "Port Ellery Selectboard"): Promise<EntityId> {
  return (await wrote(w, createEntity, { kind, label, aliases: [] })).entity;
}

/** The arguments of a declaration: a statute held as the text given, issued by the name given, its period unstated,
 *  each overridable. */
export function declaration(text: CitedPassage | readonly CitedPassage[], over: Record<string, unknown> = {}) {
  return {
    citation: "P.E.B.L. § 12",
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: Array.isArray(text) ? text : [text] },
    copy: COPY,
    period: { start: UNSTATED, end: UNSTATED },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the harbour under it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
    ...over,
  };
}

/** Declares a norm as Ann, from a fresh document unless one is given, and answers it. */
export async function norm(
  w: World,
  over: Record<string, unknown> = {},
  document: string = captured(w),
  ctx: CallContext = w.ctx.ann,
): Promise<Norm> {
  return wrote(w, declareNorm, declaration(whole(document), over), ctx);
}

/** A team-wide norm resting on a hidden project's material, by the one way there is to one (`jppjc8`): declares a
 *  policy restricted to `PROJECT_A` as Ann (the declaration given, its text the passages given), lets `attach` record
 *  what rests on it while it is restricted, then releases it to the team as Ada, an owner of the project, and answers it as declared. */
export async function released(
  w: World,
  text: CitedPassage | readonly CitedPassage[],
  over: Record<string, unknown> = {},
  attach: (n: Norm) => Promise<unknown> = async () => undefined,
): Promise<Norm> {
  const n = await wrote(
    w,
    declareNorm,
    declaration(text, { kind: "policy", citation: "HSO 4/21", ...over, restrictedTo: [PROJECT_A] }),
  );
  await attach(n);
  value(releaseNorm(w.layers.policies, w.ctx.ada, { norm: n.id as never, reason: "The order was published." }));
  return n;
}

/** Holds a portion of the norm at the path, its passage the norm's first text passage. */
export async function portion(w: World, n: Norm, path: string): Promise<void> {
  const text = n.held.state === "text" ? n.held.text : [];
  const first = text[0];
  if (first === undefined) assert.fail("the norm holds text");
  await wrote(w, holdPortion, { norm: n.id, path, passage: first, requires: [] });
}

/** Holds an event of the kind given, attested by Ann's testimony stating the date given (or none). */
export async function event(
  w: World,
  date: string | { readonly value: string; readonly precision: "edtf"; readonly zone: string } | null = "2026-03-01",
  kind = "enactment",
  concerns: readonly string[] = [],
): Promise<Event> {
  const held = await call(w.caller, w.ctx.ann, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date } },
    where: null,
    concerns,
    within: null,
  } as never);
  return value(held).written;
}

/** States by testimony that the event has the status, dated only where told; answers the event. */
export async function stated(w: World, id: string, status: string, date: string | null = null): Promise<Event> {
  const held = await call(w.caller, w.ctx.ann, setStatus, {
    event: id,
    status,
    attestation: { testimony: { basis: "The notice says so.", date } },
  } as never);
  return value(held).written;
}

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** A proposal's id in the form work makes, under which nothing is held. */
export const UNHELD_PROPOSAL = `proposal-${"0".repeat(32)}`;
