// Helpers shared by the cases run in workerd: one store over the case's own object with the record bound in every
// scope; a capturing package whose documents are bundles, some restricted to a project, linking with ties' `links_to`;
// the ops kernel, the dimensions' registry, the scheduler and the work kernel; entities and traverse started; and ties
// started over them, its slots filled with fakes of their exact types.
import assert from "node:assert/strict";
import { type Jurisdiction } from "@civicsmith/found-id-spaces";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import {
  bindDimensionPackage,
  createDimensions,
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
import {
  type PassageReader,
  readPassage,
  registerPassageReader,
  registerWentReader,
} from "@civicsmith/kernel-passages";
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
  onProject,
  originalsOf,
  type Promoted,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  type RecordKernel,
  readBundle,
  registerEveryProjectReader,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import {
  type AlarmHost,
  bindSchedulerPackage,
  createScheduler,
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
  type ExpungeGround,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  projectStore,
  purge,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRoute,
  registerRunQuestions,
  registerRunReads,
  type WorkHold,
  type WorkKernel,
  type WorkRequest,
} from "@civicsmith/kernel-work";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  type Reference,
  registerEntitiesExpunged,
  registerPassageJudge,
  startEntities,
} from "@civicsmith/substrate-entities";
import { startTraverse, TRAVERSE_PACKAGE, type Traverse } from "@civicsmith/substrate-traverse";
import {
  type OriginReader,
  registerHypothesisTest,
  registerKeptReader,
  registerTextMarkReader,
  registerTextReader,
  startTies,
  THEME_PLACEMENT_WORK,
  TIES_PACKAGE,
  type Ties,
  type TiesStart,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

/** Asserts a refusal's code, and its offending items where given, and nothing else. */
export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  items?: readonly string[],
  label?: string,
): void {
  const got = outcome.ok
    ? { ok: true }
    : { ok: false, code: outcome.code, ...("items" in outcome && items !== undefined ? { items: outcome.items } : {}) };
  assert.deepEqual(got, { ok: false, code, ...(items === undefined ? {} : { items }) }, label);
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

const T = "TEST";
const P = (re: string) => ({ re });

/** A made-up city: a project space and a supplier space with one form each, and a time zone. */
const HARBOR = {
  id: "test-harbor",
  name: "Harbor City (test)",
  covers: ["Harbor City"],
  test: true,
  time_zone: { value: "America/Los_Angeles", status: "researched", basis: T },
  spaces: {
    project: {
      label: "project number",
      forms: [
        {
          form: "C#####",
          pattern: P("(C\\d{5,6})"),
          normal: [{ group: 1 }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
      ],
    },
    vendor: {
      label: "supplier number",
      forms: [
        {
          form: "V-######",
          pattern: P("V-?(\\d{1,6})"),
          normal: ["V-", { group: 1, unpad: true }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
      ],
    },
  },
};

function jurisdiction(): Jurisdiction {
  const combined = combine([HARBOR] as unknown as Profile[]);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string): Actor => value(parseActor(name));
export const id = (text: string) => text as Id<string>;

export const PROJECT_A = id("PRJ-2026-0001");
export const PROJECT_B = id("PRJ-2026-0002");

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  ada: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  /** The assistant in a run that Ann started over project A. */
  inRun: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: PROJECT_A } },
  },
  /** The assistant in a run that Bo started over the record alone, which sees no work of project A. */
  onRecord: {
    caller: actor("ai-2"),
    class: "assistant",
    actsFor: actor("bo"),
    session: null,
    run: { id: "RUN-2" as RunId, context: { kind: "record" } },
  },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

/** The question that the runs of `ai-2` count as over, which Ann may not see. */
export const QUESTION = id("QUES-2026-0000000000000001");

/** Ann sees project A, Bo project B; Ada administers and sees every project, as the operator and the scheduler do. */
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [PROJECT_B], skeleton: [], administers: false },
};
const EVERY: Sight = { projects: "all", skeleton: [], administers: true };

export type Contexts = Readonly<
  Record<
    "ann" | "bo" | "ada" | "sessionless" | "assistant" | "inRun" | "onRecord" | "operator" | "scheduler",
    CallContext
  >
>;

/** The capturing package's documents: bundles of one type, team-wide in the corpus scope, which ties' own hold, in the
 *  meaning scope, reads with their edges. */
const CAP = value(declareIdKind("CAP", "sequential", null, false));
const CAPTURE = "capture" as ObjectTypeName;
const CAPTURE_TYPE = value(
  declareBundleType(CAPTURE, CAP, [
    {
      version: 1,
      headings: ["## Text" as Heading],
      machine: { states: ["held"], legacyStates: [], transitions: [], retired: [], lowest: "held" },
    },
  ]),
);
const CAPTURES = {
  name: pkg("slice-capture"),
  scope: "corpus" as const,
  tables: [],
  idKinds: [CAP],
  dependsOn: [],
};

/** A project's own working document, held in project A's scope. */
const WRK = value(declareIdKind("WRK", "sequential", null, false));
const WORKING = "working" as ObjectTypeName;
const WORKING_TYPE = value(
  declareBundleType(WORKING, WRK, [
    {
      version: 1,
      headings: ["## Text" as Heading],
      machine: { states: ["held"], legacyStates: [], transitions: [], retired: [], lowest: "held" },
    },
  ]),
);
const WORKINGS = {
  name: pkg("slice-working"),
  scope: "project" as const,
  tables: [],
  idKinds: [WRK],
  dependsOn: [],
};

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly record: RecordKernel;
  readonly dimensions: Dimensions;
  readonly reader: DimensionsReader;
  readonly caller: PackageOps;
  readonly entities: Entities;
  readonly traverse: Traverse;
  readonly ties: Ties;
  readonly scheduler: Scheduler;
  readonly work: WorkHold;
  readonly workKernel: WorkKernel;
  /** Whether a call may see all that a run had read: any may, until a case says otherwise. */
  readonly reads: { seen: RunReads["seen"] };
  readonly ctx: Contexts;
  /** The requests the member's route took. */
  readonly requests: WorkRequest[];
  /** The origins the origin reader answers, by document. */
  readonly origins: Map<string, string>;
  /** The ids the hypothesis test answers true for. */
  readonly hypotheses: Set<string>;
  /** Which places of a document lie in a text kept inside the team; none of one that isn't here. */
  readonly keptPlaces: Map<string, (place: Extent) => boolean>;
  /** The documents held out of use, of those holding their captured bytes. */
  readonly outOfUse: Set<string>;
  /** How the passage reader answers for a document whose passages it does not find inside. */
  readonly passages: Map<string, "outside" | "untold">;
  /** The captured texts the text reader has read, by document, and the documents it was asked of. */
  readonly texts: Map<string, string>;
  /** The digest that the reader of a text's digest tells of a document; of any other it tells none. */
  readonly marks: Map<string, string>;
  readonly read: string[];
  readonly captures: {
    readonly store: PackageStore;
    readonly hold: RecordHold;
    readonly replaces: MechanicalOperation;
  };
  /** A project package's handle and its hold, opened on project A. */
  readonly working: { readonly store: PackageStore; readonly hold: RecordHold };
  /** The record's tables in the meaning scope, where a case may bind another record kernel. */
  readonly meaning: Parameters<typeof bindRecordPackage>[1];
  /** What ties was started with. */
  readonly start: TiesStart;
  /** What a litigation hold stands over: a document, or `whole` for the store. */
  readonly holds: Set<string>;
  /** The ground of each document expunged, and, by the instant a file gave way, of the one it followed. */
  readonly grounds: Map<string, ExpungeGround["ground"]>;
  /** Purges the whole store, no hold standing. */
  purgeWhole(): Promise<void>;
};

/** The bound the passage reader could not check, and the one a passage lies outside, as it answers them. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
export const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;
/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would, starts entities, traverse and ties, fills ties' hypothesis test
 *  and text reader and the record's passage reader (each unless asked not to), and starts the scheduler. */
export async function world(
  state: DurableObjectState,
  options: {
    readonly hypothesisTest?: boolean;
    readonly textReader?: boolean;
    readonly passageReader?: boolean;
  } = {},
): Promise<World> {
  const clock = testClock();
  const storeName = value(parseStoreName("harbor-team"));
  const store = value(
    openStore(state.storage, storeName, clock, {
      fill: (bytes) => crypto.getRandomValues(bytes),
    }),
  );
  const holds = new Set<string>();
  value(registerHoldCheck(store, async (over) => holds.has(over.form === "whole" ? "whole" : over.bundle)));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, { fill: (bytes) => crypto.getRandomValues(bytes) });
  value(registerTeamReader(record, () => "harbor-team" as TeamSlug));
  // What went from a letter as confidential was of a document that Bo could not see.
  const grounds: World["grounds"] = new Map();
  value(
    registerWentReader(record, (ctx, _letter, until) => ctx.caller !== "bo" || grounds.get(until) !== "confidential"),
  );
  value(
    registerProjectReader(record, (project) =>
      project === PROJECT_A ? { owners: [actor("ann")] } : project === PROJECT_B ? { owners: [actor("bo")] } : null,
    ),
  );
  value(registerEveryProjectReader(record, () => [PROJECT_A, PROJECT_B] as never));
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
  const hold = value(bindRecordPackage(record, stores.corpus, CAPTURES, [CAPTURE_TYPE]));
  const captures = {
    store: value(bindPackage(store, CAPTURES)),
    hold,
    replaces: value(declareMechanicalOperation(hold, "replace_file", ["last_updated"])),
  };
  const working = {
    store: projectStore(value(bindPackage(store, WORKINGS)), PROJECT_A),
    hold: onProject(value(bindRecordPackage(record, stores.project, WORKINGS, [WORKING_TYPE])), PROJECT_A),
  };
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
      value: caller.actsFor === null ? EVERY : (SIGHTS[caller.actsFor] ?? EVERY),
    })),
  );
  const dimensions = createDimensions();
  const reader = dimensionsReader(dimensions);

  const entitiesStore = value(bindPackage(store, ENTITIES_PACKAGE));
  const entities = value(
    startEntities(
      entitiesStore,
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      jurisdiction,
      (ctx, document) => heldAndVisible(captures.hold, ctx, document).ok,
      clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      (ctx, { document, extent }) =>
        readPassage(captures.hold, ctx, { document: document as Id<string>, extent: extent as never }, null),
      (ctx, document) => {
        const found = heldAndVisible(captures.hold, ctx, document);
        return found.ok && found.value.held === "bundle"
          ? { inUse: found.value.inUse, heldFor: found.value.heldFor }
          : { inUse: false, heldFor: null };
      },
    ),
  );
  const traverse = value(startTraverse(value(bindOpsPackage(ops, TRAVERSE_PACKAGE)), reader));

  const alarm: AlarmHost = {
    get: async () => null,
    set: async () => {},
    remove: async () => {},
  };
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      alarm,
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60_000,
    ),
  );
  value(
    registerEntitiesExpunged(
      entities,
      value(bindSchedulerPackage(scheduler, ENTITIES_PACKAGE)),
      value(bindRecordPackage(record, stores.meaning, ENTITIES_PACKAGE, [])),
      { fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>) },
    ),
  );
  const workKernel = createWork({ fill: (bytes) => crypto.getRandomValues(bytes) });
  const reads: World["reads"] = { seen: () => () => true };
  value(registerRunReads(workKernel, { seen: (of) => reads.seen(of) }));
  const requests: WorkRequest[] = [];
  value(
    registerRoute(workKernel, {
      route: "member",
      registered: () => undefined,
      take: async (_ctx, request) => {
        requests.push(request);
        return { ok: true, value: true };
      },
    }),
  );
  value(
    registerRunQuestions(workKernel, {
      over: (by) => (by === "ai-2" ? QUESTION : null),
      sees: ({ caller }) => caller !== "ann",
    }),
  );
  const work = value(bindWorkPackage(workKernel, TIES_PACKAGE.name, [THEME_PLACEMENT_WORK]));
  const origins = new Map<string, string>();
  const origin: OriginReader = (_ctx, document) => {
    const found = origins.get(document);
    return found === undefined ? { origin: null } : { origin: found };
  };
  const start: TiesStart = {
    store: value(bindPackage(store, TIES_PACKAGE)),
    ops: value(bindOpsPackage(ops, TIES_PACKAGE)),
    dimension: value(bindDimensionPackage(dimensions, TIES_PACKAGE)),
    record: value(bindRecordPackage(record, stores.meaning, TIES_PACKAGE, [])),
    scheduler: value(bindSchedulerPackage(scheduler, TIES_PACKAGE)),
    work,
    entities,
    traverse,
    jurisdiction,
    origin,
    clock,
  };
  const ties = value(startTies(start));
  const hypotheses = new Set<string>();
  const keptPlaces = new Map<string, (place: Extent) => boolean>();
  value(registerKeptReader(ties, () => (given) => keptPlaces.get(given) ?? null));
  if (options.hypothesisTest !== false) value(registerHypothesisTest(ties, (given) => hypotheses.has(given)));
  const texts = new Map<string, string>();
  const marks = new Map<string, string>();
  value(registerTextMarkReader(ties, async (_ctx, document) => marks.get(document) ?? null));
  const read: string[] = [];
  if (options.textReader !== false)
    value(
      registerTextReader(ties, async (_ctx, document, written) => {
        read.push(document);
        return texts.get(document)?.includes(written) ?? null;
      }),
    );
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-reading"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [TIES_PACKAGE.name, ENTITIES_PACKAGE.name, TRAVERSE_PACKAGE.name],
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    ada: value(await admitCaller(ops, "ada")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
    inRun: value(await admitCaller(ops, "inRun")),
    onRecord: value(await admitCaller(ops, "onRecord")),
    operator: value(await admitCaller(ops, "operator")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return {
    clock,
    record,
    dimensions,
    reader,
    caller,
    entities,
    traverse,
    ties,
    scheduler,
    work,
    workKernel,
    reads,
    ctx,
    requests,
    origins,
    hypotheses,
    keptPlaces,
    outOfUse,
    grounds,
    passages,
    texts,
    marks,
    read,
    captures,
    working,
    meaning: stores.meaning,
    start,
    holds,
    async purgeWhole() {
      value(await purge(store, storeName, { form: "whole" }));
    },
  };
}

/** Calls one of ties' (or entities') ops as the caller package, as the context given (Ann's by default), with
 *  arguments from outside. */
export function act<A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
  w: World,
  op: Op<A, T, C, N>,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
) {
  return call(w.caller, ctx, op, args as A);
}

/** An edge as a document's references hold it. */
export type EdgeEntry = {
  readonly kind: string;
  readonly target: string;
  readonly status: string;
  readonly note: string;
};

/** Promotes a captured document holding the edges given and the text given, restricted to project A (seen by Ann and
 *  Ada, never by Bo) when asked, and answers what the record answered. */
export function promoteCapture(
  w: World,
  references: readonly EdgeEntry[],
  hidden = false,
  body = "The captured text.",
  original = false,
) {
  const text = writeDocument(
    {
      id: "CAP-2026-0000",
      object_type: "capture",
      schema: "capture@1",
      title: "A captured document",
      current_state: "held",
      prior_state: null,
      created: "2026-01-01T00:00:00Z",
      last_updated: "2026-01-01T00:00:00Z",
      produced_by: "tester",
      group: "harbor-team",
      references: references.map((edge) => ({ ...edge })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    `## Text\n${body}\n`,
  );
  let answer: ReturnType<typeof promote> | null = null;
  transact(
    w.captures.store,
    { producedBy: { component: pkg("slice-capture"), version: "1.0.0" }, actor: actor("ann") },
    (tx) => {
      answer = promote(w.captures.hold, tx, w.ctx.ann, {
        target: hidden
          ? { create: CAPTURE, year: 2026, slug: null, restrictedTo: [PROJECT_A] }
          : { create: CAPTURE, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text, sha256: null },
          ...(original ? [{ held: "large", path: "capture.bin", sha256: sha256(body), bytes: 1000 } as const] : []),
        ],
        ...(original ? { capture: "capture.bin" } : {}),
        resolves: [],
      });
      return answer.ok ? { ok: true as const, value: null } : { ok: false as const, code: answer.code };
    },
  );
  if (answer === null) assert.fail("a capture was not attempted");
  return answer as ReturnType<typeof promote>;
}

/** Holds a working document in project A's scope, linking with `links_to` to the documents given; answers its id. */
export function workingDocument(w: World, links: readonly string[]): string {
  const text = writeDocument(
    {
      id: "WRK-2026-0000",
      object_type: "working",
      schema: "working@1",
      title: "A project's working document",
      current_state: "held",
      prior_state: null,
      created: "2026-01-01T00:00:00Z",
      last_updated: "2026-01-01T00:00:00Z",
      produced_by: "tester",
      group: "harbor-team",
      references: links.map((target) => ({ kind: "links_to", target, status: "confirmed", note: "linked" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Text\nThe project's own text.\n",
  );
  let landed: Promoted | null = null;
  transact(
    w.working.store,
    { producedBy: { component: pkg("slice-working"), version: "1.0.0" }, actor: actor("ann") },
    (tx) => {
      landed = value(
        promote(w.working.hold, tx, w.ctx.ann, {
          target: { create: WORKING, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
          resolves: [],
        }),
      ) as Promoted;
      return { ok: true as const, value: null };
    },
  );
  if (landed === null) assert.fail("a working document was not held");
  return (landed as Promoted).bundle;
}

/** Captures a document, linking with `links_to` to the documents given, holding the text given, hidden from Bo when
 *  asked; answers its id. */
export function capture(
  w: World,
  options: {
    readonly links?: readonly string[];
    readonly hidden?: boolean;
    readonly text?: string;
    readonly original?: boolean;
  } = {},
) {
  const links = (options.links ?? []).map((target) => ({
    kind: "links_to",
    target,
    status: "confirmed",
    note: "linked in the source",
  }));
  return (value(promoteCapture(w, links, options.hidden === true, options.text, options.original)) as Promoted).bundle;
}

/** Deletes a captured document and expunges its history on the ground given, as the act that expunges one does. */
export async function expungeCapture(w: World, document: string, ground: ExpungeGround): Promise<void> {
  const bundle = document as Id<string>;
  const { hold: captures, store } = w.captures;
  const by = { producedBy: { component: pkg("slice-capture"), version: "1.0.0" }, actor: w.ctx.ada.caller };
  const base = value(readBundle(captures, w.ctx.ada, bundle)).version;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(captures, tx, w.ctx.ada, { bundle, base, reason: "It may not be held." }));
        return expungeHistory(captures, tx, w.ctx.ada, { bundle, versions: "every", ground, hold });
      }),
    ),
  );
  w.grounds.set(document, ground.ground);
}

/** Puts a copy in the place of a captured document's file, as follows the expunging of another document, and tells it. */
export async function givesWay(w: World, document: string, follows: string): Promise<void> {
  const bundle = document as Id<string>;
  const { hold: captures, store, replaces: operation } = w.captures;
  const by = { producedBy: { component: pkg("slice-capture"), version: "1.0.0" }, actor: w.ctx.ada.caller };
  const file = { held: "large", path: "copy.bin", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        const asked = { bundle, follows: follows as Id<string>, file, operation, hold };
        value(replaceOriginal(captures, tx, w.ctx.ada, asked));
        return cascade(captures, tx, w.ctx.ada, { cause: "source_status", source: bundle });
      }),
    ),
  );
  w.grounds.set(originalsOf(captures, bundle).gone.at(-1)?.at ?? "", w.grounds.get(follows) ?? "confidential");
}

/** Registers an entity and answers its id. */
export async function entity(w: World, label: string, kind = "person", aliases: readonly string[] = []) {
  return value(await act(w, createEntity, { kind, label, aliases })).written.entity as EntityId;
}

/** A passage of one page of the document. */
export const onPage = (document: string, page = 0): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page + 1}`, page } }) as unknown as CitedPassage;

/** A reference read on a page of the document. */
export const ref = (document: string, text: string, page = 0, key: string | null = null): Reference => ({
  passage: onPage(document, page),
  text,
  key,
  name: null,
});

/** Ties' own tables, held through a second handle on the world's storage. */
export const heldApart = (state: DurableObjectState): PackageStore =>
  value(
    bindPackage(
      value(
        openStore(state.storage, value(parseStoreName("harbor-team")), testClock(), {
          fill: (bytes) => crypto.getRandomValues(bytes),
        }),
      ),
      TIES_PACKAGE,
    ),
  );

/** Writes to Ties' own tables, as only what an earlier release left there, or two acts in one instant, could. */
export function writing(state: DurableObjectState, write: (tx: Transaction) => void): void {
  const by = { producedBy: { component: TIES_PACKAGE.name, version: "test" }, actor: actor("ann") };
  value(
    transact(heldApart(state), by, (tx) => {
      write(tx);
      return { ok: true as const, value: null };
    }),
  );
}
