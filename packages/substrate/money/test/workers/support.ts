// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with a
// package of documents (team-wide in the corpus) and a package of inquiries; the ops kernel with callers admitted
// through it; the dimensions' registry; entities, traverse, time and money started over them as the composition root
// would; the scheduler and the work kernel; `kernel/instance` started, whose reader of the team's fiscal year money is
// given; a test jurisdiction; and fakes of the exact slot types money declares.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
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
  type IdKind,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  sha256,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import { INSTANCE_PACKAGE, type InstanceRoot, startInstance, teamFiscalYearReader } from "@civicsmith/kernel-instance";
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
  type ExpungedDocument,
  type PassageReader,
  registerPassageReader,
  registerWentReader,
} from "@civicsmith/kernel-passages";
import {
  type BundleType,
  bindRecordPackage,
  cascade,
  createRecord,
  declareBundleType,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  heldAndVisible,
  originalsOf,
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
import { CONTRACTS_PACKAGE } from "@civicsmith/substrate-contracts";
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
  type Event,
  holdEvent,
  registerHypothesisTest as registerTimeHypothesisTest,
  relateEvents,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE, type Traverse } from "@civicsmith/substrate-traverse";
import {
  type AdoptedBinding,
  type BindingKey,
  expungeTableFacts,
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  type Money,
  type MoneyFactId,
  type MoneyStart,
  recordFact,
  registerBindingResolver,
  registerHypothesisTest,
  registerKeptReader,
  registerLineReader,
  registerMoneyExpunged,
  startMoney,
  type TableKey,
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

const T = "TEST";
export const PROJECT_A = "PRJ-2026-0001" as Id<string>;
export const PROJECT_B = "PRJ-2026-0002" as Id<string>;
export const ZONE = "America/Los_Angeles";

/** A made-up town: its zone, its body, and the body's fiscal year, from July, named by the year it ends. */
export const HARBOR = {
  id: "test-harbor",
  name: "Harbor Town (test)",
  covers: ["Harbor Town"],
  test: true,
  time_zone: { value: ZONE, status: "researched", basis: T },
  language: { value: "en", basis: T },
  counterparties: [{ role: "Town Clerk", body: "Town of Harbor", level: "city", elected: false, basis: T }],
  fiscal_year: [
    { body: "Town of Harbor", start: "07-01", named_by: "end", label: "FY{end}", status: "researched", basis: T },
  ],
  spaces: {
    vendor: {
      label: "supplier number",
      forms: [
        {
          form: "V-######",
          pattern: { re: "V-?(\\d{1,6})" },
          normal: ["V-", { group: 1, unpad: true }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
      ],
    },
  },
};

function jurisdiction(...profiles: object[]): Jurisdiction {
  const combined = combine(profiles as Profile[]);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));

const DOC = value(declareIdKind("DOC", "sequential", null, false));
const INQ = value(declareIdKind("INQ", "sequential", null, false));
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
const typeOf = (name: string, kind: IdKind<string>): BundleType =>
  value(declareBundleType(name as ObjectTypeName, kind, [{ version: 1, headings: ["## Body" as Heading], machine }]));
const DOC_TYPE = typeOf("document", DOC);
const INQ_TYPE = typeOf("inquiry", INQ);

const DOCS: PackageDeclaration<"corpus"> = {
  name: pkg("slice-docs"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [],
};
const TABLES: PackageDeclaration<"meaning"> = {
  name: pkg("slice-tables"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
const INQUIRIES: PackageDeclaration<"corpus"> = {
  name: pkg("slice-inquiry"),
  scope: "corpus",
  tables: [],
  idKinds: [INQ],
  dependsOn: [],
};

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  admin: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  invited: { caller: actor("ivy"), class: "interface", actsFor: actor("ivy"), session: "s-4" as SessionId },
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
  ivy: { projects: [], skeleton: [PROJECT_A], administers: false },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<"ann" | "bo" | "admin" | "invited" | "sessionless" | "assistant" | "inRun" | "scheduler", CallContext>
>;

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly money: Money;
  readonly time: Time;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly traverse: Traverse;
  readonly instance: InstanceRoot;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly inquiries: { readonly store: PackageStore; readonly hold: RecordHold };
  /** The store of a package in meaning that holds tables. */
  readonly tables: PackageStore;
  readonly scheduler: Scheduler;
  readonly work: WorkKernel;
  /** Whether a call may see all that a run had read: any may, until a case says otherwise. */
  readonly reads: { seen: RunReads["seen"] };
  readonly ctx: Contexts;
  /** Ids the hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** Which places of a document lie in a text kept inside the team; none of one that isn't here. */
  readonly keptPlaces: Map<string, (place: Extent) => boolean>;
  /** Lines the line reader finds, for every caller unless `lineSight` names who may see it. */
  readonly lines: Set<string>;
  /** Lines the line reader finds only for the actors listed. */
  readonly lineSight: Map<string, readonly string[]>;
  /** Bindings the binding resolver answers as adopted, by `table:binding`, the actors who may see them, and since when
   *  each could read the table, for whom it isn't since before all else. */
  readonly bindings: Map<
    string,
    {
      readonly by: string;
      readonly seenBy: readonly string[] | "all";
      readonly since?: Readonly<Record<string, Instant>>;
    } & Pick<AdoptedBinding, "passage" | "standing" | "dated" | "membersOnly">
  >;
  /** The projects that every member may learn of; any other is hidden. */
  readonly discoverable: Set<string>;
  /** The documents, or `whole`, that a litigation hold stands over. */
  readonly holds: Set<string>;
  /** Puts a copy in the place of a document's file, as follows the expunging of another document, and tells it. */
  readonly givesWay: (document: string, follows: string) => Promise<void>;
  /** The ground of each document expunged, and, by the instant a file gave way, of the one it followed. */
  readonly grounds: Map<string, ExpungeGround["ground"]>;
  /** What happens once while an act waits for a passage to be judged. */
  readonly meanwhile: { then: (() => Promise<void>) | null };
  /** Why a captured document is held out of use, by its id; any other is released. */
  readonly heldFor: Map<string, string>;
  /** Whether a document's passages lie inside it, by its id; any other's do. */
  readonly inside: Map<string, boolean | null>;
  /** Changes the town's profile from now on, as an active profile's edit would: every reader reads it afresh. Another
   *  profile may be active beside it. */
  readonly reprofile: (edit: (town: typeof HARBOR) => object, beside?: (town: typeof HARBOR) => object) => void;
};

export type Options = {
  /** Registers the slots money declares (each `true` unless said otherwise). */
  readonly hypothesisTest?: boolean;
  readonly lineReader?: boolean;
  readonly bindingResolver?: boolean;
  /** Registers the record's reader of passages (`true` unless said otherwise). */
  readonly passageReader?: boolean;
  /** Whether the jurisdiction holds a time zone (`true` unless said otherwise). */
  readonly zone?: boolean;
  /** The town's profile as changed for the case (the town's own unless given). */
  readonly profile?: (town: typeof HARBOR) => object;
  readonly before?: (money: Money, start: MoneyStart) => void;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would and starts money. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const storeName = value(parseStoreName("harbor-team"));
  const store = value(openStore(state.storage, storeName, clock, randomness));
  const holds = new Set<string>();
  value(registerHoldCheck(store, async (over) => holds.has(over.form === "bundle" ? over.bundle : over.form)));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  // What went from a letter as confidential was of a document that Bo could not see.
  const grounds: World["grounds"] = new Map();
  value(
    registerWentReader(record, (ctx, _letter, until) => ctx.caller !== "bo" || grounds.get(until) !== "confidential"),
  );
  value(
    registerProjectReader(record, (project) =>
      project === PROJECT_A || project === PROJECT_B ? { owners: [actor("ada")] } : null,
    ),
  );
  const heldFor = new Map<string, string>();
  const inside = new Map<string, boolean | null>();
  const meanwhile: World["meanwhile"] = { then: null };
  value(
    registerUseReader(record, (document) => {
      const code = heldFor.get(document);
      return code === undefined ? { use: "released" } : { use: "held", code: code as ForeignCode };
    }),
  );
  if (options.passageReader !== false)
    value(
      registerPassageReader(record, async ({ document }) => {
        const { then } = meanwhile;
        meanwhile.then = null;
        await then?.();
        return boundsOf(inside.has(document) ? (inside.get(document) as boolean | null) : true);
      }),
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
  const docsStore = value(bindPackage(store, DOCS));
  const docsHold = value(bindRecordPackage(record, stores.corpus, DOCS, [DOC_TYPE]));
  const replacing = value(declareMechanicalOperation(docsHold, "replace_file", ["last_updated"]));
  const inquiriesStore = value(bindPackage(store, INQUIRIES));
  const tables = value(bindPackage(store, TABLES));
  const inquiriesHold = value(bindRecordPackage(record, stores.corpus, INQUIRIES, [INQ_TYPE]));
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));
  const { time_zone: _zone, ...zoneless } = HARBOR;
  const town = options.profile === undefined ? HARBOR : options.profile(HARBOR);
  let current = jurisdiction(options.zone === false ? zoneless : town);
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      () => current,
      (ctx, document) => heldAndVisible(docsHold, ctx, document).ok,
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
      schedulerStore as PackageStore,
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
      record: value(bindRecordPackage(record, stores.meaning, TIME_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: () => current,
      clock,
    }),
  );
  value(registerTimeHypothesisTest(time, () => false));
  const instance = value(
    startInstance(
      value(bindPackage(store, INSTANCE_PACKAGE)),
      value(bindOpsPackage(ops, INSTANCE_PACKAGE)),
      async () => [],
      clock,
    ),
  );
  const discoverable = new Set<string>();
  const start: MoneyStart = {
    store: value(bindPackage(store, MONEY_PACKAGE)),
    ops: value(bindOpsPackage(ops, MONEY_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, MONEY_PACKAGE)),
    record: value(bindRecordPackage(record, stores.meaning, MONEY_PACKAGE, [])),
    work: value(bindWorkPackage(work, MONEY_PACKAGE.name, MONEY_WORK_KINDS as never)),
    entities,
    time,
    traverse,
    jurisdiction: () => current,
    fiscalYear: teamFiscalYearReader(instance),
    position: ({ sight }, project) => {
      if (sight.projects === "all") return "uninvited";
      return sight.projects.includes(project) ? "joined" : discoverable.has(project) ? "uninvited" : null;
    },
    fence: ({ sight }, project) =>
      sight.projects === "all" || sight.projects.includes(project) || discoverable.has(project) ? "open" : "fenced",
    clock,
  };
  const money = value(startMoney(start));
  value(registerMoneyExpunged(money, value(bindSchedulerPackage(scheduler, MONEY_PACKAGE))));
  const hypotheses = new Set<string>();
  const keptPlaces = new Map<string, (place: Extent) => boolean>();
  value(registerKeptReader(money, () => (given) => keptPlaces.get(given) ?? null));
  const lines = new Set<string>();
  const lineSight = new Map<string, readonly string[]>();
  const bindings: World["bindings"] = new Map();
  if (options.hypothesisTest !== false) value(registerHypothesisTest(money, (id) => hypotheses.has(id)));
  if (options.lineReader !== false)
    value(
      registerLineReader(money, (ctx, line) => lines.has(line) && (lineSight.get(line)?.includes(ctx.caller) ?? true)),
    );
  if (options.bindingResolver !== false)
    value(
      registerBindingResolver(money, (ctx, table, binding) => {
        const held = bindings.get(`${table}:${binding}`);
        if (held === undefined || (held.seenBy !== "all" && !held.seenBy.includes(ctx.caller)))
          return { ok: true, value: null };
        const { by, seenBy: _seenBy, since, ...more } = held;
        const adopted: AdoptedBinding = {
          ...more,
          binding: binding as BindingKey,
          table: table as TableKey,
          adoptedBy: actor(by),
          at: since?.[ctx.caller] ?? ("2026-12-01T00:00:00.000Z" as Instant),
        };
        return { ok: true, value: adopted };
      }),
    );
  options.before?.(money, start);
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [
        MONEY_PACKAGE.name,
        TIME_PACKAGE.name,
        ENTITIES_PACKAGE.name,
        TRAVERSE_PACKAGE.name,
        INSTANCE_PACKAGE.name,
        CONTRACTS_PACKAGE.name,
      ],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    admin: value(await admitCaller(ops, "admin")),
    invited: value(await admitCaller(ops, "invited")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    inRun: value(await admitCaller(ops, "inRun")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    clock,
    money,
    time,
    entities,
    caller,
    reader,
    traverse,
    instance,
    docs: { store: docsStore, hold: docsHold },
    inquiries: { store: inquiriesStore, hold: inquiriesHold },
    tables,
    scheduler,
    work,
    reads,
    ctx,
    hypotheses,
    keptPlaces,
    lines,
    lineSight,
    bindings,
    discoverable,
    heldFor,
    inside,
    holds,
    meanwhile,
    grounds,
    givesWay: (document, follows) => {
      const bundle = document as Id<string>;
      const by = { producedBy: { component: DOCS.name, version: "1.0.0" }, actor: ctx.admin.caller };
      return askHold(docsStore, { form: "bundle", bundle }, (hold) => {
        const file = { held: "large", path: "capture.bin", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
        const asked = { bundle, follows: follows as Id<string>, file, operation: replacing, hold };
        value(
          transact(docsStore, by, (tx) => {
            value(replaceOriginal(docsHold, tx, ctx.admin, asked));
            return cascade(docsHold, tx, ctx.admin, { cause: "source_status", source: bundle });
          }),
        );
        grounds.set(originalsOf(docsHold, bundle).gone.at(-1)?.at ?? "", grounds.get(follows) ?? "confidential");
      });
    },
    reprofile: (edit, beside) => {
      current = jurisdiction(edit(HARBOR), ...(beside === undefined ? [] : [beside(HARBOR)]));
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
  op: Op<A, T, C, "look" | "propose">,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
): Promise<T> {
  return value(await act(w, op, args, ctx)) as T;
}

/** Registers an entity and answers its id. */
export async function entity(
  w: World,
  kind: string,
  label: string,
  aliases: readonly string[] = [],
): Promise<EntityId> {
  return value(await act(w, createEntity, { kind, label, aliases })).written.entity;
}

function bundleText(type: string, cites: readonly string[]): string {
  return writeDocument(
    {
      id: "X-2026-0000",
      object_type: type,
      schema: `${type}@1`,
      title: "A document",
      current_state: "draft",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "harbor-team",
      references: cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Body\nText.\n",
  );
}

function bundle(
  held: { readonly store: PackageStore; readonly hold: RecordHold },
  w: World,
  type: string,
  restricted: boolean | Id<string>,
  cites: readonly string[] = [],
): string {
  let made: string | null = null;
  value(
    transact(
      held.store,
      { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: actor("ada") },
      (tx) => {
        const landed = promote(held.hold, tx, w.ctx.admin, {
          target: {
            create: type as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(restricted === false ? {} : { restrictedTo: [restricted === true ? PROJECT_A : restricted] }),
          },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: bundleText(type, cites), sha256: null },
            // What was captured is a large file, so whether the document is in use is asked for.
            ...(type === "document"
              ? [{ held: "large", path: "capture.bin", sha256: sha256(crypto.randomUUID()), bytes: 1000 } as const]
              : []),
          ],
          ...(type === "document" ? { capture: "capture.bin" } : {}),
          resolves: [],
        });
        if (!landed.ok) return { ok: false as const, code: landed.code };
        if (landed.value.landed !== "promoted") throw new Error("a creation diverged");
        made = landed.value.bundle;
        return { ok: true as const, value: true };
      },
    ),
  );
  if (made === null) throw new Error("no bundle was made");
  return made;
}

/** Gives an entity a supplier number, held from 2000 through 2099. */
export async function supplier(w: World, entity: string, number: string): Promise<void> {
  const valid = { valid: { from: "2000-01-01", to: "2099-12-31", precision: "day" } };
  value(await act(w, addIdentifier, { entity, space: "vendor", value: number, valid, basis: null }));
}

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expungeDocument(w: World, document: string, ground: ExpungeGround): Promise<void> {
  const target = document as Id<string>;
  const { hold: docs, store } = w.docs;
  const by = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: w.ctx.admin.caller };
  const base = value(readBundle(docs, w.ctx.admin, target)).version;
  await askHold(store, { form: "bundle", bundle: target }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(docs, tx, w.ctx.admin, { bundle: target, base, reason: "It may not be held." }));
        return expungeHistory(docs, tx, w.ctx.admin, { bundle: target, versions: "every", ground, hold });
      }),
    ),
  );
  w.grounds.set(document, ground.ground);
}

/** Lets go of the facts written through a binding of a table, as the package that holds the table does once its document
 *  is marked, and once it is removed; or, with a file, once the one that
 *  the document had until then gave way on that ground. */
export async function forgetTable(
  w: World,
  table: string,
  binding: string,
  document: string,
  file?: { readonly until: Instant; readonly ground: ExpungeGround },
): Promise<void> {
  const by = { producedBy: { component: TABLES.name, version: "1.0.0" }, actor: w.ctx.scheduler.caller };
  const of = { table: table as TableKey, binding: binding as BindingKey };
  await askHold(w.tables, { form: "bundle", bundle: document as Id<string> }, (hold) => {
    const went = file === undefined ? { went: "document" } : { went: "file", until: file.until };
    const gone = {
      ...went,
      document: document as Id<string>,
      ground: file?.ground ?? { ground: "confidential" },
      by: w.ctx.admin.caller,
      hold,
    };
    for (const expunged of [null, gone as ExpungedDocument])
      value(
        transact(w.tables, by, (tx) => {
          expungeTableFacts(w.money, tx, of, expunged);
          return { ok: true as const, value: true };
        }),
      );
  });
}

/** Money's own tables, held through a second handle on the case's storage. */
export const heldApart = (state: DurableObjectState): PackageStore => {
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
  return value(bindPackage(store, MONEY_PACKAGE));
};

/** A captured document held in the corpus, restricted to project A where asked; answers its id. */
export const document = (w: World, restricted: boolean | Id<string> = false): string =>
  bundle(w.docs, w, "document", restricted);

/** An inquiry held in the corpus, restricted to project A where asked, citing the ids given; answers its id. */
export const inquiry = (w: World, restricted = false, cites: readonly string[] = []): string =>
  bundle(w.inquiries, w, "inquiry", restricted, cites);

/** A passage of one page of the document. */
export const onPage = (document: string, page = 1): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page}`, page: page - 1 } }) as unknown as CitedPassage;

/** A passage of the whole document. */
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** A period of one day in the town's zone. */
export const day = (value: string) => ({ period: { value, precision: "day", zone: ZONE }, fiscal: null });

/** A single figure's value, or `null` for a range. */
export const valueOf = (figure: { readonly value?: string } | object): string | null =>
  "value" in figure && typeof figure.value === "string" ? figure.value : null;

/** A fact's arguments: a paid actual payment of $1,000.00 on the cash basis, in March 2026's first day, from page 1 of
 *  the document given, typed by a member; the fields given replace these. */
export function factArgs(doc: string, fields: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    figure: "$1,000.00",
    kind: "payment",
    phase: "actual",
    stage: "paid",
    adjusts: null,
    basis: "cash",
    period: day("2026-03-01"),
    standing: null,
    debtPart: null,
    payer: { stated: false },
    payee: { stated: false },
    balanceClass: null,
    buys: null,
    concerns: [],
    source: { passage: onPage(doc) },
    method: "typed",
    inquiry: null,
    ...fields,
  };
}

/** Records a fact as the context given and answers its id. */
export async function fact(
  w: World,
  doc: string,
  fields: Record<string, unknown> = {},
  ctx: CallContext = w.ctx.ann,
): Promise<MoneyFactId> {
  return (await wrote(w, recordFact, factArgs(doc, fields), ctx)).fact;
}

/** A side naming an entity. */
export const party = (entity: string, more: Record<string, unknown> = {}) => ({ stated: true, entity, ...more });

/** Holds an event of the kind given, attested by a member's testimony stating the date given; answers it. */
export async function event(w: World, kind: string, date: string, concerns: readonly string[] = []): Promise<Event> {
  return wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date } },
    where: null,
    concerns,
    within: null,
  });
}

/** Relates two events by one of time's kinds, on a member's testimony. */
export async function relate(w: World, from: string, to: string, kind: string): Promise<void> {
  await wrote(w, relateEvents, {
    from,
    to,
    kind,
    attestation: { testimony: { basis: "The record says so.", date: null } },
  });
}

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** A table's or a binding's key: 64 hexadecimal characters. */
export const hex = (c: string) => c.repeat(64);

/** Makes every marking of a proposal's uptake fail, as a storage failure would; answers what puts it right. */
export function failUptakes(state: DurableObjectState): () => void {
  const db = state.storage.sql;
  const [table] = db
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%money%\\_proposal' ESCAPE '\\'")
    .toArray();
  if (table === undefined) assert.fail("no table of proposals is held");
  db.exec(
    `CREATE TRIGGER fail_uptakes BEFORE UPDATE ON "${table.name}" BEGIN SELECT RAISE(ABORT, 'uptakes fail'); END`,
  );
  return () => void db.exec("DROP TRIGGER fail_uptakes");
}

/** Copies a fact held as many times as asked, each under an id of 20 characters that begins as given, written behind
 *  money's back. */
export function copies(state: DurableObjectState, of: string, prefix: string, n: number): void {
  const db = state.storage.sql;
  const [table] = db
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%money%\\_fact' ESCAPE '\\'")
    .toArray();
  const columns = db
    .exec(`SELECT name FROM pragma_table_info('${table?.name}') WHERE name <> 'id'`)
    .toArray()
    .map((one) => String(one.name))
    .join(", ");
  db.exec(
    `WITH RECURSIVE k(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM k WHERE i < ${n}) INSERT INTO "${table?.name}" (id, ${columns}) SELECT '${prefix}' || printf('%0${20 - prefix.length}d', i), ${columns} FROM k, "${table?.name}" WHERE id = '${of}'`,
  );
}
