// Helpers shared by the cases run in workerd: a store over the case's own object, the record bound in every scope with
// a package of documents (team-wide in the corpus) and a package of findings that cite events (team-wide in meaning),
// the ops kernel with callers admitted through it, the dimensions' registry, entities and traverse started over them,
// the scheduler and the work kernel, a test jurisdiction combined by `found/jurisdictions`, and time and calendar started.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { validAt } from "@civicsmith/found-civil-time";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionsReader,
  dimensionsReader,
  type Relationship,
  type RelationshipId,
  registerDimension,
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
import { type PassageReader, registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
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
  purge,
  registerHoldCheck,
  type Store,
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
  type DatedFact,
  type Event,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import {
  CALENDAR_PACKAGE,
  type Calendar,
  type CalendarStart,
  type OfficeRead,
  registerGoverningLines,
  registerOfficeReader,
  startCalendar,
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

export const DAY = 86_400_000;
const T = "TEST";
export const PROJECT_A = "PRJ-2026-0001" as Id<string>;
/** A project that neither Ann nor Bo is in. */
export const PROJECT_B = "PRJ-2026-0002" as Id<string>;

/** A made-up town: its zone, a weekend, a counterparty with hours, two holiday entries, a deadline counted in calendar
 *  days and one in business days, and a body's recurrence. */
export const HARBOR = {
  id: "test-harbor",
  name: "Harbor Town (test)",
  covers: ["Harbor Town"],
  test: true,
  time_zone: { value: "America/Los_Angeles", status: "researched", basis: T },
  weekend: { days: ["sat", "sun"], citation: "Test Code § 1", status: "researched", basis: T },
  counterparties: [
    {
      role: "Town Clerk",
      body: "Town of Harbor",
      level: "city",
      elected: false,
      hours: {
        weekly: ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "09:00", close: "17:00" })),
        status: "researched",
        basis: T,
      },
      basis: T,
    },
  ],
  action_kinds: [{ kind: "records_request", label: "a records request", tier: 2, laws: [], basis: T }],
  holidays: [
    { year: 2026, days: [{ date: "2026-12-25", name: "Christmas Day" }], status: "researched", basis: T },
    { year: 2027, days: [{ date: "2027-01-01", name: "New Year's Day" }], status: "researched", basis: T },
  ],
  deadlines: [
    {
      rule: "minutes_due",
      applies_to: "records_request",
      units: "days",
      amount: 10,
      count: "calendar",
      direction: "forward",
      starts: "known",
      citation: "Test Code § 2",
      status: "researched",
      basis: T,
    },
    {
      rule: "records_answer",
      applies_to: "records_request",
      units: "days",
      amount: 5,
      count: "business",
      direction: "forward",
      starts: "received",
      citation: "Test Code § 3",
      status: "researched",
      basis: "NOT_YET_REREAD",
    },
  ],
  recurrences: [
    {
      body: "Harbor Council",
      rrule: "FREQ=MONTHLY;BYDAY=2TU",
      dtstart: "2026-01-13T19:00",
      citation: "Test Code § 4",
      status: "researched",
      basis: T,
    },
  ],
};

/** The jurisdiction the given profiles combine into; a test profile it refuses is a defect of the fixture. */
export function jurisdiction(...profiles: object[]): Jurisdiction {
  const combined = combine(profiles as Profile[]);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));

const DOC = value(declareIdKind("DOC", "sequential", null, false));
const FIND = value(declareIdKind("FIND", "sequential", null, false));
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
const FIND_TYPE = typeOf("finding", FIND);

const DOCS: PackageDeclaration<"corpus"> = {
  name: pkg("slice-docs"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [],
};
const FINDINGS: PackageDeclaration<"meaning"> = {
  name: pkg("slice-findings"),
  scope: "meaning",
  tables: [],
  idKinds: [FIND],
  dependsOn: [],
};

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  admin: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  ada: { projects: "all", skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<"ann" | "bo" | "admin" | "sessionless" | "assistant" | "scheduler", CallContext>
>;

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly store: Store;
  readonly calendar: Calendar;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly scheduler: Scheduler;
  readonly findings: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** The documents held out of use, of those holding their captured bytes. */
  readonly outOfUse: Set<string>;
  /** How the passage reader answers for a document whose passages it does not find inside. */
  readonly passages: Map<string, "outside" | "untold">;
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
  /** Purges the rows keyed to one bundle, as expunging it does, no hold standing. */
  purgeBundle(bundle: string): Promise<void>;
  /** The documents that a litigation hold covers; while there is one, the hold's check of the whole store says that one
   *  stands. */
  readonly holds: Set<string>;
  /** The letters from which something went as confidential: of these, on a person or an organisation, ann alone is told. */
  readonly confided: Set<string>;
  /** What is done once, while the record next answers whether a document holds a passage. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which another file is put in the place of a document's. */
  readonly replaces: MechanicalOperation;
  /** Whether the hypothesis test calls an id a hypothesis. */
  readonly hypotheses: Set<string>;
  /** The lines a fake owner of `part_of` holds, each from one node to another over inclusive UTC days, `null` for an end
   *  that nothing states, when the world was asked for them; with `only`, read in a document limited to that project. */
  readonly lines: { from: string; to: string; fromDay: string; toDay: string | null; only?: Id<string> }[];
  /** The nodes of which that owner says that they have too many lines to answer. */
  readonly crowded: Set<string>;
  /** Each office that is read as another, or was made from a profile's entry, as the office reader answers it. */
  readonly offices: Map<string, OfficeRead>;
};

export type Options = {
  readonly passageReader?: boolean;
  readonly hypothesisTest?: boolean;
  /** Registers a fake owner of `part_of` as the governing lines, holding `World.lines`. */
  readonly governingLines?: boolean;
  readonly before?: (calendar: Calendar, entities: Entities, start: CalendarStart) => void;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would and starts time and calendar; time's hypothesis test is registered
 *  unless asked otherwise, as the record's passage reader is. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const storeName = value(parseStoreName("harbor-team"));
  const store = value(openStore(state.storage, storeName, clock, randomness));
  const holds = new Set<string>();
  value(registerHoldCheck(store, async (over) => (over.form === "bundle" ? holds.has(over.bundle) : holds.size > 0)));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  value(
    registerProjectReader(record, (project) =>
      project === PROJECT_A || project === PROJECT_B ? { owners: [actor("ada")] } : null,
    ),
  );
  const outOfUse = new Set<string>();
  const passages: World["passages"] = new Map();
  value(
    registerUseReader(record, (document) =>
      outOfUse.has(document) ? { use: "held", code: "scan_pending" as never } : { use: "released" },
    ),
  );
  const meanwhile: World["meanwhile"] = { run: null };
  const confided = new Set<string>();
  value(registerWentReader(record, (who, letter) => !confided.has(letter) || who.caller === ctx.ann.caller));
  if (options.passageReader !== false)
    value(
      registerPassageReader(record, async ({ document }) => {
        const { run } = meanwhile;
        meanwhile.run = null;
        await run?.();
        const answer = passages.get(document);
        return boundsOf(answer === "outside" ? false : answer === "untold" ? null : true);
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
  const findingsStore = value(bindPackage(store, FINDINGS));
  const findingsHold = value(bindRecordPackage(record, stores.meaning, FINDINGS, [FIND_TYPE]));
  const entitiesStore = value(bindPackage(store, ENTITIES_PACKAGE));
  const timeStore = value(bindPackage(store, TIME_PACKAGE));
  const timeHold = value(bindRecordPackage(record, stores.meaning, TIME_PACKAGE, []));
  const calendarStore = value(bindPackage(store, CALENDAR_PACKAGE));
  const calendarHold = value(bindRecordPackage(record, stores.meaning, CALENDAR_PACKAGE, []));
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));
  let current = jurisdiction(HARBOR);
  const entities = value(
    startEntities(
      entitiesStore,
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
      {
        get: async () => await state.storage.getAlarm(),
        set: async () => {},
        remove: async () => {},
      },
      schedulerStore as PackageStore,
      10_000,
    ),
  );
  const work = createWork(randomness);
  const time = value(
    startTime({
      store: timeStore,
      ops: value(bindOpsPackage(ops, TIME_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, TIME_PACKAGE)),
      record: timeHold,
      scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: () => current,
      clock,
    }),
  );
  const calendarStart: CalendarStart = {
    store: calendarStore,
    ops: value(bindOpsPackage(ops, CALENDAR_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, CALENDAR_PACKAGE)),
    record: calendarHold,
    scheduler: value(bindSchedulerPackage(scheduler, CALENDAR_PACKAGE)),
    entities,
    time,
    traverse,
    jurisdiction: () => current,
    clock,
  };
  const calendar = value(startCalendar(calendarStart));
  const offices: World["offices"] = new Map();
  value(registerOfficeReader(calendar, (_ctx, office) => offices.get(office) ?? { office, rule: null }));
  const lines: World["lines"] = [];
  const crowded: World["crowded"] = new Set();
  if (options.governingLines === true) {
    const ORGS = pkg("substrate-orgs-test");
    const [partOf] = value(
      registerDimension(
        value(
          bindDimensionPackage(dimensions, { name: ORGS, scope: "meaning", tables: [], idKinds: [], dependsOn: [] }),
        ),
        {
          recordTypes: [],
          relationshipKinds: [{ name: "part_of", graded: true, hubBound: 1000, class: "evidenced" }],
          removed: () => [],
          neighbours: ({ sight: { projects } }, ask) => {
            if (crowded.has(ask.node)) return { ok: true, value: { items: [], next: null, hub: { setSize: 1001 } } };
            const items: Relationship[] = lines.flatMap((line, i) => {
              if (line.from !== ask.node && line.to !== ask.node) return [];
              if (line.only !== undefined && projects !== "all" && !projects.includes(line.only)) return [];
              const valid = { valid: { from: line.fromDay, to: line.toDay, precision: "day", zone: "UTC" } } as const;
              const holds = ask.at === null ? "in" : validAt(valid, ask.at);
              if (holds === "out" || partOf === undefined) return [];
              return [
                {
                  id: `line-${i}` as RelationshipId,
                  from: line.from as Id<string>,
                  to: line.to as Id<string>,
                  kind: partOf,
                  owner: ORGS,
                  valid,
                  grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: "B" } },
                  undeterminedAt: holds !== "in",
                },
              ];
            });
            return { ok: true, value: { items, next: null, hub: null } };
          },
        },
      ),
    );
    if (partOf === undefined) throw new Error("the fake lines' kind was not named");
    value(registerGoverningLines(calendar, [partOf]));
  }
  const hypotheses = new Set<string>();
  if (options.hypothesisTest !== false) value(registerHypothesisTest(time, (id) => hypotheses.has(id)));
  options.before?.(calendar, entities, calendarStart);
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [CALENDAR_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    admin: value(await admitCaller(ops, "admin")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    clock,
    calendar,
    entities,
    caller,
    reader,
    scheduler,
    store,
    findings: { store: findingsStore, hold: findingsHold },
    docs: { store: docsStore, hold: docsHold },
    ctx,
    outOfUse,
    passages,
    setJurisdiction(j) {
      current = j;
    },
    async purgeBundle(bundle) {
      value(await purge(store, storeName, { form: "bundle", bundle: bundle as Id<string> }));
    },
    holds,
    meanwhile,
    confided,
    replaces,
    hypotheses,
    lines,
    crowded,
    offices,
  };
}

/** Calls one of calendar's (or a dependency's) ops as the caller package, as the context given (Ann's by default), with
 *  arguments from outside. */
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

/** Registers an entity and answers its id. */
export async function entity(
  w: World,
  kind: string,
  label: string,
  aliases: readonly string[] = [],
): Promise<EntityId> {
  return value(await act(w, createEntity, { kind, label, aliases })).written.entity;
}

/** An office of that label, made from the entry of the town's profile that names its role and body. */
export async function seeded(w: World, label: string, role = "Town Clerk", body = "Town of Harbor"): Promise<EntityId> {
  const office = await entity(w, "office", label);
  w.offices.set(office, { office, rule: { profile: HARBOR.id, entry: `counterparties/${role}/${body}` } });
  return office;
}

export function documentText(type: string, references: readonly JsonValue[]): string {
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
      references,
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Body\nText.\n",
  );
}

/** A captured document held in the corpus with its captured bytes, restricted to project A, or to the project named,
 *  where asked, citing the ids given; answers its id. */
export function document(w: World, restricted: boolean | Id<string> = false, cites: readonly string[] = []): string {
  let made: string | null = null;
  value(
    transact(
      w.docs.store,
      { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: actor("ada") },
      (tx) => {
        const landed = promote(w.docs.hold, tx, w.ctx.admin, {
          target: {
            create: "document" as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(restricted === false ? {} : { restrictedTo: [restricted === true ? PROJECT_A : restricted] }),
          },
          writer: { writer: "authored" },
          files: [
            {
              held: "inline",
              path: "bundle.md",
              text: documentText(
                "document",
                cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
              ),
              sha256: null,
            },
            { held: "large", path: "capture.bin", sha256: sha256("captured"), bytes: 1000 },
          ],
          capture: "capture.bin",
          resolves: [],
        });
        if (!landed.ok) return { ok: false as const, code: landed.code };
        if (landed.value.landed !== "promoted") throw new Error("a creation diverged");
        made = landed.value.bundle;
        return { ok: true as const, value: true };
      },
    ),
  );
  if (made === null) throw new Error("no document was made");
  return made;
}

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expungeDocument(w: World, document: string, ground: ExpungeGround): Promise<void> {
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

/** A finding held in meaning, team-wide or restricted to project A where asked, citing the ids given; answers its
 *  id. */
export function finding(w: World, cites: readonly string[], restricted = false, ctx = w.ctx.ann): string {
  let made: string | null = null;
  value(
    transact(
      w.findings.store,
      { producedBy: { component: pkg("slice-findings"), version: "1.0.0" }, actor: actor("ann") },
      (tx) => {
        const landed = promote(w.findings.hold, tx, ctx, {
          target: {
            create: "finding" as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(restricted ? { restrictedTo: [PROJECT_A] } : {}),
          },
          writer: { writer: "authored" },
          files: [
            {
              held: "inline",
              path: "bundle.md",
              text: documentText(
                "finding",
                cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
              ),
              sha256: null,
            },
          ],
          resolves: [],
        });
        if (!landed.ok) return { ok: false as const, code: landed.code };
        if (landed.value.landed !== "promoted") throw new Error("a creation diverged");
        made = landed.value.bundle;
        return { ok: true as const, value: true };
      },
    ),
  );
  if (made === null) throw new Error("no finding was made");
  return made;
}

/** A passage of the whole document. */
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** A passage of one page of the document. */
export const onPage = (document: string, page: number): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page}`, page: page - 1 } }) as unknown as CitedPassage;

/** Draws one dated fact from a document for a member's request, a finding citing it, and answers it. */
export async function datedFact(
  w: World,
  doc: string,
  date: unknown,
  kind = "meeting",
  grade: string | null = "B",
  page = 1,
  ctx = w.ctx.ann,
): Promise<DatedFact> {
  const request = finding(w, [doc], false, ctx);
  const facts = await wrote(
    w,
    recordDatedFacts,
    {
      document: doc,
      requestedBy: request,
      facts: [{ passage: onPage(doc, page), kind, value: date, method: "a member's reading", grade }],
    },
    ctx,
  );
  const fact = facts[0];
  if (fact === undefined) throw new Error("no dated fact was held");
  return fact;
}

/** A testimony attestation from outside. */
export const testimony = (basis: string, date: unknown = null) => ({ testimony: { basis, date } });

/** Holds an event of the kind given, attested by a member's testimony stating the date given; answers it. */
export async function event(
  w: World,
  kind = "meeting",
  date: unknown = "2026-12-01",
  concerns: readonly string[] = [],
  status = "scheduled",
): Promise<Event> {
  return wrote(w, holdEvent, {
    kind,
    status,
    attestation: testimony("I was in the room.", date),
    where: null,
    concerns,
    within: null,
  });
}

/** Fires the scheduler once, as its alarm would. */
export const fireOnce = (w: World) => fire(w.scheduler);

/** Calendar's own tables, held through a second handle on the world's storage. */
export const heldApart = (state: DurableObjectState): PackageStore =>
  value(
    bindPackage(
      value(
        openStore(state.storage, value(parseStoreName("harbor-team")), testClock(), {
          fill: (bytes) => crypto.getRandomValues(bytes),
        }),
      ),
      CALENDAR_PACKAGE,
    ),
  );

/** Writes to Calendar's own tables, as only what an earlier release left there, or two acts in one instant, could. */
export function writing(state: DurableObjectState, write: (tx: Transaction) => void): void {
  const by = { producedBy: { component: CALENDAR_PACKAGE.name, version: "test" }, actor: actor("ann") };
  value(
    transact(heldApart(state), by, (tx) => {
      write(tx);
      return { ok: true as const, value: null };
    }),
  );
}
