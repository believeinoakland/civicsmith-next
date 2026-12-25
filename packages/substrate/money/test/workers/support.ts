// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with a
// package of documents (team-wide in the corpus) and a package of inquiries; the ops kernel with callers admitted
// through it; the dimensions' registry; entities, traverse, time and money started over them as the composition root
// would; the scheduler and the work kernel; `kernel/instance` and `kernel/members` started, whose team fiscal year and
// contribute readers money is given; a test jurisdiction; and fakes of the exact slot types money declares.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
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
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  sha256,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import { INSTANCE_PACKAGE, type InstanceRoot, startInstance, teamFiscalYearReader } from "@civicsmith/kernel-instance";
import { contributeReader, MEMBERS_PACKAGE, startMembers } from "@civicsmith/kernel-members";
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
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  declareBundleType,
  heldAndVisible,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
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
import { bindWorkPackage, createWork, type WorkRequestId } from "@civicsmith/kernel-work";
import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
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
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  type Money,
  type MoneyFactId,
  type MoneyStart,
  type PositionReader,
  recordFact,
  registerBindingResolver,
  registerHypothesisTest,
  registerLineReader,
  registerPositionReader,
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
  Record<"ann" | "bo" | "admin" | "invited" | "sessionless" | "assistant" | "scheduler", CallContext>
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
  readonly scheduler: Scheduler;
  readonly instance: InstanceRoot;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly inquiries: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** Ids the hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** Lines the line reader finds, for every caller unless `lineSight` names who may see it. */
  readonly lines: Set<string>;
  /** Lines the line reader finds only for the actors listed. */
  readonly lineSight: Map<string, readonly string[]>;
  /** Bindings the binding resolver answers as adopted, by `table:binding`, and the actors who may see them. */
  readonly bindings: Map<
    string,
    { readonly by: string; readonly seenBy: readonly string[] | "all"; readonly passage?: CitedPassage }
  >;
  /** Why a captured document is held out of use, by its id; any other is released. */
  readonly heldFor: Map<string, string>;
  /** Whether a document's passages lie inside it, by its id; any other's do. */
  readonly inside: Map<string, boolean | null>;
  /** Each caller's position in a project, by `caller project`, as `kernel/authority` would answer it. */
  readonly positions: Map<string, ReturnType<PositionReader>>;
  /** Actors the contribute reader says hold contribute, beside what `kernel/members` answers. */
  readonly contributors: Set<string>;
  /** Changes the town's profile from now on, as an active profile's edit would: every reader reads it afresh. */
  readonly reprofile: (edit: (town: typeof HARBOR) => object) => void;
};

export type Options = {
  /** Registers the slots money declares (each `true` unless said otherwise). */
  readonly hypothesisTest?: boolean;
  readonly lineReader?: boolean;
  readonly bindingResolver?: boolean;
  readonly positionReader?: boolean;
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
  value(registerHoldCheck(store, async () => false));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  value(
    registerProjectReader(record, (project) =>
      project === PROJECT_A || project === PROJECT_B ? { owners: [actor("ada")] } : null,
    ),
  );
  const heldFor = new Map<string, string>();
  const inside = new Map<string, boolean | null>();
  value(
    registerUseReader(record, (document) => {
      const code = heldFor.get(document);
      return code === undefined ? { use: "released" } : { use: "held", code: code as ForeignCode };
    }),
  );
  if (options.passageReader !== false)
    value(
      registerPassageReader(record, ({ document }) =>
        boundsOf(inside.has(document) ? (inside.get(document) as boolean | null) : true),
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
  const docsStore = value(bindPackage(store, DOCS));
  const docsHold = value(bindRecordPackage(record, stores.corpus, DOCS, [DOC_TYPE]));
  const inquiriesStore = value(bindPackage(store, INQUIRIES));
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
  const time = value(
    startTime({
      store: value(bindPackage(store, TIME_PACKAGE)),
      ops: value(bindOpsPackage(ops, TIME_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, TIME_PACKAGE)),
      record: value(bindRecordPackage(record, stores.meaning, TIME_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      traverse,
      jurisdiction: () => current,
      clock,
    }),
  );
  value(
    startCalendar({
      store: value(bindPackage(store, CALENDAR_PACKAGE)),
      ops: value(bindOpsPackage(ops, CALENDAR_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, CALENDAR_PACKAGE)),
      record: value(bindRecordPackage(record, stores.meaning, CALENDAR_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, CALENDAR_PACKAGE)),
      entities,
      time,
      traverse,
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
  const members = value(
    startMembers(
      value(bindPackage(store, MEMBERS_PACKAGE)),
      value(bindOpsPackage(ops, MEMBERS_PACKAGE)),
      clock,
      randomness,
    ),
  );
  const fromMembers = contributeReader(members.root);
  const contributors = new Set<string>();
  const start: MoneyStart = {
    store: value(bindPackage(store, MONEY_PACKAGE)),
    ops: value(bindOpsPackage(ops, MONEY_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, MONEY_PACKAGE)),
    record: value(bindRecordPackage(record, stores.meaning, MONEY_PACKAGE, [])),
    scheduler: value(bindSchedulerPackage(scheduler, MONEY_PACKAGE)),
    work: value(bindWorkPackage(work, MONEY_PACKAGE.name, MONEY_WORK_KINDS as never)),
    entities,
    time,
    traverse,
    jurisdiction: () => current,
    fiscalYear: teamFiscalYearReader(instance),
    contribute: (ctx) => contributors.has(ctx.caller) || fromMembers(ctx),
    clock,
  };
  const money = value(startMoney(start));
  const hypotheses = new Set<string>();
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
        const adopted: AdoptedBinding = {
          binding: binding as BindingKey,
          table: table as TableKey,
          adoptedBy: actor(held.by),
          at: "2026-12-01T00:00:00.000Z" as never,
          ...(held.passage === undefined ? {} : { passage: held.passage }),
        };
        return { ok: true, value: adopted };
      }),
    );
  const positions: World["positions"] = new Map([
    [`ann ${PROJECT_A}`, "joined"],
    [`ada ${PROJECT_A}`, "uninvited"],
    [`ivy ${PROJECT_A}`, "invited"],
  ]);
  if (options.positionReader !== false)
    value(registerPositionReader(money, (ctx, project) => positions.get(`${ctx.caller} ${project}`) ?? null));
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
        CALENDAR_PACKAGE.name,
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
    scheduler,
    instance,
    docs: { store: docsStore, hold: docsHold },
    inquiries: { store: inquiriesStore, hold: inquiriesHold },
    ctx,
    hypotheses,
    lines,
    lineSight,
    bindings,
    contributors,
    heldFor,
    inside,
    positions,
    reprofile: (edit) => {
      current = jurisdiction(edit(HARBOR));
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

/** A captured document held in the corpus, restricted to project A where asked; answers its id. */
export const document = (w: World, restricted: boolean | Id<string> = false): string =>
  bundle(w.docs, w, "document", restricted);

/** An inquiry held in the corpus, restricted to project A where asked, citing the ids given; answers its id. */
export const inquiry = (w: World, restricted = false, cites: readonly string[] = []): string =>
  bundle(w.inquiries, w, "inquiry", restricted, cites);

/** A passage of one page of the document. */
export const onPage = (document: string, page = 1): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page}`, page } }) as unknown as CitedPassage;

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

/** Fires the scheduler once, as its alarm would. */
export const fireOnce = (w: World) => fire(w.scheduler);

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** A table's or a binding's key: 64 hexadecimal characters. */
export const hex = (c: string) => c.repeat(64);

/** A detector over the amounts, its one parameter citing what is given. */
export const detector = (cites: unknown) => ({
  detector: null,
  label: "Share paid",
  population: { subject: "pattern", kinds: null, phases: null },
  condition: {
    method: "bio-calc/1",
    inputs: [
      { name: "facts", kind: "table" },
      { name: "share", kind: "figure" },
    ],
    steps: [
      { op: "sum", as: "part", from: "facts", field: "amount" },
      { op: "ratio", as: "portion", numerator: "part", denominator: "part" },
      { op: "compare", as: "past", a: "portion", b: "share" },
    ],
    output: "past",
  },
  parameters: [{ name: "share", value: "0.5", cites }],
  denominator: "the amounts",
  derivation: "the amounts over themselves",
});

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
