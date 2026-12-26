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
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
} from "@civicsmith/kernel-ops";
import { bindRecordPackage, createRecord, RECORD_PACKAGE, type RecordHold } from "@civicsmith/kernel-record";
import {
  bindEveryScope,
  bindPackage,
  type Clock,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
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
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: null },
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
  /** Purges the whole store, no hold standing. */
  purgeWhole(): Promise<void>;
  purgeDocument(document: DocumentId): Promise<void>;
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
};

/** Binds every package as the composition root would and starts entities. Documents `DOC-2026-0001` to
 *  `DOC-2026-0009` are held and seen, and the passage judge is registered unless asked otherwise. */
export async function world(
  state: DurableObjectState,
  options: { readonly passageJudge?: boolean } = {},
): Promise<World> {
  const clock = testClock();
  const storeName = value(parseStoreName("harbor-team"));
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, storeName, clock, randomness));
  value(registerHoldCheck(store, async () => false));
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
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: [], skeleton: [], administers: false } })));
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
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    assistant: value(await admitCaller(ops, "assistant")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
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
