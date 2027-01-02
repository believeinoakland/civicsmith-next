// The record as the composition root would bind it, for what a rendering reads and for an export of real packages'
// tables: the record with a package of documents, entities, time, money, organisations and people, and export over them all.
import assert from "node:assert/strict";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Heading,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  sha256,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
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
  registerClassResolver,
  registerSightProducer,
  type SessionId,
} from "@civicsmith/kernel-ops";
import { registerPassageReader } from "@civicsmith/kernel-passages";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  heldAndVisible,
  promote,
  RECORD_PACKAGE,
  RECORD_READINGS,
  type RecordHold,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
} from "@civicsmith/kernel-record";
import { bindSchedulerPackage, createScheduler, SCHEDULER_PACKAGE } from "@civicsmith/kernel-scheduler";
import {
  bindEveryScope,
  bindPackage,
  nameExporter,
  openFiles,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parseStoreName,
  registerHoldCheck,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  ENTITIES_READINGS,
  type EntityId,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  type FigureReader,
  MONEY_PACKAGE,
  MONEY_READINGS,
  MONEY_WORK_KINDS,
  recordFact,
  registerFigureReader,
  registerKeptReader,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import { MONEY_SUMS_PACKAGE, MONEY_SUMS_READINGS, startMoneySums } from "@civicsmith/substrate-money-sums";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_READINGS,
  ORGANISATIONS_WORK_KINDS,
  recordLine,
  registerHypothesisTest,
  registerPositionReader,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import { PEOPLE_PACKAGE, PEOPLE_READINGS, recordPersonFact, startPeople } from "@civicsmith/substrate-people";
import {
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_READINGS,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import {
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  type Exporting,
  registerOwnerReadings,
  startExport,
} from "../../contract.ts";
import { pkg, type TestClock, testClock, value, type World } from "./support.ts";

export const ZONE = "America/Los_Angeles";
const T = "TEST";
const HARBOR = {
  id: "test-harbor",
  name: "Harbor Town (test)",
  covers: ["Harbor Town"],
  test: true,
  time_zone: { value: ZONE, status: "researched", basis: T },
};

const DOC = value(declareIdKind("DOC", "sequential", null, false));
const DOC_TYPE = value(
  declareBundleType("document" as ObjectTypeName, DOC, [
    {
      version: 1,
      headings: ["## Body" as Heading],
      machine: {
        states: ["draft", "retired"],
        legacyStates: [],
        transitions: [{ from: "draft", to: "retired", binds: false }],
        retired: ["retired"],
        lowest: "draft",
      },
    },
  ]),
);
const DOCS: PackageDeclaration<"corpus"> = {
  name: pkg("slice-docs"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [],
};

const actor = (name: string) => value(parseActor(name));
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  admin: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-2" as SessionId },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

/** A world whose record is real; `World`'s own package of rows is not in it. */
export type FullWorld = World & {
  readonly exporting: Exporting;
  readonly ann: CallContext;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
};

export async function fullWorld(
  state: DurableObjectState,
  env: { readonly FILES: R2Bucket },
  clock: TestClock = testClock(),
  figures: FigureReader | null = null,
): Promise<FullWorld> {
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const name = value(parseStoreName("harbor-team"));
  const database = value(openStore(state.storage, name, clock, randomness));
  value(registerHoldCheck(database, async () => false));
  const stores = value(bindEveryScope(database, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "harbor-team" as never));
  value(registerProjectReader(record, () => null));
  value(registerUseReader(record, () => ({ use: "released" })));
  value(registerPassageReader(record, () => ({ ok: true, within: "inside" })));
  const ops = createOps<"credential_unknown", never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const known = CALLERS[String(presented)];
      return known === undefined
        ? { ok: false as const, code: "credential_unknown" as const }
        : { ok: true as const, value: known };
    }),
  );
  value(
    registerSightProducer(ops, ({ caller }) => ({
      ok: true as const,
      value: { projects: "all" as const, skeleton: [], administers: String(caller) === "ada" },
    })),
  );
  const dimensions = createDimensions();
  const docs = {
    store: value(bindPackage(database, DOCS)),
    hold: value(bindRecordPackage(record, stores.corpus, DOCS, [DOC_TYPE])),
  };
  const combined = combine([HARBOR] as unknown as Profile[]);
  if (!combined.ok) assert.fail("a test profile is refused");
  const current: Jurisdiction = { view: combined.view, conflicts: combined.conflicts };
  const bound = <D extends PackageDeclaration<"meaning">>(declared: D) => ({
    store: value(bindPackage(database, declared)) as PackageStore,
    ops: value(bindOpsPackage(ops, declared)),
    dimension: value(bindDimensionPackage(dimensions, declared)),
  });
  const own = bound(ENTITIES_PACKAGE);
  const entities = value(
    startEntities(
      own.store,
      own.ops,
      own.dimension,
      () => current,
      (ctx, document) => heldAndVisible(docs.hold, ctx, document).ok,
      clock,
    ),
  );
  const traverse = value(startTraverse(value(bindOpsPackage(ops, TRAVERSE_PACKAGE)), dimensionsReader(dimensions)));
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      { get: async () => null, set: async () => {}, remove: async () => {} },
      value(bindPackage(database, SCHEDULER_PACKAGE)) as PackageStore,
      10_000,
    ),
  );
  const work = createWork(randomness);
  const shared = (declared: PackageDeclaration<"meaning">, kinds: readonly unknown[]) => ({
    ...bound(declared),
    record: value(bindRecordPackage(record, stores.meaning, declared, [])),
    scheduler: value(bindSchedulerPackage(scheduler, declared)),
    work: value(bindWorkPackage(work, declared.name, kinds as never)),
    entities,
    jurisdiction: () => current,
    clock,
  });
  const time = value(startTime({ ...shared(TIME_PACKAGE, [TIME_WORK_KIND]) }));
  value(registerTimeHypothesisTest(time, () => false));
  const money = value(
    startMoney({
      ...shared(MONEY_PACKAGE, MONEY_WORK_KINDS),
      time,
      traverse,
      fiscalYear: () => null,
      // No set here names a project.
      position: () => null,
      fence: () => "fenced",
    }),
  );
  value(registerMoneyHypothesisTest(money, () => false));
  if (figures !== null) value(registerFigureReader(money, figures));
  // No text of this world is kept inside the team.
  value(registerKeptReader(money, () => () => null));
  value(
    startMoneySums({
      ...shared(MONEY_SUMS_PACKAGE, []),
      money,
      time,
      traverse,
      fiscalYear: () => null,
      contribute: () => true,
      whole: () => assert.fail("the scheduler ran, whose context alone needs this"),
    }),
  );
  const organisations = value(
    startOrganisations({
      ...shared(ORGANISATIONS_PACKAGE, ORGANISATIONS_WORK_KINDS),
      time,
      money,
      cover: () => null,
      randomness,
    }),
  );
  value(registerLineReader(money, lineReader(organisations)));
  value(registerHypothesisTest(organisations, () => false));
  value(registerPositionReader(organisations, () => null));
  const people = value(
    startPeople({
      ...bound(PEOPLE_PACKAGE),
      record: value(bindRecordPackage(record, stores.meaning, PEOPLE_PACKAGE, [])),
      entities,
      time,
      organisations,
      jurisdiction: () => current,
      clock,
      activeMember: () => true,
      memberSince: () => "2000-01-01T00:00:00.000Z" as Instant,
      linkKey: "a key removed links are marked under, of these cases",
    }),
  );
  const catalog = createItemCatalog();
  const start = {
    store: value(bindPackage(database, EXPORT_PACKAGE)),
    ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)),
    exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),
    items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),
    captured: value(openFiles(env.FILES, name, "captured")),
    published: value(openFiles(env.FILES, name, "published")),
    imported: value(openFiles(env.FILES, name, "imported")),
    team: () => "harbor-team" as never,
    entities,
    time,
    money,
    organisations,
    people,
    clock,
    // What a complete copy alone asks, and none is taken here.
    sourceParts: {} as never,
    custody: () => ({ administrators: [], founder: null }),
    keys: { revoked: () => null },
    zone: () => ZONE,
  };
  const exporting = value(startExport(start));
  for (const readings of READINGS) value(registerOwnerReadings(exporting, readings));
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [
        EXPORT_PACKAGE.name,
        ENTITIES_PACKAGE.name,
        TIME_PACKAGE.name,
        MONEY_PACKAGE.name,
        ORGANISATIONS_PACKAGE.name,
        PEOPLE_PACKAGE.name,
      ],
    }),
  );
  const ann = value(await admitCaller(ops, "ann"));
  const ctx = {
    operator: value(await admitCaller(ops, "operator")),
    admin: value(await admitCaller(ops, "admin")),
    member: ann,
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  const custody = { administrators: new Set<string>(), approved: new Set<string>(), revoked: new Set<string>() };
  return {
    clock,
    database,
    probe: docs.store,
    catalog,
    exporting,
    start,
    caller,
    ctx,
    custody,
    settle: async () => {},
    ann,
    docs,
  };
}

export const READINGS = [
  EXPORT_READINGS,
  RECORD_READINGS,
  ENTITIES_READINGS,
  TIME_READINGS,
  MONEY_READINGS,
  MONEY_SUMS_READINGS,
  ORGANISATIONS_READINGS,
  PEOPLE_READINGS,
];

// ---- writing the record as Ann ----

const made = async <A, W extends JsonValue, C extends string>(
  w: FullWorld,
  op: Op<A, W, C, "authored">,
  args: unknown,
): Promise<W> => value(await call(w.caller as PackageOps, w.ann, op, args as A)).written;

export const entity = async (w: FullWorld, kind: string, label: string, aliases: readonly string[] = []) =>
  (await made(w, createEntity, { kind, label, aliases })).entity as EntityId;

/** A captured document of one text and one large file; answers its id. */
export function document(w: FullWorld, bytes?: Uint8Array, cites: readonly string[] = []): string {
  const text = writeDocument(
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
  const attributed = { producedBy: { component: pkg("slice-docs"), version: "1.0.0" }, actor: actor("ada") };
  let id: string | null = null;
  value(
    transact(w.docs.store, attributed, (tx) => {
      const landed = promote(w.docs.hold, tx, w.ctx.admin, {
        target: { create: "document" as ObjectTypeName, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text, sha256: null },
          {
            held: "large",
            path: "capture.bin",
            sha256: sha256(bytes ?? crypto.randomUUID()),
            bytes: bytes?.length ?? 1000,
          },
        ],
        capture: "capture.bin",
        resolves: [],
      });
      if (!landed.ok) return { ok: false as const, code: landed.code as ForeignCode };
      if (landed.value.landed !== "promoted") throw new Error("a creation diverged");
      id = landed.value.bundle;
      return { ok: true as const, value: true };
    }),
  );
  if (id === null) throw new Error("no document was made");
  return id;
}

export const onPage = (doc: string, page = 1): CitedPassage =>
  ({ document: doc, extent: { kind: "pdf-page", ref: `page ${page}`, page: page - 1 } }) as unknown as CitedPassage;

const days = (from: string | null, to: string | null) => ({ valid: { from, to, precision: "day", zone: ZONE } });

export const line = async (w: FullWorld, kind: string, from: string, to: string, more: object = {}) =>
  (
    await made(w, recordLine, {
      kind,
      from,
      to,
      role: null,
      capacity: null,
      title: null,
      valid: days("2020-01-01", null),
      basis: { testimony: { author: "ann", statement: "Ann saw the appointment." } },
      ...more,
    })
  ).line as string;

export const fact = async (w: FullWorld, person: string, kind: string, said: string, doc: string) =>
  (await made(w, recordPersonFact, { person, kind, value: said, valid: days(null, null), cites: onPage(doc) }))
    .fact as string;

export type Holding = { readonly id: string; readonly attestations: readonly { readonly id: string }[] };

/** Holds an event attested by Ann's testimony, or by a document's own date where one is given. */
export async function event(w: FullWorld, kind: string, date: string | null, more: object = {}, doc?: string) {
  let attestation: object = { testimony: { basis: "Ann was there.", date } };
  if (doc !== undefined) {
    const [dated] = await made(w, recordDatedFacts, {
      document: doc,
      requestedBy: document(w, undefined, [doc]),
      facts: [{ passage: onPage(doc), kind: "issued", value: date, method: "a member's reading", grade: "B" }],
    });
    attestation = { datedFact: dated?.id, passage: onPage(doc, 2) };
  }
  const given = { kind, status: "scheduled", attestation, where: null, concerns: [], within: null, ...more };
  return (await made(w, holdEvent, given)) as unknown as Holding;
}

export const side = (entity: Id<string>) => ({ stated: true, entity });

export const payment = async (w: FullWorld, doc: string, payer: unknown, payee: unknown, more: object = {}) =>
  (
    await made(w, recordFact, {
      figure: "$1,000.10",
      kind: "payment",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      standing: null,
      basis: "cash",
      period: { period: { value: "2026-03-01", precision: "day", zone: ZONE }, fiscal: null },
      debtPart: null,
      payer,
      payee,
      balanceClass: null,
      buys: null,
      concerns: [],
      source: { passage: onPage(doc) },
      method: "typed",
      inquiry: null,
      ...more,
    })
  ).fact as string;
