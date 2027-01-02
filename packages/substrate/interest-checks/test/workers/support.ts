// Helpers shared by the cases run in workerd: a store over the case's own object; the record with a package of documents
// (team-wide in the corpus); the ops kernel with callers admitted through it; entities, traverse, time, money and
// organisations started over them as the composition root would, with money's line reader filled from organisations; the
// scheduler; and the checks over all of these.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Heading,
  type Id,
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
import { registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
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
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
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
  type PositionReader,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  type Organisations,
  recordLine,
  registerHypothesisTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import {
  type DatedFact,
  type Event,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import {
  INTEREST_CHECKS_PACKAGE,
  type InterestChecks,
  type InterestChecksStart,
  registerPositionReader,
  startInterestChecks,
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

/** A clock that stands still until a case moves it, or moves on by `tick` milliseconds at each reading. */
export type TestClock = Clock & { advance(milliseconds: number): void; tick: number };

function testClock(start = Date.UTC(2026, 11, 21, 17, 30, 0, 250)): TestClock {
  let now = start;
  const clock: TestClock = {
    tick: 0,
    now: () => {
      const read = now;
      now += clock.tick;
      return read;
    },
    advance(milliseconds) {
      now += milliseconds;
    },
  };
  return clock;
}

export const PROJECT_A = "PRJ-2026-0001" as Id<string>;
export const PROJECT_B = "PRJ-2026-0002" as Id<string>;
const ZONE = "America/Los_Angeles";

/** A made-up town, with its zone. */
const HARBOR = {
  id: "test-harbor",
  name: "Harbor Town (test)",
  covers: ["Harbor Town"],
  test: true,
  time_zone: { value: ZONE, status: "researched", basis: "TEST" },
};

function jurisdiction(...profiles: object[]): Jurisdiction {
  const combined = combine(profiles as Profile[]);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const actor = (name: string) => value(parseActor(name));

const DOC = value(declareIdKind("DOC", "sequential", null, false));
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
const DOC_TYPE = value(
  declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: ["## Body" as Heading], machine }]),
);

const DOCS: PackageDeclaration<"corpus"> = {
  name: pkg("slice-docs"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [],
};

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  admin: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  invited: { caller: actor("ivy"), class: "interface", actsFor: actor("ivy"), session: "s-4" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [PROJECT_B], skeleton: [], administers: false },
  ada: { projects: "all", skeleton: [], administers: true },
  ivy: { projects: [], skeleton: [PROJECT_A], administers: false },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<Record<"ann" | "bo" | "admin" | "invited" | "sessionless" | "scheduler", CallContext>>;

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly checks: InterestChecks;
  readonly organisations: Organisations;
  readonly time: Time;
  readonly caller: PackageOps;
  readonly scheduler: Scheduler;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold; readonly replaces: MechanicalOperation };
  readonly ctx: Contexts;
  /** Ids time's hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** Actors the contribute reader says hold contribute. */
  readonly contributors: Set<string>;
  /** Each caller's position in a project, by `caller project`, as `kernel/authority` would answer it. */
  readonly positions: Map<string, ReturnType<PositionReader>>;
};

export type Options = {
  /** Registers time's hypothesis test, and the checks' position reader (each `true` unless said otherwise). */
  readonly hypothesisTest?: boolean;
  readonly positionReader?: boolean;
  readonly before?: (checks: InterestChecks, start: InterestChecksStart) => void;
};

/** Binds every package as the composition root would and starts the checks. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("harbor-team")), clock, randomness));
  value(registerHoldCheck(store, async () => false));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  value(
    registerProjectReader(record, (project) =>
      project === PROJECT_A || project === PROJECT_B ? { owners: [actor("ada")] } : null,
    ),
  );
  value(registerUseReader(record, () => ({ use: "released" })));
  // Of a person or an organisation only Ann is told what went, as who alone could see each document that was removed.
  value(registerWentReader(record, (who) => who.caller === actor("ann")));
  value(registerPassageReader(record, () => ({ ok: true, within: "inside" })));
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
  const schedulerStore = value(bindPackage(store, SCHEDULER_PACKAGE));
  const current = jurisdiction(HARBOR);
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
  const hypotheses = new Set<string>();
  if (options.hypothesisTest !== false) value(registerTimeHypothesisTest(time, (id) => hypotheses.has(id)));
  const contributors = new Set<string>();
  const money = value(
    startMoney({
      store: value(bindPackage(store, MONEY_PACKAGE)),
      ops: value(bindOpsPackage(ops, MONEY_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, MONEY_PACKAGE)),
      record: value(bindRecordPackage(record, stores.meaning, MONEY_PACKAGE, [])),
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
  const organisations = value(
    startOrganisations({
      store: value(bindPackage(store, ORGANISATIONS_PACKAGE)),
      ops: value(bindOpsPackage(ops, ORGANISATIONS_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, ORGANISATIONS_PACKAGE)),
      record: value(bindRecordPackage(record, stores.meaning, ORGANISATIONS_PACKAGE, [])),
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
  value(registerHypothesisTest(organisations, () => false));
  const start: InterestChecksStart = {
    store: value(bindPackage(store, INTEREST_CHECKS_PACKAGE)),
    ops: value(bindOpsPackage(ops, INTEREST_CHECKS_PACKAGE)),
    record: value(bindRecordPackage(record, stores.meaning, INTEREST_CHECKS_PACKAGE, [])),
    scheduler: value(bindSchedulerPackage(scheduler, INTEREST_CHECKS_PACKAGE)),
    entities,
    time,
    money,
    organisations,
    contribute: (ctx) => contributors.has(ctx.caller),
    clock,
  };
  const checks = value(startInterestChecks(start));
  const positions: World["positions"] = new Map([
    [`ann ${PROJECT_A}`, "joined"],
    [`bo ${PROJECT_B}`, "owner"],
    [`ada ${PROJECT_A}`, "uninvited"],
    [`ivy ${PROJECT_A}`, "invited"],
  ]);
  if (options.positionReader !== false)
    value(registerPositionReader(checks, (ctx, project) => positions.get(`${ctx.caller} ${project}`) ?? null));
  options.before?.(checks, start);
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [INTEREST_CHECKS_PACKAGE.name, ORGANISATIONS_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    admin: value(await admitCaller(ops, "admin")),
    invited: value(await admitCaller(ops, "invited")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    clock,
    checks,
    organisations,
    time,
    caller,
    scheduler,
    docs: { store: docsStore, hold: docsHold, replaces },
    ctx,
    hypotheses,
    contributors,
    positions,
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

function bundleText(cites: readonly string[]): string {
  return writeDocument(
    {
      id: "X-2026-0000",
      object_type: "document",
      schema: "document@1",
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

/** A captured document held in the corpus, restricted to project A where asked, citing the ids given; answers its
 *  id. */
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
            { held: "inline", path: "bundle.md", text: bundleText(cites), sha256: null },
            // What was captured is a large file, so whether the document is in use is asked for.
            { held: "large", path: "capture.bin", sha256: sha256(crypto.randomUUID()), bytes: 1000 },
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
  if (made === null) throw new Error("no bundle was made");
  return made;
}

/** Puts a copy in the place of a letter's file, as follows the expunging of another document: a second after whatever was
 *  done before, and one before what is done next. */
export async function givesWay(w: World, letter: string): Promise<void> {
  const { hold: record, replaces: operation, store } = w.docs;
  const by = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: actor("ada") };
  const [bundle, follows] = [letter, document(w)] as [Id<string>, Id<string>];
  const asked = { bundle: follows, base: value(readBundle(record, w.ctx.admin, follows)).version };
  const file = { held: "large", path: "copy.txt", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  w.clock.advance(1000);
  await askHold(store, { form: "bundle", bundle: follows }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(record, tx, w.ctx.admin, { ...asked, reason: "It may not be held." }));
        const ground = { ground: "unlawful_to_hold" } as const;
        return expungeHistory(record, tx, w.ctx.admin, { bundle: follows, versions: "every", ground, hold });
      }),
    ),
  );
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(replaceOriginal(record, tx, w.ctx.admin, { bundle, follows, file, operation, hold }));
        return cascade(record, tx, w.ctx.admin, { cause: "source_status", source: bundle });
      }),
    ),
  );
  w.clock.advance(1000);
}

/** Holds a document's own date as time holds it (a dated fact of kind `issued`), drawn for a member's request, a
 *  second document citing it. */
export async function dated(w: World, doc: string, date: string): Promise<DatedFact> {
  const [fact] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: document(w, false, [doc]),
    facts: [{ passage: onPage(doc), kind: "issued", value: date, method: "a member's reading", grade: "B" }],
  });
  if (fact === undefined) throw new Error("no dated fact was held");
  return fact;
}

/** A passage of one page of the document. */
export const onPage = (document: string, page = 1): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page}`, page } }) as unknown as CitedPassage;

/** A validity of days in the town's zone, either bound `null` for not stated. */
export const days = (from: string | null, to: string | null) => ({ valid: { from, to, precision: "day", zone: ZONE } });

/** A line's arguments: a holds line, as an employee, from the person to the office, held through 2025, on the member's
 *  own testimony; the fields given replace these. */
export function lineArgs(from: string, to: string, fields: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    kind: "holds",
    from,
    to,
    role: null,
    capacity: "employee",
    title: null,
    valid: days("2020-01-01", "2025-12-31"),
    basis: { testimony: { author: "ann", statement: "I saw the appointment." } },
    ...fields,
  };
}

/** Records a line as the context given and answers its id. */
export async function line(
  w: World,
  from: string,
  to: string,
  fields: Record<string, unknown> = {},
  ctx: CallContext = w.ctx.ann,
): Promise<string> {
  return (await wrote(w, recordLine, lineArgs(from, to, fields), ctx)).line;
}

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

/** Lets the object commit what it has written: the platform ends what never yields to a timer as one operation. */
const committed = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Fires the scheduler once, as its alarm would, apart from what came before and what comes after. */
export async function fireOnce(w: World) {
  await committed();
  const fired = await fire(w.scheduler);
  await committed();
  return fired;
}
