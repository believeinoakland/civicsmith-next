// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with a
// package of documents (team-wide in the corpus) and one of inquiries; the ops kernel with callers admitted through it; the dimensions'
// registry; entities, traverse, time, calendar, money and this package started over them as the composition root
// would; the scheduler and the work kernel; `kernel/instance` and `kernel/members` started, whose team fiscal year and
// contribute readers money and this package are given; a test jurisdiction; and fakes of the exact slot types they declare.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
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
  type Op,
  type PackageOps,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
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
  type MechanicalOperation,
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
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACTS_PACKAGE } from "@civicsmith/substrate-contracts";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  type FigureReader,
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  type Money,
  type MoneyFactId,
  type PositionReader,
  recordFact,
  registerFigureReader,
  registerHypothesisTest,
  registerKeptReader,
  sayWhetherSame,
  startMoney,
} from "@civicsmith/substrate-money";
import {
  type DatedFactId,
  type Event,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest as registerTimeHypothesisTest,
  relateEvents,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { MONEY_SUMS_PACKAGE, type MoneySums, registerPositionReader, startMoneySums } from "../../contract.ts";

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

/** A clock that stands still until a case moves it, or moves on by `tick` milliseconds at each reading that the package
 *  under test makes of it (`slowed`). What the packages beneath it read moves nothing, so that how many consumers they
 *  have never spends the scheduler's budget before the detectors run. */
export type TestClock = Clock & { advance(milliseconds: number): void; tick: number };

function testClock(start = Date.UTC(2026, 11, 21, 17, 30, 0, 250)): TestClock {
  let now = start;
  const clock: TestClock = {
    tick: 0,
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
  };
  return clock;
}

const slowed = (clock: TestClock): Clock => ({
  now() {
    clock.advance(clock.tick);
    return clock.now();
  },
});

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
const INQUIRIES: PackageDeclaration<"corpus"> = { ...DOCS, name: pkg("slice-inquiry"), idKinds: [INQ] };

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
  readonly sums: MoneySums;
  readonly time: Time;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly scheduler: Scheduler;
  readonly instance: InstanceRoot;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly inquiries: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** Whether a litigation hold stands, whatever is asked of. */
  readonly holds: { stands: boolean };
  /** What is done once, while the record next answers whether a document holds a passage. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which the package that owns documents puts another file in the place of one's. */
  readonly replaces: MechanicalOperation;
  /** Ids the hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** The documents whose text is kept inside the team. */
  readonly keptTexts: Set<string>;
  /** Each caller's position in a project, by `caller project`, as `kernel/authority` would answer it. */
  readonly positions: Map<string, ReturnType<PositionReader>>;
  /** Actors the contribute reader says hold contribute, beside what `kernel/members` answers. */
  readonly contributors: Set<string>;
  /** Changes the town's profile from now on, as an active profile's edit would: every reader reads it afresh. Another
   *  profile may be active beside it. */
  readonly reprofile: (edit: (town: typeof HARBOR) => object, beside?: (town: typeof HARBOR) => object) => void;
};

export type Options = {
  /** Registers money's test of hypotheses, and this package's reader of positions (each `true` unless said otherwise). */
  readonly hypothesisTest?: boolean;
  readonly positionReader?: boolean;
  /** Tells whether the words that a fact cites have its amount and its year or day; none is registered unless given. */
  readonly figureReader?: FigureReader;
  /** The town's profile as changed for the case (the town's own unless given). */
  readonly profile?: (town: typeof HARBOR) => object;
};

/** Binds every package as the composition root would and starts money. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const storeName = value(parseStoreName("harbor-team"));
  const store = value(openStore(state.storage, storeName, clock, randomness));
  const holds = { stands: false };
  value(registerHoldCheck(store, async () => holds.stands));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  value(
    registerProjectReader(record, (project) =>
      project === PROJECT_A || project === PROJECT_B ? { owners: [actor("ada")] } : null,
    ),
  );
  value(registerUseReader(record, () => ({ use: "released" })));
  const meanwhile: World["meanwhile"] = { run: null };
  // Of a person or an organisation only Ann is told what went, as who alone could see each document that was removed.
  value(registerWentReader(record, (who) => who.caller === actor("ann")));
  value(
    registerPassageReader(record, async () => {
      const { run } = meanwhile;
      meanwhile.run = null;
      await run?.();
      return { ok: true, within: "inside" };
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
  const replaces = value(declareMechanicalOperation(docsHold, "replace_file", ["last_updated"]));
  const inquiries = {
    store: value(bindPackage(store, INQUIRIES)),
    hold: value(bindRecordPackage(record, stores.corpus, INQUIRIES, [INQ_TYPE])),
  };
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));
  const town = options.profile === undefined ? HARBOR : options.profile(HARBOR);
  let current = jurisdiction(town);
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
  const traverse = value(startTraverse(value(bindOpsPackage(ops, TRAVERSE_PACKAGE)), dimensionsReader(dimensions)));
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
  const common = { entities, time, traverse, jurisdiction: () => current, clock };
  const fiscalYear = teamFiscalYearReader(instance);
  const money = value(
    startMoney({
      store: value(bindPackage(store, MONEY_PACKAGE)),
      ops: value(bindOpsPackage(ops, MONEY_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, MONEY_PACKAGE)),
      record: value(bindRecordPackage(record, stores.meaning, MONEY_PACKAGE, [])),
      work: value(bindWorkPackage(work, MONEY_PACKAGE.name, MONEY_WORK_KINDS as never)),
      ...common,
      fiscalYear,
      position: (ctx, project) => positions.get(`${ctx.caller} ${project}`) ?? null,
      fence: ({ sight }, project) => (sight.projects === "all" || sight.projects.includes(project) ? "open" : "fenced"),
    }),
  );
  let whole: CallContext | null = null;
  const sumsHold = value(bindRecordPackage(record, stores.meaning, MONEY_SUMS_PACKAGE, []));
  const sums = value(
    startMoneySums({
      store: value(bindPackage(store, MONEY_SUMS_PACKAGE)),
      ops: value(bindOpsPackage(ops, MONEY_SUMS_PACKAGE)),
      record: sumsHold,
      scheduler: value(bindSchedulerPackage(scheduler, MONEY_SUMS_PACKAGE)),
      money,
      ...common,
      clock: slowed(clock),
      fiscalYear,
      contribute: (ctx) => contributors.has(ctx.caller) || fromMembers(ctx),
      whole: () => whole ?? assert.fail("the scheduler's context was asked for before everything had started"),
    }),
  );
  const keptTexts = new Set<string>();
  value(registerKeptReader(money, () => (given) => (keptTexts.has(given) ? () => true : null)));
  if (options.figureReader !== undefined) value(registerFigureReader(money, options.figureReader));
  const hypotheses = new Set<string>();
  if (options.hypothesisTest !== false) value(registerHypothesisTest(money, (id) => hypotheses.has(id)));
  const positions: World["positions"] = new Map([
    [`ann ${PROJECT_A}`, "joined"],
    [`ada ${PROJECT_A}`, "uninvited"],
    [`ivy ${PROJECT_A}`, "invited"],
  ]);
  if (options.positionReader !== false)
    value(registerPositionReader(sums, (ctx, project) => positions.get(`${ctx.caller} ${project}`) ?? null));
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [
        MONEY_PACKAGE.name,
        MONEY_SUMS_PACKAGE.name,
        TIME_PACKAGE.name,
        CALENDAR_PACKAGE.name,
        ENTITIES_PACKAGE.name,
        TRAVERSE_PACKAGE.name,
        INSTANCE_PACKAGE.name,
        CONTRACTS_PACKAGE.name,
      ],
    }),
  );
  whole = value(await admitCaller(ops, "scheduler"));
  await startScheduler(scheduler);
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    admin: value(await admitCaller(ops, "admin")),
    invited: value(await admitCaller(ops, "invited")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    scheduler: whole,
  };
  return {
    clock,
    money,
    sums,
    time,
    entities,
    caller,
    scheduler,
    instance,
    docs: { store: docsStore, hold: docsHold },
    inquiries,
    ctx,
    holds,
    meanwhile,
    replaces,
    hypotheses,
    keptTexts,
    contributors,
    positions,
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

/** A captured document held in the corpus, restricted to project A where asked; answers its id. */
export const document = (w: World, restricted: boolean | Id<string> = false): string =>
  bundle(w.docs, w, "document", restricted);

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expunged(w: World, document: string, ground: ExpungeGround): Promise<void> {
  const bundle = document as Id<string>;
  const { hold: docs, store } = w.docs;
  const by = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: w.ctx.admin.caller };
  const base = value(readBundle(docs, w.ctx.admin, bundle)).version;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(docs, tx, w.ctx.admin, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(docs, tx, w.ctx.admin, { bundle, versions: "every", ground, hold });
      }),
    ),
  );
}

/** Puts a copy in the place of a document's file, as follows the expunging of another document, and tells it. */
export async function givesWay(w: World, document: string, follows: string): Promise<void> {
  const { hold: docs, store } = w.docs;
  const by = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: w.ctx.admin.caller };
  const bundle = document as Id<string>;
  const file = { held: "large", path: "copy.txt", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        const asked = { bundle, follows: follows as Id<string>, file, operation: w.replaces, hold };
        value(replaceOriginal(docs, tx, w.ctx.admin, asked));
        return cascade(docs, tx, w.ctx.admin, { cause: "source_status", source: bundle });
      }),
    ),
  );
}

/** A document that states the day it was issued on. */
export async function issued(w: World, day: string): Promise<string> {
  const doc = document(w);
  await dated(w, doc, day);
  return doc;
}

/** Holds a day that a document states as its own, drawn for an inquiry that cites it; answers the dated fact's id. */
export async function dated(w: World, doc: string, day: string, ctx: CallContext = w.ctx.ann): Promise<DatedFactId> {
  const given = {
    document: doc,
    requestedBy: bundle(w.inquiries, w, "inquiry", true, [doc]),
    facts: [{ passage: onPage(doc), kind: "issued", value: day, method: "a member's reading", grade: "B" }],
  };
  const [fact] = await wrote(w, recordDatedFacts, given, ctx);
  return fact?.id ?? assert.fail("a day is held");
}

/** Says of facts that they state one figure, or each a figure of its own. */
export const said = (w: World, same: boolean, facts: readonly string[], ctx = w.ctx.ann) =>
  wrote(w, sayWhetherSame, { facts, same, reason: "Both name the March invoice." }, ctx);

/** A passage of one page of the document. */
export const onPage = (document: string, page = 1): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page}`, page: page - 1 } }) as unknown as CitedPassage;

/** A period of one day in the town's zone. */
export const day = (value: string) => ({ period: { value, precision: "day", zone: ZONE }, fiscal: null });

/** A single figure's value, or `null` for a range, or for none. */
export const valueOf = (figure: { readonly value?: string } | object | null): string | null =>
  figure !== null && "value" in figure && typeof figure.value === "string" ? figure.value : null;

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

/** Fires the scheduler once, as its alarm would. */
export const fireOnce = (w: World) => fire(w.scheduler);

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
