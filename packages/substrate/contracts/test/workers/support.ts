// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope; an
// intake package in the corpus that owns captured documents; entities and contracts bound and started as the
// composition root starts them, over a test jurisdiction combined by `found/jurisdictions`; and a caller package that
// depends on both.
import assert from "node:assert/strict";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionHold,
  type Dimensions,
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
  type Sight,
} from "@civicsmith/kernel-ops";
import { type PassageReader, registerPassageReader } from "@civicsmith/kernel-passages";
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
  type MeaningScope,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  transact,
} from "@civicsmith/kernel-store";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  type JurisdictionReader,
  startEntities,
} from "@civicsmith/substrate-entities";
import {
  CONTRACT_BUNDLE,
  CONTRACTS_PACKAGE,
  type Contracts,
  contractsFollowExpunged,
  recordContract,
  startContracts,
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

export function testClock(start = Date.UTC(2026, 11, 21, 9, 30, 0, 250)): TestClock {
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

type Jurisdiction = ReturnType<JurisdictionReader>;

/** The test profile, with a second contracts source whose body the profile marks as publishing no contract numbers. */
export function portEllery(): Profile {
  const id = profileId("test-port-ellery");
  const held = id === null ? null : get(id);
  if (held === null) assert.fail("the test profile is held");
  const profile = structuredClone(held);
  const sources = profile.standard_sources as JsonValue[];
  sources.push({
    source: "Ellery Water Board agreements",
    kind: "contract",
    issuer: "Ellery Water Board",
    level: "city",
    key: "water-board",
    cite: { re: "\\bEllery\\s+Water\\s+Board\\s+agreement\\b", flags: "i" },
    publication: { published: false, basis: "TEST" },
    basis: "TEST",
  });
  return profile;
}

/** The jurisdiction the given profiles combine into; a test profile it refuses is a defect of the fixture. */
export function jurisdiction(...profiles: Profile[]): Jurisdiction {
  const combined = combine(profiles);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

// ---- callers ----

/** The project Ann sees and Bo does not. */
export const ANNS = "PRJ-2026-0001" as Id<string>;

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [ANNS], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<Record<"ann" | "bo" | "assistant", CallContext>>;

// ---- the world ----

const DOC = value(declareIdKind("DOC", "sequential", null, false));

const INTAKE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [],
};

const documentType = value(
  declareBundleType("document" as ObjectTypeName, DOC, [
    {
      version: 1,
      headings: [] as Heading[],
      machine: { states: ["captured"], legacyStates: [], transitions: [], retired: [], lowest: "captured" },
    },
  ]),
);

/** Everything a case starts from, contracts bound but not yet started. */
export type Bound = {
  readonly clock: TestClock;
  readonly own: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly dimension: DimensionHold;
  readonly dimensions: Dimensions;
  readonly reader: DimensionsReader;
  readonly entities: Entities;
  readonly intakeStore: PackageStore;
  readonly intake: RecordHold;
  readonly caller: PackageOps;
  readonly ctx: Contexts;
  readonly current: { jurisdiction: Jurisdiction };
  readonly scheduler: Scheduler;
  /** Purges one bundle. */
  readonly purged: (bundle: Id<string>) => Promise<unknown>;
  /** Whether a litigation hold stands over everything. */
  readonly holds: { stands: boolean };
  /** What is done once, while the record next answers whether a document holds a passage. */
  readonly meanwhile: { run: (() => Promise<void>) | null };
  /** The operation by which intake puts another file in the place of a document's. */
  readonly replaces: MechanicalOperation;
  /** Why a captured document is held out of use, by its id; any other is released. */
  readonly heldFor: Map<string, string>;
  /** Whether a document's passages lie inside it, by its id; any other's do. */
  readonly inside: Map<string, boolean | null>;
  /** Admits the test callers; the ops admit no binding after. */
  admit(): Promise<Contexts>;
};

/** Everything a case starts from. */
export type World = Bound & { readonly contracts: Contracts };

/** Binds every package as the composition root would, short of starting contracts and admitting a caller; contracts'
 *  tables are the ones given, to bind them in an earlier shape; the record's reader of passages is registered unless
 *  said otherwise. */
export function bound(
  state: DurableObjectState,
  tables: PackageDeclaration<MeaningScope>["tables"] = CONTRACTS_PACKAGE.tables,
  options: { readonly passageReader?: boolean } = {},
): Omit<Bound, "ctx"> {
  const clock = testClock();
  const store = value(
    openStore(state.storage, value(parseStoreName("ellery-team")), clock, {
      fill: (bytes) => crypto.getRandomValues(bytes),
    }),
  );
  const holds = { stands: false };
  value(registerHoldCheck(store, async () => holds.stands));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, { fill: (bytes) => crypto.getRandomValues(bytes) });
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  const heldFor = new Map<string, string>();
  const inside = new Map<string, boolean | null>();
  value(
    registerUseReader(kernel, (document) => {
      const code = heldFor.get(document);
      return code === undefined ? { use: "released" } : { use: "held", code: code as ForeignCode };
    }),
  );
  const meanwhile: Bound["meanwhile"] = { run: null };
  if (options.passageReader !== false)
    value(
      registerPassageReader(kernel, async ({ document }) => {
        const { run } = meanwhile;
        meanwhile.run = null;
        await run?.();
        return boundsOf(inside.has(document) ? (inside.get(document) as boolean | null) : true);
      }),
    );
  const intakeStore = value(bindPackage(store, INTAKE));
  const intake = value(bindRecordPackage(kernel, stores.corpus, INTAKE, [documentType]));
  const replaces = value(declareMechanicalOperation(intake, "replace_file", ["last_updated"]));
  const own = value(bindPackage(store, { ...CONTRACTS_PACKAGE, tables }));
  const record = value(bindRecordPackage(kernel, stores.meaning, CONTRACTS_PACKAGE, [CONTRACT_BUNDLE]));
  const entitiesStore = value(bindPackage(store, ENTITIES_PACKAGE));
  const ops = createOps<never, never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const found = typeof presented === "string" ? CALLERS[presented] : undefined;
      if (found === undefined) throw new Error("an unknown test caller");
      return { ok: true, value: found };
    }),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerSightProducer(ops, (caller) => ({
      ok: true,
      value: (caller.actsFor === null ? undefined : SIGHTS[caller.actsFor]) ?? {
        projects: caller.class === "scheduler" ? "all" : [],
        skeleton: [],
        administers: false,
      },
    })),
  );
  const entitiesOps = value(bindOpsPackage(ops, ENTITIES_PACKAGE));
  const contractsOps = value(bindOpsPackage(ops, CONTRACTS_PACKAGE));
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-reading"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [ENTITIES_PACKAGE.name, CONTRACTS_PACKAGE.name],
    }),
  );
  const dimensions = createDimensions();
  const current = { jurisdiction: jurisdiction(portEllery()) };
  const entities = value(
    startEntities(
      entitiesStore,
      entitiesOps,
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      () => current.jurisdiction,
      (ctx, document) => heldAndVisible(intake, ctx, document).ok,
      clock,
    ),
  );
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
  return {
    clock,
    scheduler,
    purged: async (bundle) =>
      value(await purge(store, value(parseStoreName("ellery-team")), { form: "bundle", bundle })),
    holds,
    meanwhile,
    replaces,
    own,
    ops: contractsOps,
    record,
    dimension: value(bindDimensionPackage(dimensions, CONTRACTS_PACKAGE)),
    dimensions,
    reader: dimensionsReader(dimensions),
    entities,
    intakeStore,
    intake,
    caller,
    current,
    heldFor,
    inside,
    admit: async () => ({
      ann: value(await admitCaller(ops, "ann")),
      bo: value(await admitCaller(ops, "bo")),
      assistant: value(await admitCaller(ops, "assistant")),
    }),
  };
}

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package, starts contracts, fills its slots as the composition root would (with the work given), then
 *  admits the test callers. */
export async function world(
  state: DurableObjectState,
  fill: (contracts: Contracts) => void = () => {},
  options: { readonly passageReader?: boolean } = {},
): Promise<World> {
  const b = bound(state, undefined, options);
  const contracts = value(
    startContracts(b.own, b.ops, b.record, b.dimension, b.entities, () => b.current.jurisdiction, b.clock),
  );
  value(contractsFollowExpunged(contracts, value(bindSchedulerPackage(b.scheduler, CONTRACTS_PACKAGE))));
  fill(contracts);
  await startScheduler(b.scheduler);
  return { ...b, contracts, ctx: await b.admit() };
}

/** A contract bundle's document, every core field present. */
export function contractDocument(): string {
  return writeDocument(
    {
      id: "CTR-2026-0000",
      object_type: "contract",
      schema: "contract@1",
      title: "A contract",
      current_state: "held",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "ellery-team",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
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

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind = "contract", label = "A contract"): Promise<EntityId> {
  return value(await act(w, createEntity, { kind, label, aliases: [] })).written.entity;
}

/** Registers a contract entity with its record, of the kind given. */
export async function contract(w: World, kind = "franchise", label = "A franchise"): Promise<EntityId> {
  const made = await entity(w, "contract", label);
  value(await act(w, recordContract, { contract: made, kind, reason: "It is so." }));
  return made;
}

/** A captured document, created by intake as Ann; its sight restricted to Ann's project when `hidden`. */
export function captured(w: World, hidden = false): Id<string> {
  const doc = writeDocument(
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
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
  let made: Promoted | undefined;
  value(
    transact(
      w.intakeStore,
      { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ann") },
      (tx) => {
        const promoted = promote(w.intake, tx, w.ctx.ann, {
          target: {
            create: "document" as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(hidden ? { restrictedTo: [ANNS] } : {}),
          },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text: doc, sha256: null },
            // What was captured is a large file, so whether the document is in use is asked for.
            { held: "large", path: "capture.bin", sha256: sha256(crypto.randomUUID()), bytes: 1000 },
          ],
          capture: "capture.bin",
          resolves: [],
        });
        if (!promoted.ok) return promoted;
        made = promoted.value as Promoted;
        return { ok: true as const, value: null };
      },
    ),
  );
  if (made === undefined) assert.fail("the document was made");
  return made.bundle;
}

/** Deletes a captured document and expunges its history on the ground given, as Ann, a hold standing or not. */
export async function expunged(w: World, bundle: Id<string>, ground: ExpungeGround): Promise<void> {
  const { stands } = w.holds;
  w.holds.stands = false;
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ann") };
  const base = value(readBundle(w.intake, w.ctx.ann, bundle)).version;
  await askHold(w.intakeStore, { form: "bundle", bundle }, (hold) =>
    value(
      transact(w.intakeStore, by, (tx) => {
        value(deleteBundle(w.intake, tx, w.ctx.ann, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(w.intake, tx, w.ctx.ann, { bundle, versions: "every", ground, hold });
      }),
    ),
  );
  w.holds.stands = stands;
}

/** Puts a copy in the place of a captured document's file, as follows the expunging of another document, and tells it. */
export async function givesWay(w: World, bundle: Id<string>, follows: Id<string>): Promise<void> {
  const by = { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ann") };
  const file = { held: "large", path: "copy.txt", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  await askHold(w.intakeStore, { form: "bundle", bundle }, (hold) =>
    value(
      transact(w.intakeStore, by, (tx) => {
        const operation = w.replaces;
        value(replaceOriginal(w.intake, tx, w.ctx.ann, { bundle, follows, file, operation, hold }));
        return cascade(w.intake, tx, w.ctx.ann, { cause: "source_status", source: bundle });
      }),
    ),
  );
}

/** Fires the scheduler once, as its alarm would. */
export const fireOnce = (w: World) => fire(w.scheduler);

/** A passage of the whole document. */
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** A passage of one page of the document, counted from zero. */
export const page = (document: string, n: number): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;

/** A region of one page of the document. */
export const region = (document: string, n: number): CitedPassage =>
  ({
    document,
    extent: { kind: "pdf-page", ref: `page ${n + 1}, region`, page: n, rect: [0, 600, 612, 792], space: "user" },
  }) as unknown as CitedPassage;

/** A stated bound: a calendar day in the port's zone, with the clause that states it (`{ version, path }`). */
export const day = (value: string, cites: unknown) => ({
  value: { value, precision: "day", zone: "America/Halifax" },
  cites,
});
