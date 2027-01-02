// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with a
// package of documents (team-wide in the corpus); the ops kernel with callers admitted through it; the dimensions'
// registry; entities, traverse, time, money and organisations started over them as the composition root would, with
// money's line reader filled from organisations; and people over all of these, with fakes of the exact slot types it
// declares.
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
  type Instant,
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
import { type PassageReader, registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
import {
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
  type HoldCheck,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  type Store,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
import {
  addIdentifier,
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  registerEntitiesExpunged,
  registerPassageJudge,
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
  type Binding,
  PEOPLE_PACKAGE,
  type People,
  type PeopleStart,
  registerBindingReader,
  registerPeopleExpunged,
  registerSourceReader,
  startPeople,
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
/** The name the team's store goes by. */
export const TEAM = value(parseStoreName("harbor-team"));
export const ZONE = "America/Los_Angeles";

/** A made-up town: its zone, two offices its profile names, and a space for its legislative system's ids. */
export const HARBOR = {
  id: "test-harbor",
  name: "Harbor Town (test)",
  covers: ["Harbor Town"],
  test: true,
  time_zone: { value: ZONE, status: "researched", basis: T },
  language: { value: "en", basis: T },
  counterparties: [
    { role: "Town Clerk", body: "Town of Harbor", level: "city", elected: false, basis: T },
    { role: "Mayor", body: "Town of Harbor", level: "city", elected: true, basis: T },
  ],
  lawful_demands: [
    {
      kind: "records_subpoena",
      label: "a subpoena for a person's details",
      covers: ["home_address"],
      within: { amount: 5, units: "days" },
      citation: "Test Stat. § 1.2",
      status: "researched",
      basis: T,
    },
  ],
  spaces: {
    person: {
      label: "a person's id in the legislative system",
      forms: [
        {
          form: "P-####",
          pattern: { re: "P-?(\\d{1,6})" },
          normal: ["P-", { group: 1, unpad: true }],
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
  apart: { caller: actor("eve"), class: "interface", actsFor: actor("eve"), session: "s-5" as SessionId },
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  adminAway: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: null, away: true },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

/** The members of the team, by their handles. */
const MEMBERS: ReadonlySet<string> = new Set(
  Object.values(CALLERS).flatMap((one) => (one.class === "interface" ? [one.caller] : [])),
);

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [PROJECT_B], skeleton: [], administers: false },
  eve: { projects: [PROJECT_B], keptAway: [PROJECT_A], skeleton: [], administers: false },
  ada: { projects: "all", skeleton: [], administers: true },
  ivy: { projects: [], skeleton: [PROJECT_A], administers: false },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<
  Record<
    "ann" | "bo" | "admin" | "invited" | "sessionless" | "apart" | "away" | "adminAway" | "assistant" | "scheduler",
    CallContext
  >
>;

/** Everything a case starts from. */
export type World = {
  /** The team's database, for the package that exports it. */
  readonly database: Store;
  readonly clock: TestClock;
  readonly people: People;
  readonly organisations: Organisations;
  readonly time: Time;
  readonly entities: Entities;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly scheduler: Scheduler;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** Ids the hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** Sources the source reader holds, each with the actors who may see it. */
  readonly sources: Map<string, readonly string[]>;
  /** Members who have left the team since. */
  readonly left: Set<string>;
  /** When each who joined later than the rest did. */
  readonly joined: Map<string, Instant>;
  /** What binds people, as the obligations fake answers. */
  readonly bindings: Map<string, readonly Binding[]>;
  /** Puts another file in the place of a document's own, by the act that expunged the document named, as the removal of a
   *  passage from a letter does. */
  readonly givesWay: (document: string, follows: string) => Promise<void>;
  /** The ground of each document expunged, and, by the instant a file gave way, of the one it followed. */
  readonly grounds: Map<string, ExpungeGround["ground"]>;
  /** What happens once while an act waits for a passage to be judged. */
  readonly meanwhile: { then: (() => Promise<void>) | null };
  /** Why a captured document is held out of use, by its id; any other is released. */
  readonly heldFor: Map<string, string>;
  /** Whether a document's passages lie inside it, by its id; any other's do. */
  readonly inside: Map<string, boolean | null>;
};

export type Options = {
  /** Registers the test of time's by which an id is told to be a hypothesis (`true` unless said otherwise). */
  readonly hypothesisTest?: boolean;
  /** Registers the slots people declares (each `true` unless said otherwise). */
  readonly bindingReader?: boolean;
  readonly sourceReader?: boolean;
  /** Registers the record's reader of passages (`true` unless said otherwise). */
  readonly passageReader?: boolean;
  /** The litigation hold's check (one that finds none unless said otherwise). */
  readonly holds?: HoldCheck;
  /** The key the fingerprints of removed links are made under. */
  readonly linkKey?: string;
  readonly before?: (people: People, start: PeopleStart) => void;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would and starts people. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, TEAM, clock, randomness));
  value(registerHoldCheck(store, options.holds ?? (async () => false)));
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
  value(
    registerUseReader(record, (document) => {
      const code = heldFor.get(document);
      return code === undefined ? { use: "released" } : { use: "held", code: code as ForeignCode };
    }),
  );
  const meanwhile: World["meanwhile"] = { then: null };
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
  value(
    registerPassageJudge(
      entities,
      async () => ({ ok: true, value: { bounds: { ok: true, within: "inside" } } }),
      () => ({ inUse: true, heldFor: null }),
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
  const ofEntities = value(bindRecordPackage(record, stores.meaning, ENTITIES_PACKAGE, []));
  value(
    registerEntitiesExpunged(entities, value(bindSchedulerPackage(scheduler, ENTITIES_PACKAGE)), ofEntities, {
      fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>),
    }),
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
  value(registerHypothesisTest(organisations, (id) => hypotheses.has(id)));
  const left = new Set<string>();
  const joined = new Map<string, Instant>();
  const start: PeopleStart = {
    store: value(bindPackage(store, PEOPLE_PACKAGE)),
    ops: value(bindOpsPackage(ops, PEOPLE_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, PEOPLE_PACKAGE)),
    record: value(bindRecordPackage(record, stores.meaning, PEOPLE_PACKAGE, [])),
    entities,
    time,
    organisations,
    jurisdiction: () => current,
    clock,
    activeMember: (member) => MEMBERS.has(member) && !left.has(member),
    memberSince: (member) =>
      joined.get(member) ?? (MEMBERS.has(member) ? ("2000-01-01T00:00:00.000Z" as Instant) : null),
    linkKey: options.linkKey ?? "a key links' fingerprints are made under, of these cases",
  };
  const people = value(startPeople(start));
  value(registerPeopleExpunged(people, value(bindSchedulerPackage(scheduler, PEOPLE_PACKAGE))));
  const sources = new Map<string, readonly string[]>();
  const bindings = new Map<string, readonly Binding[]>();
  if (options.bindingReader !== false)
    value(registerBindingReader(people, (_ctx, person) => ({ ok: true, value: bindings.get(person) ?? [] })));
  if (options.sourceReader !== false)
    value(registerSourceReader(people, (ctx, source) => sources.get(source)?.includes(ctx.caller) ?? false));
  options.before?.(people, start);
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [PEOPLE_PACKAGE.name, ORGANISATIONS_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    admin: value(await admitCaller(ops, "admin")),
    invited: value(await admitCaller(ops, "invited")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    apart: value(await admitCaller(ops, "apart")),
    away: value(await admitCaller(ops, "away")),
    adminAway: value(await admitCaller(ops, "adminAway")),
    assistant: value(await admitCaller(ops, "assistant")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    database: store,
    clock,
    people,
    organisations,
    time,
    entities,
    caller,
    reader,
    scheduler,
    docs: { store: docsStore, hold: docsHold },
    ctx,
    hypotheses,
    sources,
    left,
    joined,
    bindings,
    heldFor,
    inside,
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

/** Gives an entity an identifier in the legislative system's space. */
export async function legistar(w: World, entity: string, number: string, valid: unknown = null): Promise<void> {
  value(await act(w, addIdentifier, { entity, space: "person", value: number, valid, basis: null }));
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

/** A captured document held in the corpus, restricted to project A where asked, or to both, citing the ids given; answers
 *  its id. */
export function document(
  w: World,
  restricted: boolean | "both" | Id<string> = false,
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
            ...(restricted === false
              ? {}
              : {
                  restrictedTo:
                    restricted === "both" ? [PROJECT_A, PROJECT_B] : [restricted === true ? PROJECT_A : restricted],
                }),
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

/** Takes a document from the live record by a gated deletion, as an administrator. */
export function deleted(w: World, id: string): void {
  const bundle = id as Id<string>;
  const { hold, store } = w.docs;
  const { version } = value(readBundle(hold, w.ctx.admin, bundle));
  const writing = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: actor("ada") };
  value(
    transact(store, writing, (tx) =>
      deleteBundle(hold, tx, w.ctx.admin, { bundle, base: version, reason: "Brought in by mistake." }),
    ),
  );
}

/** Deletes a document and expunges its history on the ground given, as the act that expunges a document does. */
export async function expungeDocument(w: World, document: string, ground: ExpungeGround): Promise<void> {
  const bundle = document as Id<string>;
  deleted(w, document);
  const { hold: docs, store } = w.docs;
  const by = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: w.ctx.admin.caller };
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => expungeHistory(docs, tx, w.ctx.admin, { bundle, versions: "every", ground, hold })),
    ),
  );
  w.grounds.set(document, ground.ground);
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

/** Holds an event of the kind given attested by a dated fact of a document restricted to project A, so Bo may not see
 *  it; answers it. */
export async function hiddenEvent(w: World, kind: string, date: string): Promise<Event> {
  const doc = document(w, true);
  const fact = await dated(w, doc, date);
  return wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: fact.id, passage: onPage(doc) },
    where: null,
    concerns: [],
    within: null,
  });
}

/** A passage of one page of the document. */
export const onPage = (document: string, page = 1): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page}`, page: page - 1 } }) as unknown as CitedPassage;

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
