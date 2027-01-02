// Helpers shared by the cases run in workerd: a store over the case's own object, the record bound in every scope with
// a package of documents (team-wide in the corpus) and a package of findings that cite events (team-wide in meaning),
// the ops kernel with callers admitted through it, the dimensions' registry, entities and traverse started over them,
// the scheduler and the work kernel, a test jurisdiction combined by `found/jurisdictions`, and time started.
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
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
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
import {
  agedFlags,
  type BundleType,
  bindRecordPackage,
  cascade,
  cascadesSetOff,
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
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRunReads,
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
import { startTraverse, TRAVERSE_PACKAGE, type Traverse } from "@civicsmith/substrate-traverse";
import {
  type DatedFact,
  type Event,
  type EventId,
  holdEvent,
  recordDatedFacts,
  registerFollowReader,
  registerHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
  type TimeStart,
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
/** Another project, by its number under 100, which nobody here is in. */
export const otherProject = (number: number): Id<string> =>
  `PRJ-2026-01${String(number).padStart(2, "0")}` as Id<string>;
const isProject = (id: string): boolean => id === PROJECT_A || id.startsWith("PRJ-2026-01");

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
  /** The assistant in a run that Ann started over her project. */
  inRun: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: PROJECT_A } },
  },
  scheduler: { caller: actor("class:scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  ada: { projects: "all", skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<"ann" | "bo" | "admin" | "sessionless" | "assistant" | "inRun" | "scheduler", CallContext>
>;

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly store: Store;
  readonly time: Time;
  /** How what runs had read stands to a call: everything seen, until a case says otherwise. */
  readonly reads: { seen: RunReads["seen"] };
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly traverse: Traverse;
  readonly scheduler: Scheduler;
  readonly findings: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold; readonly replaces: MechanicalOperation };
  /** Whether a call may be told, on a person or an organisation, of what went from a letter. */
  readonly went: { told: boolean };
  readonly ctx: Contexts;
  /** The documents held out of use, of those holding their captured bytes. */
  readonly outOfUse: Set<string>;
  /** How the passage reader answers for a document whose passages it does not find inside. */
  readonly passages: Map<string, "outside" | "untold">;
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
  /** Purges the rows keyed to one bundle, as expunging it does, no hold standing. */
  purgeBundle(bundle: string): Promise<void>;
  /** The bundles a litigation hold stands over. */
  readonly holds: Set<string>;
  /** Whether the hypothesis test calls an id a hypothesis. */
  readonly hypotheses: Set<string>;
  /** The bodies a member follows, and whether the follow reader refuses. */
  readonly follows: { bodies: Set<string>; refuses: boolean };
};

export type Options = {
  readonly passageReader?: boolean;
  readonly hypothesisTest?: boolean;
  readonly followReader?: boolean;
  readonly before?: (time: Time, entities: Entities, start: TimeStart) => void;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would and starts time; the hypothesis test and the follow reader are
 *  registered unless asked otherwise, as the record's passage reader is. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const storeName = value(parseStoreName("harbor-team"));
  const store = value(openStore(state.storage, storeName, clock, randomness));
  const holds = new Set<string>();
  value(registerHoldCheck(store, async (over) => over.form === "bundle" && holds.has(over.bundle)));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  value(registerProjectReader(record, (project) => (isProject(project) ? { owners: [actor("ada")] } : null)));
  const outOfUse = new Set<string>();
  const passages: World["passages"] = new Map();
  value(
    registerUseReader(record, (document) =>
      outOfUse.has(document) ? { use: "held", code: "scan_pending" as never } : { use: "released" },
    ),
  );
  if (options.passageReader !== false)
    value(
      registerPassageReader(record, ({ document }) => {
        const answer = passages.get(document);
        return boundsOf(answer === "outside" ? false : answer === "untold" ? null : true);
      }),
    );
  const went = { told: true };
  value(registerWentReader(record, () => went.told));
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
  const reads: World["reads"] = { seen: () => () => true };
  value(registerRunReads(work, { seen: (of) => reads.seen(of) }));
  const timeStart: TimeStart = {
    store: timeStore,
    ops: value(bindOpsPackage(ops, TIME_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, TIME_PACKAGE)),
    record: timeHold,
    scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
    work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
    entities,
    jurisdiction: () => current,
    clock,
  };
  const time = value(startTime(timeStart));
  const hypotheses = new Set<string>();
  const follows = { bodies: new Set<string>(), refuses: false };
  if (options.hypothesisTest !== false) value(registerHypothesisTest(time, (id) => hypotheses.has(id)));
  if (options.followReader !== false)
    value(
      registerFollowReader(time, (_ctx, body) =>
        follows.refuses
          ? { ok: false, code: "follows_closed" as never }
          : { ok: true, value: follows.bodies.has(body) },
      ),
    );
  options.before?.(time, entities, timeStart);
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [TIME_PACKAGE.name, ENTITIES_PACKAGE.name, TRAVERSE_PACKAGE.name],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    admin: value(await admitCaller(ops, "admin")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    inRun: value(await admitCaller(ops, "inRun")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    clock,
    time,
    reads,
    entities,
    caller,
    reader,
    traverse,
    scheduler,
    store,
    findings: { store: findingsStore, hold: findingsHold },
    docs: { store: docsStore, hold: docsHold, replaces },
    went,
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
    hypotheses,
    follows,
  };
}

/** Calls one of time's (or a dependency's) ops as the caller package, as the context given (Ann's by default), with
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

/** A captured document held in the corpus with its captured bytes, restricted to project A where asked, or to the projects
 *  named, citing the ids given; answers its id. */
export function document(
  w: World,
  restricted: boolean | readonly Id<string>[] = false,
  cites: readonly string[] = [],
): string {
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
            ...(restricted ? { restrictedTo: restricted === true ? [PROJECT_A] : restricted } : {}),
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

/** Has the file of a document that stays give way to a copy, as the passage of another document, which is expunged on the
 *  ground given, is taken out of it. No hold stands on the document as that is done, whatever stands after. */
export async function givesWay(w: World, letter: string, ground: ExpungeGround): Promise<void> {
  const bundle = letter as Id<string>;
  const { hold: docs, store, replaces: operation } = w.docs;
  const follows = document(w) as Id<string>;
  w.clock.advance(1000);
  await expungeDocument(w, follows, ground);
  const file = { held: "large", path: "copy.bin", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  const by = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: w.ctx.admin.caller };
  const stood = w.holds.delete(letter);
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(replaceOriginal(docs, tx, w.ctx.admin, { bundle, follows, file, operation, hold }));
        return cascade(docs, tx, w.ctx.admin, { cause: "source_status", source: bundle });
      }),
    ),
  );
  if (stood) w.holds.add(letter);
  w.clock.advance(1000);
}

/** A finding held in meaning, team-wide or restricted to project A where asked, citing the ids given; answers its
 *  id. */
export function finding(w: World, cites: readonly string[], restricted = false): string {
  let made: string | null = null;
  value(
    transact(
      w.findings.store,
      { producedBy: { component: pkg("slice-findings"), version: "1.0.0" }, actor: actor("ann") },
      (tx) => {
        const landed = promote(w.findings.hold, tx, w.ctx.ann, {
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

/** The bundles flagged for re-evaluation that the context may see. */
export function flagged(w: World, ctx: CallContext = w.ctx.ann): readonly string[] {
  w.clock.advance(1);
  return agedFlags(w.findings.hold, ctx, 0, 0, 100).flags.map((flag) => flag.bundle);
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
): Promise<DatedFact> {
  const request = finding(w, [doc]);
  const facts = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: request,
    facts: [{ passage: onPage(doc, page), kind, value: date, method: "a member's reading", grade }],
  });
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

export const eventId = (e: Event): EventId => e.id;

/** The cascades set off in time's scope, as the record's feed keeps them: the cause and the source of each. */
export const cascadesFed = (w: World) =>
  value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100)).cascades.map(({ event }) => [
    event.cause,
    event.source,
  ]);

/** Fires the scheduler once, as its alarm would. */
export const fireOnce = (w: World) => fire(w.scheduler);

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

/** A proposal's id in the form work makes, under which nothing is held. */
export const UNHELD_PROPOSAL = `proposal-${"0".repeat(32)}`;

/** Makes every marking of a proposal's uptake fail, as a storage failure would; answers what puts it right. */
export function failUptakes(state: DurableObjectState): () => void {
  const db = state.storage.sql;
  const [table] = db
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%time%\\_proposal' ESCAPE '\\'")
    .toArray();
  if (table === undefined) assert.fail("no table of proposals is held");
  db.exec(
    `CREATE TRIGGER fail_uptakes BEFORE UPDATE ON "${table.name}" BEGIN SELECT RAISE(ABORT, 'uptakes fail'); END`,
  );
  return () => void db.exec("DROP TRIGGER fail_uptakes");
}

/** Time's own tables, held through a second handle on the world's storage. */
export const heldApart = (state: DurableObjectState): PackageStore =>
  value(
    bindPackage(
      value(
        openStore(state.storage, value(parseStoreName("harbor-team")), testClock(), {
          fill: (bytes) => crypto.getRandomValues(bytes),
        }),
      ),
      TIME_PACKAGE,
    ),
  );

/** Writes to Time's own tables, as only what an earlier release left there, or two acts in one instant, could. */
export function writing(state: DurableObjectState, write: (tx: Transaction) => void): void {
  const by = { producedBy: { component: TIME_PACKAGE.name, version: "test" }, actor: actor("ann") };
  value(
    transact(heldApart(state), by, (tx) => {
      write(tx);
      return { ok: true as const, value: null };
    }),
  );
}
