// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound with an intake
// package that owns captured documents; the ops kernel with callers admitted through it; entities, the scheduler and
// work started over them; and bias started over those as the composition root would, with readers of positions,
// capabilities, owners and activity the cases may change, one source of work products and one of measures.
import assert from "node:assert/strict";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
import type { Position } from "@civicsmith/kernel-authority";
import { bindDimensionPackage, createDimensions } from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Id,
  type Instant,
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
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { type NotCitable, registerPassageReader } from "@civicsmith/kernel-passages";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  heldAndVisible,
  type Promoted,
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
  type FiringReport,
  fire,
  SCHEDULER_PACKAGE,
  type Scheduler,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  bindEveryScope,
  bindPackage,
  type Clock,
  expunge,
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
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRoute,
  registerRunReads,
  type WorkRequest,
} from "@civicsmith/kernel-work";
import { createEntity, declareRelation, ENTITIES_PACKAGE, startEntities } from "@civicsmith/substrate-entities";
import {
  adoptBiasSet,
  BIAS_BUNDLE,
  BIAS_PACKAGE,
  type Bias,
  type BiasStart,
  createBiasSet,
  type LensStamp,
  type MeasureAsked,
  type MeasureSource,
  type Observation,
  POLICY_STATEMENTS_WORK,
  registerMeasure,
  registerWorkProducts,
  type SetWritten,
  type Standing,
  startBias,
  type WorkProduct,
  type WorkProductKind,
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

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string): Actor => value(parseActor(name));

// ---- the jurisdiction ----

type Jurisdiction = ReturnType<BiasStart["jurisdiction"]>;

/** The test profile Port Ellery, as the jurisdiction the active profiles read as, with whatever a case changes. */
export function portEllery(over: Record<string, unknown> = {}): Jurisdiction {
  const id = profileId("test-port-ellery");
  const held = id === null ? null : get(id);
  if (held === null) assert.fail("the test profile is held");
  const profile = Object.entries({ ...structuredClone(held), ...over }).filter(([, one]) => one !== undefined);
  const combined = combine([Object.fromEntries(profile) as Profile]);
  if (!combined.ok) throw new Error(`the test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

// ---- callers ----

/** Oversight, which Ada owns and Ann has joined; Eve sees it and never joined; Ivy is invited. Budget is Bo's own, and
 *  hidden from everyone else. */
export const OVERSIGHT = "PROJ-2026-0001" as Id<string>;
export const BUDGET = "PROJ-2026-0002" as Id<string>;

type Name = "ann" | "bo" | "ada" | "eve" | "ivy" | "cy" | "sessionless" | "assistant" | "inRun" | "scheduler";

const member = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});
const CALLERS: Readonly<Record<Name, ResolvedCaller>> = {
  ann: member("ann"),
  bo: member("bo"),
  ada: member("ada"),
  eve: member("eve"),
  ivy: member("ivy"),
  cy: member("cy"),
  sessionless: { ...member("ann"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  /** The assistant in a run that Ann started over her project. */
  inRun: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: OVERSIGHT } },
  },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
const NOTHING: Sight = { projects: [], skeleton: [], administers: false };
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { ...NOTHING, projects: [OVERSIGHT] },
  bo: { ...NOTHING, projects: [BUDGET] },
  ada: { ...NOTHING, projects: [OVERSIGHT], administers: true },
  eve: { ...NOTHING, projects: [OVERSIGHT] },
  ivy: { ...NOTHING, skeleton: [OVERSIGHT] },
};
const POSITIONS: Readonly<Record<string, Position>> = {
  [`ann:${OVERSIGHT}`]: "joined",
  [`ada:${OVERSIGHT}`]: "owner",
  [`eve:${OVERSIGHT}`]: "uninvited",
  [`ivy:${OVERSIGHT}`]: "invited",
  [`bo:${BUDGET}`]: "owner",
  [`ai-1:${OVERSIGHT}`]: "joined",
};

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
      headings: [],
      machine: { states: ["captured"], legacyStates: [], transitions: [], retired: [], lowest: "captured" },
    },
  ]),
);

export type TestClock = Clock & { advance(milliseconds: number): void };

/** The work products the one source holds, in the order they finished, and which a caller may not see. */
export type Works = {
  readonly held: WorkProduct[];
  readonly unseen: Set<string>;
  pages: number;
  /** Told of each page and each piece asked for, before it is answered; it may throw. */
  asked: (what: "page" | "piece") => void;
};
/** What the one measure answers: its figures, or `null` where it cannot; what it refuses to measure; and its cases. */
export type Measures = {
  figures: Omit<Standing, "at"> | null | "throws";
  judged: (asked: MeasureAsked) => boolean;
  cases: readonly Observation[];
  readonly computed: MeasureAsked[];
};

export type World = {
  readonly clock: TestClock;
  readonly store: Store;
  readonly start: BiasStart;
  readonly bias: Bias;
  /** How what runs had read stands to a call: everything seen, until a case says otherwise. */
  readonly reads: { seen: RunReads["seen"] };
  readonly scheduler: Scheduler;
  readonly caller: PackageOps;
  readonly record: RecordHold;
  readonly intake: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Readonly<Record<Name, CallContext>>;
  readonly works: Works;
  readonly measures: Measures;
  /** The digests of captured files withdrawn from use, and what the passage reader answers. */
  readonly withdrawn: Set<string>;
  readonly passages: { answer: "inside" | "outside" | "undetermined" | NotCitable["why"] };
  readonly inactive: Set<string>;
  /** The requests the member's route has taken. */
  readonly requests: WorkRequest[];
  setJurisdiction(j: Jurisdiction): void;
};

export type Options = {
  /** Runs once bias has started and before its slots are filled. */
  readonly before?: (bias: Bias, start: BiasStart) => void;
  readonly passagesUnread?: boolean;
};

export const RUN = "ai_run" as WorkProductKind;

export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  let now = Date.UTC(2026, 11, 21, 17, 30, 0, 250);
  const clock: TestClock = {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
  };
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, randomness));
  value(registerHoldCheck(store, async () => false));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  const projects: BiasStart["projects"] = (project) =>
    project === OVERSIGHT ? { owners: [actor("ada")] } : project === BUDGET ? { owners: [actor("bo")] } : null;
  value(registerProjectReader(kernel, projects));
  const passages: World["passages"] = { answer: "inside" };
  if (options.passagesUnread !== true)
    value(
      registerPassageReader(kernel, () =>
        passages.answer === "outside"
          ? { ok: false, code: "extent_outside", field: "page", value: 12, figure: 9 }
          : passages.answer === "undetermined"
            ? { ok: true, within: "undetermined", level: "page_count", why: "not_held" }
            : passages.answer === "inside"
              ? { ok: true, within: "inside" }
              : { citable: false, why: passages.answer },
      ),
    );
  const withdrawn = new Set<string>();
  value(
    registerUseReader(kernel, (_document, files) =>
      files.some((file) => withdrawn.has(file))
        ? { use: "held", code: "threat_found" as ForeignCode }
        : { use: "released" },
    ),
  );

  const ops = createOps<"credential_unknown", never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const found = CALLERS[presented as Name];
      return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
    }),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerSightProducer(ops, ({ actsFor, class: from }) => ({
      ok: true,
      value: from === "scheduler" ? { ...NOTHING, projects: "all" } : (SIGHTS[String(actsFor)] ?? NOTHING),
    })),
  );

  const intake = {
    store: value(bindPackage(store, INTAKE)),
    hold: value(bindRecordPackage(kernel, stores.corpus, INTAKE, [documentType])),
  };
  let current = portEllery();
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(createDimensions(), ENTITIES_PACKAGE)),
      () => current,
      (ctx, document) => heldAndVisible(intake.hold, ctx, document).ok,
      clock,
    ),
  );
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        get: async () => alarm,
        set: async (at) => {
          alarm = at;
        },
        remove: async () => {
          alarm = null;
        },
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore,
      10_000,
    ),
  );
  const work = createWork(randomness);
  const reads: World["reads"] = { seen: () => () => true };
  value(registerRunReads(work, { seen: (of) => reads.seen(of) }));
  const requests: WorkRequest[] = [];
  value(
    registerRoute(work, {
      route: "member",
      registered: () => {},
      take: async (_ctx, request) => {
        requests.push(request);
        return { ok: true, value: true };
      },
    }),
  );
  const inactive = new Set<string>();
  const record = value(bindRecordPackage(kernel, stores.meaning, BIAS_PACKAGE, [BIAS_BUNDLE]));
  const start: BiasStart = {
    store: value(bindPackage(store, BIAS_PACKAGE)),
    ops: value(bindOpsPackage(ops, BIAS_PACKAGE)),
    record,
    scheduler: value(bindSchedulerPackage(scheduler, BIAS_PACKAGE)),
    work: value(bindWorkPackage(work, BIAS_PACKAGE.name, [POLICY_STATEMENTS_WORK as never])),
    entities,
    projects,
    position: (ctx, project) => POSITIONS[`${ctx.caller}:${project}`] ?? null,
    active: (one) => !inactive.has(one),
    contribute: (ctx) => ctx.class === "interface" && ctx.session !== null && ctx.caller !== actor("cy"),
    jurisdiction: () => current,
    clock,
    randomness,
  };
  const bias = value(startBias(start));
  options.before?.(bias, start);

  const works: Works = { held: [], unseen: new Set(), pages: 0, asked: () => {} };
  value(
    registerWorkProducts(bias, RUN, {
      page: (after, limit) => {
        works.pages += 1;
        works.asked("page");
        const from = after === null ? 0 : Number(after);
        const products = works.held.filter((one) => one.finished).slice(from, from + limit);
        return { products, next: products.length === 0 ? null : String(from + products.length) };
      },
      read: (id) => {
        works.asked("piece");
        return works.held.find((one) => one.id === id) ?? null;
      },
      sees: (ctx, id) => {
        const one = works.held.find((held) => held.id === id);
        if (one === undefined || works.unseen.has(`${ctx.caller}:${id}`)) return false;
        const { projects: seen } = ctx.sight;
        return one.project === null || seen === "all" || seen.includes(one.project);
      },
    }),
  );
  const measures: Measures = {
    figures: { holds: 38, of: 41, undetermined: 0 },
    judged: () => true,
    cases: [],
    computed: [],
  };
  const source: MeasureSource = {
    judge: (_ctx, asked) => measures.judged(asked),
    measure: (_ctx, asked) => {
      measures.computed.push(asked);
      if (measures.figures === "throws") throw new Error("the measure broke");
      return measures.figures;
    },
    observations: (_ctx, _asked, after, limit) =>
      after !== null && after !== "1"
        ? { ok: false, code: "position_malformed" }
        : { ok: true, value: { items: measures.cases.slice(0, limit), next: null } },
  };
  value(registerMeasure(bias, "late_stage", source));

  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [BIAS_PACKAGE.name, ENTITIES_PACKAGE.name],
    }),
  );
  const ctx = {} as Record<Name, CallContext>;
  for (const name of Object.keys(CALLERS) as Name[]) ctx[name] = value(await admitCaller(ops, name));
  return {
    clock,
    store,
    start,
    bias,
    reads,
    scheduler,
    caller,
    record,
    intake,
    ctx,
    works,
    measures,
    withdrawn,
    passages,
    inactive,
    requests,
    setJurisdiction(j) {
      current = j;
    },
  };
}

/** The object's state with every statement run over its storage counted: how many rows they read, and wrote. */
export function metered(state: DurableObjectState): {
  readonly state: DurableObjectState;
  rowsRead(): number;
  rowsWritten(): number;
} {
  const cursors: { readonly rowsRead: number; readonly rowsWritten: number }[] = [];
  const over = <T extends object>(target: T, own: Record<PropertyKey, unknown>): T =>
    new Proxy(target, {
      get(held, key) {
        if (Object.hasOwn(own, key)) return own[key];
        const found: unknown = Reflect.get(held, key, held);
        return typeof found === "function" ? found.bind(held) : found;
      },
    });
  const { storage } = state;
  const sql = over(storage.sql, {
    exec: (query: string, ...bindings: unknown[]) => {
      const cursor = storage.sql.exec(query, ...bindings);
      cursors.push(cursor);
      return cursor;
    },
  });
  return {
    state: over(state, { storage: over(storage, { sql }) }),
    rowsRead: () => cursors.reduce((sum, one) => sum + one.rowsRead, 0),
    rowsWritten: () => cursors.reduce((sum, one) => sum + one.rowsWritten, 0),
  };
}

// ---- acting ----

/** Calls an op as the context given (Ann's by default), with arguments from outside. */
export const act = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
  w: World,
  op: Op<A, T, C, N>,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
) => call(w.caller, ctx, op, args as A);

/** Calls an authored op and answers what it wrote. */
export async function wrote<A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "authored">,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
): Promise<T> {
  return value(await act(w, op, args, ctx)).written;
}

/** Fires the scheduler once, as its alarm would, at the clock's instant. */
export const fireOnce = (w: World): Promise<FiringReport> => fire(w.scheduler);

/** Registers an entity of the kind given, and answers its id. */
export async function entity(w: World, label: string, kind = "office"): Promise<string> {
  return (await wrote(w, createEntity, { label, kind, aliases: [] })).entity;
}

export async function related(w: World, from: string, to: string, kind = "member_of"): Promise<string> {
  const args = { from, to, kind, justification: "The charter places it there.", cites: null };
  return (await wrote(w, declareRelation, args as never)).relation;
}

let captures = 0;

/** A captured document, its sight restricted to the projects given, if any; and the digest of its file. */
export function captured(
  w: World,
  restrictedTo?: readonly Id<string>[],
): { readonly id: string; readonly file: string } {
  captures += 1;
  const file = sha256(`capture ${captures}`);
  const at = "2026-01-01T00:00:00Z";
  const text = writeDocument(
    {
      id: "DOC-2026-0000",
      object_type: "document",
      schema: "document@1",
      title: "A captured document",
      current_state: "captured",
      prior_state: null,
      created: at,
      last_updated: at,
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
  const attribution = { producedBy: { component: INTAKE.name, version: "1.0.0" }, actor: actor("ann") };
  const made = value(
    transact(w.intake.store, attribution, (tx) =>
      promote(w.intake.hold, tx, w.ctx.ann, {
        target: {
          create: "document" as ObjectTypeName,
          year: 2026,
          slug: null,
          ...(restrictedTo === undefined ? {} : { restrictedTo }),
        },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text, sha256: null },
          { held: "large", path: "capture.bin", sha256: file, bytes: 1000 },
        ],
        resolves: [],
      }),
    ),
  ) as Promoted;
  return { id: made.bundle, file };
}

export const passage = (document: string, page = 0) => ({
  document,
  extent: { kind: "pdf-page", ref: `page ${page + 1}`, page },
});

// ---- sets ----

/** Expunges a revision's words, as the package that owns them could. */
export async function expungeWords(w: World, set: string): Promise<void> {
  const { store } = w.start;
  const table = BIAS_PACKAGE.tables.find((one) => String(one.name) === "revision");
  if (table === undefined) assert.fail("the words are held in a table of their own");
  const attribution = { producedBy: { component: BIAS_PACKAGE.name, version: "0.1.0" }, actor: actor("ada") };
  await askHold(store, { form: "bundle", bundle: set as never }, (hold) =>
    value(
      transact(store, attribution, (tx) =>
        expunge(tx, table, { set_id: set, revision: 1 }, { ground: "confidential" }, actor("ada"), hold),
      ),
    ),
  );
}

const UNMARKED = { text: null, justification: null };

/** A statement as a member gives it: a scrutiny statement about an office nobody registered, unless said otherwise. */
export const statement = (over: Record<string, unknown> = {}) => ({
  id: null,
  kind: "scrutiny",
  effect: null,
  subject: "ENT-2026-0900",
  text: "Read this office's figures beside the audited ones.",
  justification: "Its figures were revised twice this year.",
  citations: [],
  overrides: null,
  locked: false,
  measure: null,
  drafted: UNMARKED,
  ...over,
});

/** A set's content as a member gives it, complete enough to be adopted. */
export const content = (statements: readonly unknown[] = [statement()], over: Record<string, unknown> = {}) => ({
  title: "How we read the record",
  opening: null,
  statements,
  doesNotEnforce: "It checks no headline.",
  source: null,
  drafted: { title: null, opening: null, doesNotEnforce: null },
  ...over,
});

/** A content read back, as a member revising it gives it. */
export const given = (read: unknown, over: Record<string, unknown> = {}) => ({
  ...(structuredClone(read) as Record<string, unknown>),
  ...over,
});

/** Creates a set and brings it to `adopted`: for the team, or for Oversight, whose owner and administrator Ada is. */
export async function adoptedSet(
  w: World,
  statements: readonly unknown[],
  options: { readonly project?: Id<string>; readonly over?: Record<string, unknown> } = {},
): Promise<SetWritten> {
  const by = options.project === BUDGET ? w.ctx.bo : w.ctx.ada;
  const { moveBiasSet } = await import("../../contract.ts");
  const made = await wrote(
    w,
    createBiasSet,
    { project: options.project ?? null, content: content(statements, options.over), standsAt: "proposed" },
    by,
  );
  return wrote(w, moveBiasSet, { set: made.set, revision: 1, to: "adopted", reason: "Agreed by the team." }, by);
}

/** Adopts a set at a level: the team's as Ada, Budget's as Bo. */
export const adopt = (w: World, set: string, project: Id<string> | null = null, revision = 1) =>
  wrote(
    w,
    adoptBiasSet,
    { set, revision, project, reason: "It is how we work." },
    project === BUDGET ? w.ctx.bo : w.ctx.ada,
  );

/** A set brought to `adopted` and adopted at its level. */
export async function inForce(
  w: World,
  statements: readonly unknown[],
  project: Id<string> | null = null,
): Promise<SetWritten> {
  const made = await adoptedSet(w, statements, project === null ? {} : { project });
  await adopt(w, made.set, project);
  return made;
}

/** The first id a set gives, and those after it, as an override names them. */
export const nth = (n: number) => `s${String(n).padStart(4, "0")}`;

/** A finished run over a question, made for a project or none under the stamp given. */
export function finished(w: World, id: string, lens: LensStamp | null, over: Partial<WorkProduct> = {}): WorkProduct {
  const product: WorkProduct = {
    id,
    over: "INQ-2026-0001" as Id<string>,
    project: null,
    member: actor("ann"),
    lens,
    since: "2026-12-21T17:00:00.000Z" as Instant,
    finished: true,
    remakes: null,
    ...over,
  };
  w.works.held.push(product);
  return product;
}
