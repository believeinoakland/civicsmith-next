// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope; an
// intake package in the corpus that owns documents and things held for the whole team, standing for every package that
// records looks; provenance started; looks started over them as the composition root would; callers admitted through
// ops; and fakes of the exact slot types looks offers.
import assert from "node:assert/strict";
import {
  declareIdKind,
  type Heading,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  parseInstant,
  type Sha256Hex,
  sha256,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerRun,
  call,
  createOps,
  type ForeignCode,
  type Nature,
  type Op,
  type Ops,
  type PackageOps,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { PROVENANCE_PACKAGE, type Provenance, registerBytes, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  deleteBundle,
  type GivenFile,
  type Promoted,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  registerRowKind,
  registerTeamReader,
  registerUseReader,
  type UseHeld,
  type UseReleased,
  type VersionKey,
} from "@civicsmith/kernel-record";
import {
  bindEveryScope,
  bindPackage,
  type Clock,
  type HoldCheck,
  type OneBundle,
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
  tombstones,
  transact,
  type WholeStore,
} from "@civicsmith/kernel-store";
import {
  ACT_AUTHORITY_KINDS,
  appendLook,
  LOOKS_PACKAGE,
  type Look,
  type LookCounted,
  type LookedBy,
  type LookGiven,
  type LookId,
  type LookLogged,
  type LookRefused,
  type Looks,
  registerAuthority,
  registerKeptReader,
  startLooks,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: C,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

/** The instant the log is opened at in every case, unless it says otherwise. */
export const OPENED = Date.UTC(2026, 11, 21, 9, 30, 0, 250);
export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const DAY = 24 * 60 * MINUTE;

/** A clock that stands still until a case moves it. */
export type TestClock = Clock & { advance(milliseconds: number): void };

function testClock(start = OPENED): TestClock {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
  };
}

export const instant = (ms: number): Instant => value(parseInstant(new Date(ms).toISOString()));

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const code = (text: string) => text as ForeignCode;
export const digest = (text: string): Sha256Hex => sha256(text);

const DOC = value(declareIdKind("DOC", "sequential", null, false));

/** A kind of thing intake holds as rows of its own, standing for every registered kind. */
const EVT = value(declareIdKind("EVT", "sequential", null, false));
/** An event the whole team may see. */
export const EVENT = id("EVT-2026-0001");
/** An event seen by those whose sight holds `TIPS`. */
export const TIPS_EVENT = id("EVT-2026-0002");

/** The ids of the registry of entities, whose entries the record answers to every call. */
const ENT = value(declareIdKind("ENT", "sequential", null, false));

/** The project Ann and Cy have joined and Bo has not. */
export const TIPS = id("PRJ-2026-0001");
/** A project Cy alone has joined. */
export const OTHER = id("PRJ-2026-0002");

const INTAKE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC, EVT, ENT],
  dependsOn: [PROVENANCE_PACKAGE.name, LOOKS_PACKAGE.name],
};

/** A package in another scope, which hands its looks over. */
export const STEPS: PackageDeclaration<"meaning"> = {
  name: pkg("slice-steps"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [LOOKS_PACKAGE.name],
};

const machine = {
  states: ["captured", "retired"],
  legacyStates: [],
  transitions: [{ from: "captured", to: "retired", binds: false }],
  retired: ["retired"],
  lowest: "captured",
};

const documentType = () =>
  value(declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: [] as Heading[], machine }]));

const session = (name: string, actsFor = name): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(actsFor),
  session: `s-${name}` as SessionId,
});

const assistant = (run: CallerRun | null, actsFor = "ann"): ResolvedCaller => ({
  caller: actor(run?.id === "RUN-1" ? "ai-1" : "ai-2"),
  class: "assistant",
  actsFor: actor(actsFor),
  session: null,
  run,
});

const over = (run: string, kind: "project" | "question", item: Id<string>): CallerRun => ({
  id: run as RunId,
  context: { kind, item },
});

/** The callers the test resolver knows, by what is presented. Dee administers, sees every project and has joined
 *  none. */
const CALLERS = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  dee: session("dee"),
  run1: assistant(over("RUN-1", "project", TIPS)),
  run2: assistant(over("RUN-2", "question", id("QST-1")), "nobody"),
  // Ann, while she is away.
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  stranger: { caller: actor("stranger"), class: "stranger", actsFor: actor("nobody"), session: null },
} as const satisfies Readonly<Record<string, ResolvedCaller>>;

export type CallerName = keyof typeof CALLERS;

const seeing = (projects: Sight["projects"], administers = false): Sight => ({ projects, skeleton: [], administers });
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: seeing([TIPS]),
  bo: seeing([]),
  cy: seeing([TIPS, OTHER]),
  dee: seeing("all", true),
  nobody: seeing([]),
};

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly store: Store;
  readonly ops: Ops<"credential_unknown", never>;
  readonly intakeStore: PackageStore;
  readonly intake: RecordHold;
  readonly intakeOps: PackageOps;
  readonly stepsStore: PackageStore;
  /** Looks' own handle, for the tombstones an expunging leaves. */
  readonly looksStore: PackageStore;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly ctx: Readonly<Record<CallerName, CallContext>>;
  /** Who has joined which project, as a case may change it. */
  readonly joined: Map<string, Set<string>>;
  /** The acts each caller may see, written as `kind id`; a kind not `registered` has no reader. */
  readonly acts: Map<string, Set<string>>;
  /** The documents held out of use, with why. */
  readonly held: Map<string, UseHeld>;
};

/** Binds every package, starts provenance and looks, registers a reader of every kind of act unless told not to, then
 *  admits the callers. Made again over one storage object, it is a restart. */
export async function world(
  state: DurableObjectState,
  options: {
    readonly holds?: HoldCheck;
    readonly readers?: boolean;
    /** Whether something says which documents have a text kept inside the team: none has, unless told not to say. */
    readonly keptSaid?: boolean;
    readonly startedAt?: number;
    /** Purges the whole store this long before looks is started. */
    readonly purgedBefore?: number;
  } = {},
): Promise<World> {
  const clock = testClock(options.startedAt);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  value(registerHoldCheck(store, options.holds ?? (async () => false)));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const held = new Map<string, UseHeld>();
  value(registerUseReader(record, (document): UseReleased | UseHeld => held.get(document) ?? { use: "released" }));
  const provenanceStore = value(bindPackage(store, PROVENANCE_PACKAGE));
  const looksStore = value(bindPackage(store, LOOKS_PACKAGE));
  const intakeStore = value(bindPackage(store, INTAKE));
  const stepsStore = value(bindPackage(store, STEPS));
  const provenanceHold = value(bindRecordPackage(record, stores.corpus, PROVENANCE_PACKAGE, []));
  const looksHold = value(bindRecordPackage(record, stores.corpus, LOOKS_PACKAGE, []));
  const intake = value(bindRecordPackage(record, stores.corpus, INTAKE, [documentType()]));
  const ops = createOps<"credential_unknown", never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const found = Object.hasOwn(CALLERS, String(presented)) ? CALLERS[presented as CallerName] : undefined;
      return found === undefined
        ? { ok: false as const, code: "credential_unknown" as const }
        : { ok: true as const, value: found };
    }),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(
    registerSightProducer(ops, (caller) => ({
      ok: true as const,
      value: caller.actsFor === null ? seeing("all") : (SIGHTS[caller.actsFor] ?? seeing([])),
    })),
  );
  value(
    registerRowKind(
      intake,
      EVT,
      (event, ctx) =>
        event === EVENT ||
        (event === TIPS_EVENT && (ctx.sight.projects === "all" || ctx.sight.projects.includes(TIPS))),
    ),
  );
  value(registerRowKind(intake, ENT, () => true));
  if (options.purgedBefore !== undefined) {
    value(await purge(store, value(parseStoreName("oakland-team")), { form: "whole" }));
    clock.advance(options.purgedBefore);
  }
  const provenanceOps = value(bindOpsPackage(ops, PROVENANCE_PACKAGE));
  const looksOps = value(bindOpsPackage(ops, LOOKS_PACKAGE));
  const intakeOps = value(bindOpsPackage(ops, INTAKE));
  const provenance = value(startProvenance(provenanceStore, provenanceHold, provenanceOps, clock));
  const joined = new Map([
    ["ann", new Set<string>([TIPS])],
    ["cy", new Set<string>([TIPS, OTHER])],
  ]);
  const started = startLooks({
    store: looksStore,
    ops: looksOps,
    record: looksHold,
    provenance,
    joined: (ctx: CallContext, project: Id<string>) =>
      ctx.class === "interface" && joined.get(ctx.caller)?.has(project) === true,
    demandKnown: (kind) => kind === "erasure",
    clock,
    randomness,
  });
  const looks = value(started);
  if (options.keptSaid !== false) value(registerKeptReader(looks, () => () => false));
  const acts = new Map<string, Set<string>>();
  if (options.readers !== false)
    for (const kind of ACT_AUTHORITY_KINDS)
      value(registerAuthority(looks, kind, (ctx, act) => acts.get(ctx.caller)?.has(`${kind} ${act}`) === true));
  const ctx: Record<string, CallContext> = {};
  for (const name of Object.keys(CALLERS)) ctx[name] = value(await admitCaller(ops, name));
  return {
    clock,
    store,
    ops,
    intakeStore,
    intake,
    intakeOps,
    stepsStore,
    looksStore,
    provenance,
    looks,
    ctx: ctx as World["ctx"],
    joined,
    acts,
    held,
  };
}

/** Lets callers see an act. */
export function show(w: World, act: string, ...callers: readonly CallerName[]): void {
  for (const name of callers) {
    const { caller } = w.ctx[name];
    w.acts.set(caller, (w.acts.get(caller) ?? new Set()).add(act));
  }
}

/** Calls an op as another package would, by a caller. */
export const ask = <A, T extends JsonValue, C extends string, N extends Nature>(
  w: World,
  who: CallerName,
  op: Op<A, T, C, N>,
  args: A,
): ReturnType<typeof call<A, T, C, N>> => call(w.intakeOps, w.ctx[who], op, args);

/** What an authored op wrote. */
export const written = <T extends JsonValue, C extends string, D extends object>(
  outcome: Outcome<Answer<T, "authored">, C, D>,
): T => value(outcome).written;

// ---- documents ----

const attribution = { producedBy: { component: INTAKE.name, version: "1.0.0" }, actor: actor("ann") };

/** Runs the work in a transaction of intake's. */
export function inTx<R extends Outcome<unknown, string, object>>(w: World, work: (tx: Transaction) => R): R {
  let result: R | undefined;
  transact(w.intakeStore, attribution, (tx) => {
    result = work(tx);
    return result.ok ? { ok: true as const, value: null } : { ok: false as const, code: result.code };
  });
  if (result === undefined) throw new Error("the work ran");
  return result;
}

const DOCUMENT = writeDocument(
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
    group: "oakland-team",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  } as Parameters<typeof writeDocument>[0],
  "",
);

export type Captured = { readonly document: Id<string>; readonly capture: Sha256Hex; readonly version: VersionKey };

/** Captures text as a document's bytes, its sight restricted to the project given where one is, in the transaction
 *  given or one of its own. */
export function capture(w: World, text: string, only?: Id<string>, open?: Transaction): Captured {
  const sha = digest(text);
  const files: GivenFile[] = [
    { held: "inline", path: "bundle.md", text: DOCUMENT, sha256: null },
    { held: "large", path: "capture.bin", sha256: sha, bytes: 1000 },
  ];
  const work = (tx: Transaction) => {
    const made = value(
      promote(w.intake, tx, w.ctx.cy, {
        target: {
          create: "document" as ObjectTypeName,
          year: 2026,
          slug: null,
          ...(only === undefined ? {} : { restrictedTo: [only] }),
        },
        writer: { writer: "authored" },
        files,
        resolves: [],
      }),
    ) as Promoted;
    value(registerBytes(w.provenance, tx, w.ctx.cy, sha, made.bundle, []));
    return { ok: true as const, value: { document: made.bundle, capture: sha, version: made.version } };
  };
  return value(open === undefined ? inTx(w, work) : work(open));
}

/** Removes a document by a gated deletion, its history kept. */
export const remove = (w: World, held: Captured): void =>
  void value(
    inTx(w, (tx) =>
      deleteBundle(w.intake, tx, w.ctx.cy, { bundle: held.document, base: held.version, reason: "captured in error" }),
    ),
  );

export const purged = async (w: World, target: WholeStore | OneBundle): Promise<void> =>
  void value(await purge(w.store, value(parseStoreName("oakland-team")), target));

export const purgeDocument = (w: World, held: Captured): Promise<void> =>
  purged(w, { form: "bundle", bundle: held.document });

// ---- looks ----

/** A page of a document, the first 1, as a place. */
export const onPage = (n: number) => ({ kind: "pdf-page", ref: `page ${n}`, page: n - 1 }) as const;

/** An address nothing is held for, looked at now by a sweep, and not found. */
export const absent = (w: World, given: Partial<LookGiven> = {}): LookGiven => ({
  at: instant(w.clock.now()),
  level: "documents",
  authority: { kind: "sweep", act: id("SWP-1") },
  subject: { kind: "address", address: "https://clerk.example.gov/minutes" },
  state: "looked_absent",
  governed: false,
  condition: null,
  bound: null,
  result: null,
  change: null,
  detail: null,
  ...given,
});

/** The same address, looked at by a sweep and found to hold a capture. */
export const present = (w: World, held: Captured, given: Partial<LookGiven> = {}): LookGiven =>
  absent(w, { state: "present", result: { kind: "capture", capture: held.capture }, ...given });

/** A search of the open web made now by run 1, by an engine, that gave nothing. */
export const searched = (w: World, given: Partial<LookGiven> = {}): LookGiven =>
  absent(w, {
    level: "internet",
    authority: { kind: "run", act: id("RUN-1") },
    subject: { kind: "web_search", engine: code("exa") },
    ...given,
  });

/** Records a look in a transaction of intake's, by the scheduler unless said otherwise. */
export const append = (
  w: World,
  look: LookGiven,
  who: CallerName = "scheduler",
): Outcome<LookLogged | LookCounted, LookRefused> => inTx(w, (tx) => appendLook(w.looks, tx, w.ctx[who], look));

/** Records a look that writes a row, and returns its id. */
export function logged(w: World, look: LookGiven, who: CallerName = "scheduler"): LookId {
  const answer = value(append(w, look, who));
  if (answer.logged !== "row") assert.fail("the look was counted");
  return answer.look;
}

export const byScheduler = (w: World): LookedBy => ({
  by: w.ctx.scheduler.caller,
  class: "scheduler",
  run: null,
});
export const byRun = (w: World, run = "RUN-1"): LookedBy => ({
  by: w.ctx.run1.caller,
  class: "assistant",
  run: id(run),
});

/** Every row of looks' own tables, as one text. */
export const rowsHeld = ({ storage: { sql } }: DurableObjectState): string =>
  JSON.stringify(
    [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%looks%'")].map(({ name }) => [
      ...sql.exec(`SELECT * FROM "${String(name)}"`),
    ]),
  );

/** Every expunging of looks' words so far: the table, the key, and whether a hold stood. */
export const expungings = (w: World): readonly (readonly [string, unknown, boolean | null])[] =>
  tombstones(w.looksStore, 0, 1000).tombstones.map((one) => [one.table, one.key, one.hold.stands]);

export const idsOf = (looks: readonly Look[]): readonly LookId[] => looks.map((look) => look.id);
