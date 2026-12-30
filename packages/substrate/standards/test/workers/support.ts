// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope with
// an intake package that owns captured documents and provenance beside it; the ops kernel with callers admitted
// through it; entities, the scheduler, work and time started over them; the norms core started as the
// composition root starts it, with standards started over it and a test law layer registered beside it; and a test
// jurisdiction combined by `found/jurisdictions`.
import assert from "node:assert/strict";
import { combine, get, type Profile, profileId } from "@civicsmith/found-jurisdictions";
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
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  type Sha256Hex,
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
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import { type PassageReader, registerPassageReader, registerWentReader } from "@civicsmith/kernel-passages";
import {
  PROVENANCE_PACKAGE,
  type Provenance,
  recordReceipt,
  registerBytes,
  startProvenance,
} from "@civicsmith/kernel-provenance";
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
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Attribution,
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
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, type WorkRequestId } from "@civicsmith/kernel-work";
import {
  type CitedPassage,
  createEntity,
  ENTITIES_PACKAGE,
  type Entities,
  type EntityId,
  startEntities,
} from "@civicsmith/substrate-entities";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import {
  declareNorm,
  holdPortion,
  type KindRegistration,
  type LayerHold,
  type LayerRegistration,
  NORMS_PACKAGE,
  type Norm,
  type Norms,
  openNorms,
  registerLayer,
} from "@civicsmith/substrate-norms";
import {
  type Event,
  holdEvent,
  recordDatedFacts,
  registerHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  type Time,
} from "@civicsmith/substrate-time";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import { STANDARDS_PACKAGE, type Standards, startStandards } from "../../contract.ts";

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

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));

// ---- the jurisdiction ----

type Jurisdiction = ReturnType<Parameters<typeof startEntities>[3]>;

/** The test profile Port Ellery. */
export function portEllery(): Profile {
  const id = profileId("test-port-ellery");
  const held = id === null ? null : get(id);
  if (held === null) assert.fail("the test profile is held");
  return structuredClone(held);
}

export function jurisdiction(...profiles: Profile[]): Jurisdiction {
  const combined = combine(profiles);
  if (!combined.ok) throw new Error(`a test profile is refused: ${JSON.stringify(combined.errors)}`);
  return { view: combined.view, conflicts: combined.conflicts };
}

// ---- callers ----

/** The project Ann sees and Bo does not; Ada owns it. */
export const PROJECT_A = "PRJ-2026-0001" as Id<string>;

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  ada: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: "s-3" as SessionId },
  sessionless: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: null },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("bo"), session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  ada: { projects: [PROJECT_A], skeleton: [], administers: true },
  cy: { projects: [], skeleton: [], administers: false },
};

export type Contexts = Readonly<Record<"ann" | "bo" | "ada" | "sessionless" | "assistant", CallContext>>;

// ---- the test law layer ----

const kind = (k: KindRegistration["kind"]): KindRegistration => ({
  kind: k,
  imposes: true,
  restrictable: false,
  textKeptInTeam: null,
});

/** Policies: restrictable, so an adopting act may be a norm a caller may not see; no detail. */
export const POLICIES: LayerRegistration = {
  layer: pkg("substrate-policies"),
  kinds: [{ kind: "policy", imposes: false, restrictable: true, textKeptInTeam: null }],
  roles: [],
  own: [],
  detail: {},
};

/** Laws: statutes, regulations and ordinances, which may incorporate a standard and adopt one; refers to, so a
 *  relation of another role than standards' is seen apart from incorporation. */
export const LAW: LayerRegistration = {
  layer: pkg("substrate-law"),
  kinds: [kind("statute"), kind("regulation"), kind("ordinance")],
  roles: [{ role: "refers_to", from: null, to: null }],
  own: [],
  detail: {},
};

// ---- the world ----

const DOC = value(declareIdKind("DOC", "sequential", null, false));
const PRJ = value(declareIdKind("PRJ", "sequential", null, false));
const INTAKE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [PROVENANCE_PACKAGE.name],
};
const INQUIRY: PackageDeclaration<"meaning"> = {
  name: pkg("slice-inquiry"),
  scope: "meaning",
  tables: [],
  idKinds: [PRJ],
  dependsOn: [],
};
const machine = { states: ["captured"], legacyStates: [], transitions: [], retired: [], lowest: "captured" };
const documentType = value(
  declareBundleType("document" as ObjectTypeName, DOC, [{ version: 1, headings: [] as Heading[], machine }]),
);
const inquiryType = value(
  declareBundleType("inquiry" as ObjectTypeName, PRJ, [{ version: 1, headings: [] as Heading[], machine }]),
);

export type World = {
  readonly clock: TestClock;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly standards: Standards;
  /** The test law layer's hold on the core. */
  readonly law: LayerHold;
  readonly time: Time;
  readonly entities: Entities;
  readonly provenance: Provenance;
  readonly caller: PackageOps;
  readonly reader: DimensionsReader;
  readonly intake: { readonly store: PackageStore; readonly hold: RecordHold; readonly replaces: MechanicalOperation };
  readonly inquiry: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** Whether the record answers that a document holds a passage, and that a captured document is released for use. */
  readonly passages: { holds: boolean | null; inUse: boolean };
  /** Norms' own hold on ops: another package's, for standards. */
  readonly normsOps: PackageOps;
  /** The office read in the place of each that was corrected. */
  readonly corrected: Map<string, EntityId>;
  /** Lines by which one body is part of another from 2000 to the day given, or with no end recorded. */
  readonly parts: {
    readonly line: string;
    readonly from: string;
    readonly of: EntityId;
    readonly to: string | null;
  }[];
  /** Replaces the jurisdiction the reader gives. */
  setJurisdiction(j: Jurisdiction): void;
};

export type Options = {
  /** Runs before standards starts, the law layer registers and the core opens, given standards' own hold on ops and
   *  norms'. */
  readonly before?: (given: {
    readonly norms: Norms;
    readonly bindings: NormBindings;
    readonly ops: PackageOps;
    readonly normsOps: PackageOps;
  }) => void;
  /** Leaves standards unstarted: the core opens with the law and policies layers alone. */
  readonly unstarted?: boolean;
};

/** The bound the passage reader could not check, as it answers it. */
export const UNCHECKED = { within: "undetermined", level: "page_count", why: "not_held" } as const;
/** The bound the passage reader answers a passage lies outside. */
const OUTSIDE = { code: "extent_outside", field: "page", value: 12, figure: 9 } as const;

/** The bounds the passage reader answers for whether a document holds the passage: `null` where it cannot tell. */
const boundsOf = (holds: boolean | null): ReturnType<PassageReader> => {
  if (holds === null) return { ok: true, ...UNCHECKED };
  return holds ? { ok: true, within: "inside" } : { ok: false, ...OUTSIDE };
};

/** Binds every package as the composition root would, starts the core, starts standards and registers the test law
 *  layer over it, and opens it. */
export async function world(state: DurableObjectState, options: Options = {}): Promise<World> {
  const clock = testClock();
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ellery-team")), clock, randomness));
  value(registerHoldCheck(store, async () => false));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const kernel = createRecord(clock, randomness);
  value(registerTeamReader(kernel, () => "ellery-team" as TeamSlug));
  value(registerProjectReader(kernel, (project) => (project === PROJECT_A ? { owners: [actor("ada")] } : null)));
  // Of a person or an organisation only Ann is told what went, as who alone could see each document that was removed.
  value(registerWentReader(kernel, (who) => who.caller === actor("ann")));
  const passages: World["passages"] = { holds: true, inUse: true };
  value(registerPassageReader(kernel, () => boundsOf(passages.holds)));
  value(
    registerUseReader(kernel, () =>
      passages.inUse ? { use: "released" } : { use: "held", code: "threat_found" as ForeignCode },
    ),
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
          : { projects: [], skeleton: [], administers: false },
    })),
  );
  const dimensions = createDimensions();
  const intakeStore = value(bindPackage(store, INTAKE));
  const intakeHold = value(bindRecordPackage(kernel, stores.corpus, INTAKE, [documentType]));
  const replaces = value(declareMechanicalOperation(intakeHold, "replace_file", ["last_updated"]));
  const inquiryStore = value(bindPackage(store, INQUIRY));
  const inquiryHold = value(bindRecordPackage(kernel, stores.meaning, INQUIRY, [inquiryType]));
  const provenance = value(
    startProvenance(
      value(bindPackage(store, PROVENANCE_PACKAGE)),
      value(bindRecordPackage(kernel, stores.corpus, PROVENANCE_PACKAGE, [])),
      value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
      clock,
    ),
  );
  let current = jurisdiction(portEllery());
  const entities = value(
    startEntities(
      value(bindPackage(store, ENTITIES_PACKAGE)),
      value(bindOpsPackage(ops, ENTITIES_PACKAGE)),
      value(bindDimensionPackage(dimensions, ENTITIES_PACKAGE)),
      () => current,
      (ctx, document) => heldAndVisible(intakeHold, ctx, document).ok,
      clock,
    ),
  );
  const reader = dimensionsReader(dimensions);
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
  const work = createWork(randomness);
  const time = value(
    startTime({
      store: value(bindPackage(store, TIME_PACKAGE)),
      ops: value(bindOpsPackage(ops, TIME_PACKAGE)),
      dimension: value(bindDimensionPackage(dimensions, TIME_PACKAGE)),
      record: value(bindRecordPackage(kernel, stores.meaning, TIME_PACKAGE, [])),
      scheduler: value(bindSchedulerPackage(scheduler, TIME_PACKAGE)),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: () => current,
      clock,
    }),
  );
  value(registerHypothesisTest(time, () => false));
  const normsOps = value(bindOpsPackage(ops, NORMS_PACKAGE));
  const corrected: World["corrected"] = new Map();
  const parts: World["parts"] = [];
  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => value(bindPackage(store, of)),
    opsOf: (of) => (of === NORMS_PACKAGE ? normsOps : value(bindOpsPackage(ops, of))),
    recordOf: (of, bundles) => value(bindRecordPackage(kernel, stores.meaning, of, bundles)),
    dimensionOf: (of) => value(bindDimensionPackage(dimensions, of)),
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction: () => current,
    readAs: (body) => corrected.get(body) ?? body,
    partsOf: (_ctx, body) => ({
      lines: parts
        .filter(({ from }) => from === body)
        .map(({ line, of, to }) => ({
          line: line as Id<string>,
          of,
          valid: { valid: { from: "2000-01-01", to, precision: "day", zone: "UTC" } },
          shownOn: null,
        })),
      removed: [],
    }),
    clock,
  });
  const standardsOps = value(bindOpsPackage(ops, STANDARDS_PACKAGE));
  options.before?.({ norms, bindings, ops: standardsOps, normsOps });
  const standards = options.unstarted === true ? (null as never) : value(startStandards(standardsOps, norms, bindings));
  const law = value(registerLayer(norms, LAW));
  value(registerLayer(norms, POLICIES));
  value(openNorms(norms));
  await startScheduler(scheduler);
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [STANDARDS_PACKAGE, ...NORMS_FAMILY, TIME_PACKAGE, ENTITIES_PACKAGE].map(({ name }) => name),
    }),
  );
  const ctx: Contexts = {
    ann: value(await admitCaller(ops, "ann")),
    bo: value(await admitCaller(ops, "bo")),
    ada: value(await admitCaller(ops, "ada")),
    sessionless: value(await admitCaller(ops, "sessionless")),
    assistant: value(await admitCaller(ops, "assistant")),
  };
  return {
    clock,
    norms,
    bindings,
    standards,
    law,
    time,
    entities,
    provenance,
    caller,
    reader,
    intake: { store: intakeStore, hold: intakeHold, replaces },
    inquiry: { store: inquiryStore, hold: inquiryHold },
    ctx,
    passages,
    normsOps,
    corrected,
    parts,
    setJurisdiction(j) {
      current = j;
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

const attribution = (who = "ann"): Attribution => ({
  producedBy: { component: pkg("slice-intake"), version: "1.0.0" },
  actor: actor(who),
});

function documentText(type: string, references: readonly { readonly target: string }[] = []): string {
  return writeDocument(
    {
      id: "DOC-2026-0000",
      object_type: type,
      schema: `${type}@1`,
      title: "A captured document",
      current_state: "captured",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "ellery-team",
      references: references.map(({ target }) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

let captures = 0;

/** A captured document, created by intake as Ann (its sight restricted to the projects given, if any); with
 *  `receivedAt`, its bytes registered and a receipt of them recorded at that instant. */
export function captured(
  w: World,
  options: { readonly restrictedTo?: readonly Id<string>[]; readonly receivedAt?: number } = {},
): Id<string> {
  captures += 1;
  const digest: Sha256Hex = sha256(`capture ${captures} ${Math.random()}`);
  let made: Promoted | undefined;
  const now = w.clock.now();
  if (options.receivedAt !== undefined) w.clock.set(options.receivedAt);
  const tx = transact(w.intake.store, attribution(), (t: Transaction) => {
    const promoted = promote(w.intake.hold, t, w.ctx.ann, {
      target: {
        create: "document" as ObjectTypeName,
        year: 2026,
        slug: null,
        ...(options.restrictedTo === undefined ? {} : { restrictedTo: options.restrictedTo }),
      },
      writer: { writer: "authored" },
      files: [
        { held: "inline", path: "bundle.md", text: documentText("document"), sha256: null },
        { held: "large", path: "capture.bin", sha256: digest, bytes: 1000 },
      ],
      capture: "capture.bin",
      resolves: [],
    });
    if (!promoted.ok) return promoted;
    made = promoted.value as Promoted;
    if (options.receivedAt !== undefined) {
      const home = registerBytes(w.provenance, t, w.ctx.ann, digest, made.bundle, []);
      if (!home.ok) return home;
      const receipt = recordReceipt(w.provenance, t, w.ctx.ann, digest, made.bundle, "document", {
        route: "direct",
        locator: { locator: "address", address: `https://clerk.example.gov/${captures}.pdf` },
        fetch: {
          retrievedFrom: `https://clerk.example.gov/${captures}.pdf`,
          onBehalfOf: w.ctx.ann.caller,
          directedBy: { directed: "none" },
          signedInAs: null,
        },
        servedBy: "clerk.example.gov",
        hostAlone: true,
        otherOrigins: [],
      });
      if (!receipt.ok) return receipt;
    }
    return { ok: true as const, value: null };
  });
  w.clock.set(now);
  value(tx);
  if (made === undefined) assert.fail("the document was made");
  return made.bundle;
}

/** Puts a copy in the place of a letter's file, as follows the expunging of another document: a second after whatever was
 *  done before, and one before what is done next. */
export async function givesWay(w: World, letter: string): Promise<void> {
  const { hold: record, replaces: operation, store } = w.intake;
  const by = attribution();
  const [bundle, follows] = [letter, captured(w)] as [Id<string>, Id<string>];
  const asked = { bundle: follows, base: value(readBundle(record, w.ctx.ann, follows)).version };
  const file = { held: "large", path: "copy.txt", sha256: sha256(crypto.randomUUID()), bytes: 900 } as const;
  w.clock.advance(1000);
  await askHold(store, { form: "bundle", bundle: follows }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(deleteBundle(record, tx, w.ctx.ann, { ...asked, reason: "It may not be held." }));
        const ground = { ground: "unlawful_to_hold" } as const;
        return expungeHistory(record, tx, w.ctx.ann, { bundle: follows, versions: "every", ground, hold });
      }),
    ),
  );
  await askHold(store, { form: "bundle", bundle }, (hold) =>
    value(
      transact(store, by, (tx) => {
        value(replaceOriginal(record, tx, w.ctx.ann, { bundle, follows, file, operation, hold }));
        return cascade(record, tx, w.ctx.ann, { cause: "source_status", source: bundle });
      }),
    ),
  );
  w.clock.advance(1000);
}

/** An inquiry bundle in the meaning scope, restricted to Ann's project. */
export function inquiry(w: World): Id<string> {
  let made: Promoted | undefined;
  value(
    transact(w.inquiry.store, attribution(), (t) => {
      const promoted = promote(w.inquiry.hold, t, w.ctx.ann, {
        target: { create: "inquiry" as ObjectTypeName, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
        writer: { writer: "authored" },
        files: [{ held: "inline", path: "bundle.md", text: documentText("inquiry"), sha256: null }],
        resolves: [],
      });
      if (!promoted.ok) return promoted;
      made = promoted.value as Promoted;
      return { ok: true as const, value: null };
    }),
  );
  if (made === undefined) assert.fail("the inquiry was made");
  return made.bundle;
}

/** An event Ann holds from a dated fact of the document given, dated as given, of the kind given: the dated fact drawn
 *  for an inquiry of Ann's that cites the document. */
export async function attestedEvent(
  w: World,
  document: string,
  date = "2026-03-01",
  kind = "enactment",
  concerns: readonly string[] = [],
): Promise<Event> {
  let request: string | undefined;
  value(
    transact(w.inquiry.store, attribution(), (t) => {
      const promoted = promote(w.inquiry.hold, t, w.ctx.ann, {
        target: { create: "inquiry" as ObjectTypeName, year: 2026, slug: null, restrictedTo: [PROJECT_A] },
        writer: { writer: "authored" },
        files: [
          { held: "inline", path: "bundle.md", text: documentText("inquiry", [{ target: document }]), sha256: null },
        ],
        resolves: [],
      });
      if (!promoted.ok) return promoted;
      request = (promoted.value as Promoted).bundle;
      return { ok: true as const, value: null };
    }),
  );
  const facts = value(
    await call(w.caller, w.ctx.ann, recordDatedFacts, {
      document,
      requestedBy: request as string,
      facts: [{ passage: page(document, 0), kind: "effective", value: date, method: "a member's reading", grade: "B" }],
    }),
  ).written;
  const fact = facts[0];
  if (fact === undefined) assert.fail("a dated fact was drawn");
  const held = await call(w.caller, w.ctx.ann, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: fact.id, passage: null },
    where: null,
    concerns,
    within: null,
  } as never);
  return value(held).written;
}

/** An event Ann holds from a dated fact of a document restricted to her project, dated as given, which Bo may not
 *  see. */
export async function hiddenEvent(w: World, date = "2026-03-01"): Promise<Event> {
  return attestedEvent(w, captured(w, { restrictedTo: [PROJECT_A] }), date);
}

/** The live version of a document. */
export const versionOf = (w: World, document: string) =>
  value(readBundle(w.intake.hold, w.ctx.ann, document as Id<string>)).version;

/** A passage of the whole document. */
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** A passage of one page of the document, counted from zero. */
export const page = (document: string, n: number): CitedPassage =>
  ({ document, extent: { kind: "pdf-page", ref: `page ${n + 1}`, page: n } }) as unknown as CitedPassage;

/** A stated day bound, in the port's zone, citing the passage given. */
export const on = (day: string, cites: CitedPassage) => ({
  stated: true,
  date: { value: day, precision: "day", zone: "America/Halifax" },
  cites,
});

export const UNSTATED = { stated: false } as const;
export const COPY = { declared: "official", saysOfItself: [], currentThrough: null } as const;

/** Registers an entity of the kind given and answers its id. */
export async function entity(w: World, kind = "body", label = "Port Ellery Selectboard"): Promise<EntityId> {
  return (await wrote(w, createEntity, { kind, label, aliases: [] })).entity;
}

/** The arguments of a declaration: a statute held as the text given, issued by the name given, its period unstated,
 *  each overridable. */
export function declaration(text: CitedPassage | readonly CitedPassage[], over: Record<string, unknown> = {}) {
  return {
    citation: "P.E.B.L. § 12",
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: Array.isArray(text) ? text : [text] },
    copy: COPY,
    period: { start: UNSTATED, end: UNSTATED },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the harbour under it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
    ...over,
  };
}

/** Declares a norm as Ann, from a fresh document unless one is given, and answers it. */
export async function norm(
  w: World,
  over: Record<string, unknown> = {},
  document: string = captured(w),
  ctx: CallContext = w.ctx.ann,
): Promise<Norm> {
  return wrote(w, declareNorm, declaration(whole(document), over), ctx);
}

/** Holds a portion of the norm at the path, its passage the norm's first text passage. */
export async function portion(w: World, n: Norm, path: string): Promise<void> {
  const text = n.held.state === "text" ? n.held.text : [];
  const first = text[0];
  if (first === undefined) assert.fail("the norm holds text");
  await wrote(w, holdPortion, { norm: n.id, path, passage: first, requires: [] });
}

/** Holds an event of the kind given, attested by Ann's testimony stating the date given (a day, a date-time in time's
 *  shape, or none). */
export async function event(
  w: World,
  date: unknown = "2026-03-01",
  kind = "enactment",
  concerns: readonly string[] = [],
): Promise<Event> {
  const held = await call(w.caller, w.ctx.ann, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date } },
    where: null,
    concerns,
    within: null,
  } as never);
  return value(held).written;
}

/** A request id in the form `kernel/work` makes. */
export const requestId = (n: number) => `work-${String(n).padStart(32, "0")}` as WorkRequestId;

// ---- standards ----

/** A standard's detail: MHS 101 at its 2020 edition, free to read, its edition's date not stated, no target; each
 *  field overridable. */
export const detail = (over: Record<string, unknown> = {}) => ({
  designation: "MHS 101",
  edition: "2020",
  editionDate: null,
  access: "free",
  target: null,
  ...over,
});

/** Declares a standard as Ann, its text the whole of a fresh document unless one is given, issued by its standards
 *  body; the detail given over `detail()`'s, and the declaration's fields over `declaration()`'s. */
export async function standard(
  w: World,
  over: Record<string, unknown> = {},
  fields: Record<string, unknown> = {},
  document: string = captured(w),
  ctx: CallContext = w.ctx.ann,
): Promise<Norm> {
  return wrote(
    w,
    declareNorm,
    declaration(whole(document), {
      kind: "standard",
      citation: "MHS 101",
      issuer: { name: "Marlow Harbour Safety Institute" },
      detail: detail(over),
      ...fields,
    }),
    ctx,
  );
}

/** The two refusals `citedOver` answers for a passage in a document: why the document is held, and the bound the
 *  passage lies outside. */
export const refusedOver = (document: string) => [
  { ok: false, code: "document_not_in_use", items: [document], heldFor: "threat_found" },
  { ok: false, code: "passage_outside_document", items: [document], outside: OUTSIDE },
];

/** Runs an act that cites a passage while its document is not in use, while the passage lies outside it, and while its
 *  place cannot be told, and answers what came of the three: the two refusals whole, and the last, which is written. */
export async function citedOver<T>(
  w: World,
  done: () => Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }>,
): Promise<{ readonly refused: readonly unknown[]; readonly written: T }> {
  const refused: unknown[] = [];
  for (const [holds, inUse] of [
    [true, false],
    [false, true],
  ] as const) {
    Object.assign(w.passages, { holds, inUse });
    const out = await done();
    refused.push(out);
  }
  w.passages.holds = null;
  const last = await done();
  w.passages.holds = true;
  if (!last.ok) assert.fail(`refused with ${last.code}`);
  return { refused, written: last.value };
}
