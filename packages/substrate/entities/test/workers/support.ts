// Helpers shared by the cases run in workerd: a store over the case's own object, the ops kernel with a caller package
// that depends on entities, the dimensions' registry, a test jurisdiction combined by `found/jurisdictions`, a
// document sight the case sets, and entities started over them.
import assert from "node:assert/strict";
import { type Jurisdiction } from "@civicsmith/found-id-spaces";
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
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
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
} from "@civicsmith/kernel-ops";
import { registerWentReader } from "@civicsmith/kernel-passages";
import {
  bindRecordPackage,
  cascade,
  createRecord,
  declareBundleType,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  originalsOf,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  readBundle,
  registerTeamReader,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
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
  purge,
  registerHoldCheck,
  transact,
} from "@civicsmith/kernel-store";
import {
  type CitedPassage,
  createEntity,
  type DocumentId,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  type PassageJudge,
  type Reference,
  registerEntitiesExpunged,
  registerPassageJudge,
  startEntities,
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

/** A made-up city: a project space, a supplier space and a fund space with one form each, a body space it marks as
 *  not published, and a time zone. */
export const HARBOR = {
  id: "test-harbor",
  name: "Harbor City (test)",
  covers: ["Harbor City"],
  test: true,
  time_zone: { value: "America/Los_Angeles", status: "researched", basis: T },
  language: { value: "en", basis: T },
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
    fund: { label: "fund code", forms: [{ form: "####", pattern: P("(\\d{4})"), normal: [{ group: 1 }], basis: T }] },
    body: { label: "body code", forms: [], publication: { published: false, basis: T } },
  },
};

/** The jurisdiction the given profiles combine into; a test profile it refuses is a defect of the fixture. */
export function jurisdiction(...profiles: object[]): Jurisdiction {
  const combined = combine(profiles as Profile[]);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const doc = (text: string) => text as DocumentId;

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-ann" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-bo" as SessionId },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

export type Contexts = Readonly<Record<"ann" | "bo" | "assistant" | "scheduler", CallContext>>;

/** What the judge answers of a passage: inside, past the last page, or a page count the record does not hold. */
const INSIDE = { ok: true, within: "inside" } as const;
export const OUTSIDE = { ok: false, code: "extent_outside", field: "page", value: 40, figure: 12 } as const;
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
const UNTOLD = { ok: true, ...UNCHECKED } as const;

/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly store: PackageStore;
  readonly dimensions: Dimensions;
  readonly reader: DimensionsReader;
  readonly caller: PackageOps;
  readonly entities: Entities;
  readonly ctx: Contexts;
  /** The documents the sight answers held; every other is unknown, and `hidden` ones held but unseen by `bo`. */
  readonly documents: Set<string>;
  readonly hidden: Set<string>;
  /** How the passage judge answers for a document: not released for use, or not one whose passage it finds inside;
   *  every other passage it finds inside. */
  readonly judged: Map<string, "held" | "outside" | "untold">;
  /** Binds the record beside entities, and answers entities' hold on it. */
  record(): RecordHold;
  /** Asked for by a case that expunges a document. */
  readonly following: Following | null;
  /** Purges the whole store, no hold standing. */
  purgeWhole(): Promise<void>;
  purgeDocument(document: DocumentId): Promise<void>;
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
};

const KEPT = value(declareIdKind("CAP", "sequential", null, false));
const KEPT_TYPE = value(
  declareBundleType("capture" as ObjectTypeName, KEPT, [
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
  idKinds: [KEPT],
  dependsOn: [],
};

/** What a case has where the record holds its documents and the scheduler runs. */
export type Following = {
  /** Promotes a document, which every caller sees, and answers its id. */
  document(): DocumentId;
  /** Deletes a document and expunges its history, as the act that expunges a document does. */
  expunge(document: DocumentId, ground: ExpungeGround): Promise<void>;
  /** Puts a copy in the place of a document's file, as follows the expunging of another document, and tells it. */
  givesWay(document: DocumentId, follows: DocumentId): Promise<void>;
  /** The documents a litigation hold stands over. */
  readonly holds: Set<string>;
  /** Fires the scheduler once. */
  fire(): Promise<void>;
};

/** A document's bundle as the record takes it. */
const documentText = writeDocument(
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
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  } as Parameters<typeof writeDocument>[0],
  "## Text\nThe captured text.\n",
);

/** Binds every package as the composition root would and starts entities. Documents `DOC-2026-0001` to
 *  `DOC-2026-0009` are held and seen, and the passage judge is registered unless asked otherwise. */
export async function world(
  state: DurableObjectState,
  options: { readonly passageJudge?: boolean; readonly following?: boolean } = {},
): Promise<World> {
  const clock = testClock();
  const storeName = value(parseStoreName("harbor-team"));
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, storeName, clock, randomness));
  const holds = new Set<string>();
  value(registerHoldCheck(store, async (over) => over.form === "bundle" && holds.has(over.bundle)));
  const own = value(bindPackage(store, ENTITIES_PACKAGE));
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
    registerSightProducer(ops, ({ actsFor }) => ({
      ok: true,
      value: { projects: actsFor === null ? "all" : [], skeleton: [], administers: false },
    })),
  );
  const entitiesOps = value(bindOpsPackage(ops, ENTITIES_PACKAGE));
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-reading"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [ENTITIES_PACKAGE.name],
    }),
  );
  const dimensions = createDimensions();
  const hold = value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE));
  const documents = new Set(Array.from({ length: 9 }, (_, i) => `DOC-2026-000${i + 1}`));
  const hidden = new Set<string>();
  let current = jurisdiction(HARBOR);
  const entities = value(
    startEntities(
      own,
      entitiesOps,
      hold,
      () => current,
      (ctx, document) => documents.has(document) && !(hidden.has(document) && ctx.caller === "bo"),
      clock,
    ),
  );
  /** Holds documents in the record beside entities, follows those expunged, and starts the scheduler. */
  const follows = async (): Promise<(ctx: CallContext) => Following> => {
    const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
    const record = createRecord(clock, randomness);
    value(registerTeamReader(record, () => "harbor-team" as TeamSlug));
    // What went from a letter as confidential was of a document that Bo could not see.
    const grounds = new Map<string, ExpungeGround["ground"]>();
    value(
      registerWentReader(record, (ctx, _letter, until) => ctx.caller !== "bo" || grounds.get(until) !== "confidential"),
    );
    const captures = value(bindPackage(store, CAPTURES));
    const held = value(bindRecordPackage(record, scopes.corpus, CAPTURES, [KEPT_TYPE]));
    const operation = value(declareMechanicalOperation(held, "replace_file", ["last_updated"]));
    let files = 0;
    const file = () => ({ held: "large", path: "file", sha256: sha256(`file ${++files}`), bytes: 900 }) as const;
    const scheduler = value(
      createScheduler(
        value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
        "scheduler",
        clock,
        { get: async () => await state.storage.getAlarm(), set: async () => {}, remove: async () => {} },
        value(bindPackage(store, SCHEDULER_PACKAGE)),
        10_000,
      ),
    );
    const hold = value(bindRecordPackage(record, scopes.meaning, ENTITIES_PACKAGE, []));
    value(
      registerEntitiesExpunged(entities, value(bindSchedulerPackage(scheduler, ENTITIES_PACKAGE)), hold, {
        fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>),
      }),
    );
    await startScheduler(scheduler);
    return (ctx) => {
      const by = { producedBy: { component: CAPTURES.name, version: "1.0.0" }, actor: ctx.caller };
      return {
        document() {
          const landed = value(
            transact(captures, by, (tx) =>
              promote(held, tx, ctx, {
                target: { create: "capture" as ObjectTypeName, year: 2026, slug: null },
                writer: { writer: "authored" },
                files: [{ held: "inline", path: "bundle.md", text: documentText, sha256: null }, file()],
                capture: "file",
                resolves: [],
              }),
            ),
          );
          if (landed.landed !== "promoted") throw new Error("a creation diverged");
          documents.add(landed.bundle);
          return landed.bundle;
        },
        async givesWay(document, follows) {
          await askHold(captures, { form: "bundle", bundle: document }, (hold) =>
            value(
              transact(captures, by, (tx) => {
                const asked = { bundle: document, follows, file: file(), operation, hold };
                value(replaceOriginal(held, tx, ctx, asked));
                return cascade(held, tx, ctx, { cause: "source_status", source: document });
              }),
            ),
          );
          grounds.set(originalsOf(held, document).gone.at(-1)?.at ?? "", grounds.get(follows) ?? "confidential");
        },
        async expunge(document, ground) {
          const base = value(readBundle(held, ctx, document)).version;
          await askHold(captures, { form: "bundle", bundle: document }, (answer) =>
            value(
              transact(captures, by, (tx) => {
                value(deleteBundle(held, tx, ctx, { bundle: document, base, reason: "It may not be held." }));
                return expungeHistory(held, tx, ctx, { bundle: document, versions: "every", ground, hold: answer });
              }),
            ),
          );
          documents.delete(document);
          grounds.set(document, ground.ground);
        },
        holds,
        async fire() {
          const { threw, admission } = await fire(scheduler);
          assert.deepEqual([threw, admission], [[], null]);
        },
      };
    };
  };
  const judged: World["judged"] = new Map();
  const judge: PassageJudge = async (_ctx, { document }) => {
    const answer = judged.get(document);
    if (answer === "held") return { ok: false, code: "document_not_in_use", heldFor: "awaiting_scan" };
    return { ok: true, value: { bounds: answer === "outside" ? OUTSIDE : answer === "untold" ? UNTOLD : INSIDE } };
  };
  if (options.passageJudge !== false)
    value(
      registerPassageJudge(entities, judge, (_ctx, document) =>
        judged.get(document) === "held" ? { inUse: false, heldFor: "awaiting_scan" } : { inUse: true, heldFor: null },
      ),
    );
  const followed = options.following === true ? await follows() : null;
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    assistant: value(await admitCaller(ops, "assistant")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  const following = followed?.(ctx.ann) ?? null;
  return {
    clock,
    store: own,
    dimensions,
    reader: dimensionsReader(dimensions),
    caller,
    entities,
    ctx,
    documents,
    hidden,
    judged,
    record() {
      const { meaning } = value(bindEveryScope(store, RECORD_PACKAGE));
      return value(bindRecordPackage(createRecord(clock, randomness), meaning, ENTITIES_PACKAGE, []));
    },
    following,
    async purgeWhole() {
      value(await purge(store, storeName, { form: "whole" }));
    },
    async purgeDocument(document) {
      value(await purge(store, storeName, { form: "bundle", bundle: document }));
    },
    setJurisdiction(j) {
      current = j;
    },
  };
}

/** Calls one of entities' ops as the caller package, as the context given (Ann's by default), with arguments from
 *  outside. */
export function act<A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
  w: World,
  op: Op<A, T, C, N>,
  args: unknown,
  ctx: CallContext = w.ctx.ann,
) {
  return call(w.caller, ctx, op, args as A);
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

/** A passage of the whole document. */
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** A passage of one page of the document. */
export const onPage = (document: string, page: number): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${page + 1}`, page } }) as unknown as CitedPassage;

/** A reference read on a page of the document. */
export const ref = (
  document: string,
  text: string,
  key: string | null = null,
  name: string | null = null,
  page = 0,
): Reference => ({ passage: onPage(document, page), text, key, name });
