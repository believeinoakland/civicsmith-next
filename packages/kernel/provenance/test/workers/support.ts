// Helpers shared by the cases run in workerd: a store over the case's own object; the record bound in every scope; an
// intake package in the corpus that owns documents, and an editions package in the published scope; provenance bound
// and started; contexts admitted through ops; and captures written as intake writes them, the document's promotion,
// its register row and its receipt in one transaction.
import assert from "node:assert/strict";
import {
  canonicalJson,
  declareIdKind,
  type Heading,
  type Id,
  type IdKind,
  type Instant,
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
  createOps,
  type Ops,
  type PackageOps,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  type GivenFile,
  type Promoted,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  type RecordKernel,
  registerTeamReader,
} from "@civicsmith/kernel-record";
import {
  type Attribution,
  append,
  askHold,
  bindEveryScope,
  bindPackage,
  type Clock,
  type EveryScopeStores,
  expunge,
  type HoldCheck,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Row,
  read,
  registerHoldCheck,
  type Store,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  type EvidenceClass,
  type Fetch,
  type FetchedInOwnBrowser,
  homesOf,
  type Observation,
  type OwnBrowser,
  type Part,
  PROVENANCE_PACKAGE,
  type Provenance,
  type Receipt,
  recordReceipt,
  registerBytes,
  startProvenance,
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
export const id = (text: string) => text as Id<string>;

export const DOC = value(declareIdKind("DOC", "sequential", null, false));
export const EDITION = value(declareIdKind("EDN", "sequential", null, false));

const machine = {
  states: ["captured", "verified", "retired"],
  legacyStates: [],
  transitions: [
    { from: "captured", to: "verified", binds: true },
    { from: "captured", to: "retired", binds: false },
  ],
  retired: ["retired"],
  lowest: "captured",
};

const typeOf = (name: string, kind: IdKind<string>) =>
  value(declareBundleType(name as ObjectTypeName, kind, [{ version: 1, headings: [] as Heading[], machine }]));

export const INTAKE = (): PackageDeclaration<"corpus"> => ({
  name: pkg("slice-intake"),
  scope: "corpus",
  tables: [],
  idKinds: [DOC],
  dependsOn: [PROVENANCE_PACKAGE.name],
});

export const EDITIONS = (): PackageDeclaration<"published"> => ({
  name: pkg("slice-editions"),
  scope: "published",
  tables: [],
  idKinds: [EDITION],
  dependsOn: [],
});

/** A package keeping its own tables in the meaning scope, whose transactions provenance cannot join. */
export const TERMS = (): PackageDeclaration<"meaning"> => ({
  name: pkg("slice-terms"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
});

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  cy: { caller: actor("cy"), class: "interface", actsFor: actor("cy"), session: "s-3" as SessionId },
  // An administrator, who has joined Cy's project and only reads Ann's.
  fay: { caller: actor("fay"), class: "interface", actsFor: actor("fay"), session: "s-4" as SessionId },
  // Ann, while she is away.
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  // An assistant whose run is over Ann's project, while Bo's keeps its material from AI.
  run: { caller: actor("ai-2"), class: "assistant", actsFor: actor("run"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [id("PRJ-2026-0001")], skeleton: [], administers: false },
  bo: { projects: [], skeleton: [], administers: false },
  cy: { projects: [id("PRJ-2026-0002")], skeleton: [], administers: false },
  fay: {
    projects: [id("PRJ-2026-0001"), id("PRJ-2026-0002")],
    skeleton: [],
    administers: true,
    readsOnly: [id("PRJ-2026-0001")],
  },
  run: { projects: [id("PRJ-2026-0001")], skeleton: [], administers: false, keptAway: [id("PRJ-2026-0002")] },
};

export type Contexts = Readonly<
  Record<"ann" | "bo" | "cy" | "fay" | "away" | "assistant" | "run" | "scheduler" | "operator", CallContext>
>;

/** Everything a case starts from. */
export type World = {
  readonly state: DurableObjectState;
  readonly clock: TestClock;
  readonly store: Store;
  readonly stores: EveryScopeStores;
  readonly record: RecordKernel;
  readonly ops: Ops<"credential_unknown", never>;
  readonly intakeStore: PackageStore;
  readonly intake: RecordHold;
  readonly intakeOps: PackageOps;
  readonly editionsStore: PackageStore;
  readonly editions: RecordHold;
  readonly termsStore: PackageStore;
  readonly provenanceStore: PackageStore;
  readonly provenanceHold: RecordHold;
  readonly provenanceOps: PackageOps;
  readonly provenance: Provenance;
  readonly ctx: Contexts;
};

/** Every package bound as the composition root binds them, provenance not yet started. */
export type Bound = Omit<World, "provenance" | "ctx">;

/** Binds every package as the composition root would, short of starting provenance, whose tables are the ones given, to
 *  bind them in an earlier shape. */
export function bound(
  state: DurableObjectState,
  holds: HoldCheck = async () => false,
  tables: typeof PROVENANCE_PACKAGE.tables = PROVENANCE_PACKAGE.tables,
): Bound {
  const clock = testClock();
  const store = value(
    openStore(state.storage, value(parseStoreName("oakland-team")), clock, {
      fill: (bytes) => crypto.getRandomValues(bytes),
    }),
  );
  value(registerHoldCheck(store, holds));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, { fill: (bytes) => crypto.getRandomValues(bytes) });
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const intakeStore = value(bindPackage(store, INTAKE()));
  const editionsStore = value(bindPackage(store, EDITIONS()));
  const termsStore = value(bindPackage(store, TERMS()));
  const provenanceStore = value(bindPackage(store, { ...PROVENANCE_PACKAGE, tables }));
  const intake = value(bindRecordPackage(record, stores.corpus, INTAKE(), [typeOf("document", DOC)]));
  const editions = value(bindRecordPackage(record, stores.published, EDITIONS(), [typeOf("edition", EDITION)]));
  const provenanceHold = value(bindRecordPackage(record, stores.corpus, PROVENANCE_PACKAGE, []));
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
  const provenanceOps = value(bindOpsPackage(ops, PROVENANCE_PACKAGE));
  const intakeOps = value(bindOpsPackage(ops, INTAKE()));
  return {
    state,
    clock,
    store,
    stores,
    record,
    ops,
    intakeStore,
    intake,
    intakeOps,
    editionsStore,
    editions,
    termsStore,
    provenanceStore,
    provenanceHold,
    provenanceOps,
  };
}

/** Binds every package, starts provenance, then admits the test callers. */
export async function world(state: DurableObjectState, holds?: HoldCheck): Promise<World> {
  const b = bound(state, holds);
  const provenance = value(startProvenance(b.provenanceStore, b.provenanceHold, b.provenanceOps, b.clock));
  return { ...b, provenance, ctx: await contexts(b) };
}

/** Admits the test callers. */
export async function contexts(b: Bound): Promise<Contexts> {
  const made: Record<string, CallContext> = {};
  for (const name of Object.keys(CALLERS)) made[name] = value(await admitCaller(b.ops, name));
  return made as Contexts;
}

export function attribution(who = "ann"): Attribution {
  return { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor(who) };
}

/** Runs the work in a transaction on the handle given, as the owner's op would, and returns what it returned, its
 *  refusal's detail included; a refusal rolls the transaction back. */
export function inTx<R extends Outcome<unknown, string, object>>(store: PackageStore, work: (tx: Transaction) => R): R {
  let result: R | undefined;
  transact(store, attribution(), (tx) => {
    result = work(tx);
    return result.ok ? { ok: true as const, value: null } : { ok: false as const, code: result.code };
  });
  if (result === undefined) throw new Error("the work ran");
  return result;
}

/** A document of the type given, every core field present. */
export function documentOf(type = "document"): string {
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
      group: "oakland-team",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

export const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });
export const large = (path: string, digest: Sha256Hex, bytes = 1000): GivenFile => ({
  held: "large",
  path,
  sha256: digest,
  bytes,
});

/** The project Ann sees and Bo does not. */
export const ANNS = id("PRJ-2026-0001");

/** The project Cy sees, and neither Ann nor Bo. */
export const CYS = id("PRJ-2026-0002");

/** A new document holding the files given, promoted through intake's hold in the transaction given; its sight
 *  restricted to the projects given, if any; and the path of its captured original, if one is stated. */
export function createDocument(
  w: World,
  tx: Transaction,
  files: readonly GivenFile[],
  ctx = w.ctx.ann,
  restrictedTo?: readonly Id<string>[],
  original?: string,
): Promoted {
  return value(
    promote(w.intake, tx, ctx, {
      target: {
        create: "document" as ObjectTypeName,
        year: 2026,
        slug: null,
        ...(restrictedTo === undefined ? {} : { restrictedTo }),
      },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf()), ...files],
      resolves: [],
      ...(original === undefined ? {} : { capture: original }),
    }),
  ) as Promoted;
}

/** A fetch from the address that Ann asked for there and then, signed in nowhere, with the facts given in place. */
export const fetchOf = (retrievedFrom: string, facts: Partial<Fetch> = {}): Fetch => ({
  retrievedFrom,
  onBehalfOf: actor("ann"),
  directedBy: { directed: "none" },
  signedInAs: null,
  ...facts,
});

/** What Ann saved from her own browser at the address, which said nothing of the copy, with the facts given in place. */
export const fromBrowser = (address: string, facts: Partial<OwnBrowser> = {}): FetchedInOwnBrowser => ({
  route: "own_browser",
  locator: { locator: "address", address },
  source: {
    source: "own_browser",
    began: "2026-12-21T09:12:00.000Z" as Instant,
    means: "saved_file",
    signedInAs: "member",
    unprotected: address.startsWith("http:"),
    copy: null,
    ...facts,
  },
});

/** Material a member uploaded, held in hand, as the giver stated handed it over. */
export const uploaded = (giver = "Dana Ortiz, city clerk"): Observation => ({
  route: "upload",
  locator: { locator: "in_hand", custody: "handed over at the council meeting" },
  source: { source: "stated", giver },
});

/** A direct fetch of the address, the host alone supplying it. */
export const direct = (
  address = "https://clerk.example.gov/minutes.pdf",
  servedBy = "clerk.example.gov",
  fetch: Partial<Fetch> = {},
): Observation => ({
  route: "direct",
  locator: { locator: "address", address },
  fetch: fetchOf(address, fetch),
  servedBy,
  hostAlone: true,
  otherOrigins: [],
});

/** A file cut from the container, from the first document that is its home; from an id no document holds where it has
 *  none. */
export function unpackedFrom(w: World, container: Sha256Hex, innerPath: string): Observation {
  const homes = homesOf(w.provenance, w.ctx.scheduler, container);
  const containerDocument = homes.home === "held" ? homes.documents[0] : id("DOC-2026-0404");
  return { route: "unpacked", container, containerDocument, innerPath };
}

/** The answer of a register whose homes for the bytes are the documents given, each resolved. */
export const homed = (...documents: readonly [Id<string>, ...Id<string>[]]) => ({
  home: "held",
  documents,
  unresolved: 0,
  emptied: [],
});

/** What a captured document is: its id, the version it landed at, and its receipt. */
export type Captured = {
  readonly document: Id<string>;
  readonly version: Promoted["version"];
  readonly receipt: Receipt;
};

/** Captures bytes as intake does: in one transaction, a new document holding them as a large file (its sight restricted
 *  to the projects given, if any), their register row homing them there, and their receipt. */
export function capture(
  w: World,
  digest: Sha256Hex,
  observed: Observation = direct(),
  options: {
    readonly ctx?: CallContext;
    readonly evidence?: EvidenceClass;
    readonly parts?: readonly Part[];
    readonly restrictedTo?: readonly Id<string>[];
    readonly broughtBy?: string;
  } = {},
): Captured {
  const ctx = options.ctx ?? w.ctx.ann;
  const by = options.broughtBy === undefined ? [] : [actor(options.broughtBy)];
  return value(
    inTx(w.intakeStore, (tx) => {
      const made = createDocument(w, tx, [large("capture.bin", digest)], ctx, options.restrictedTo);
      const registered = registerBytes(w.provenance, tx, ctx, digest, made.bundle, options.parts ?? [], ...by);
      if (!registered.ok) return registered;
      const received = recordReceipt(
        w.provenance,
        tx,
        ctx,
        digest,
        made.bundle,
        options.evidence ?? "document",
        observed,
      );
      return received.ok
        ? { ok: true as const, value: { document: made.bundle, version: made.version, receipt: received.value } }
        : received;
    }),
  );
}

/** Another receipt of bytes already held, of the document given, in a transaction of its own. */
export function receive(
  w: World,
  digest: Sha256Hex,
  document: Id<string>,
  observed: Observation,
  ctx: CallContext = w.ctx.ann,
): ReturnType<typeof recordReceipt> {
  return inTx(w.intakeStore, (tx) => recordReceipt(w.provenance, tx, ctx, digest, document, "document", observed));
}

export const digest = (text: string): Sha256Hex => sha256(text);

/** Puts the rows of the receipts given back as they stood before a fetch in a member's own browser said whether its
 *  connection was unprotected and what the browser stated of the copy, which no item of the contract writes any more. */
export async function recordedBefore(w: World, ...receipts: readonly Receipt[]): Promise<void> {
  const table = PROVENANCE_PACKAGE.tables.find((one) => one.name === "receipts");
  if (table === undefined) throw new Error("provenance declares no table receipts");
  for (const { capture, document } of receipts) {
    const [row, ...others] = value(
      read(w.provenanceStore, sql`SELECT * FROM ${table} WHERE capture = ${capture} AND document = ${document}`),
    );
    if (row === undefined || others.length > 0) throw new Error("one receipt is held of each capture given");
    const { write_order: _, ...held } = row;
    const { unprotected, copy, ...before } = JSON.parse(String(row.source));
    if (unprotected === undefined || copy === undefined) throw new Error("the receipt is of a member's own browser");
    value(
      await askHold(w.provenanceStore, { form: "whole" }, (hold) =>
        transact(w.provenanceStore, attribution(), (tx) => {
          value(expunge(tx, table, { seq: row.seq ?? null }, { ground: "confidential" }, actor("ann"), hold));
          return append(tx, table, { ...held, source: canonicalJson(before) });
        }),
      ),
    );
  }
}

/** Simulates a damaged row of one of provenance's tables, as no item of its contract writes it: appended through
 *  provenance's own store handle to the table its declaration names. */
export function damaged(w: World, table: string, row: Row): void {
  const declared = PROVENANCE_PACKAGE.tables.find((one) => one.name === table);
  if (declared === undefined) throw new Error(`provenance declares no table ${table}`);
  value(transact(w.provenanceStore, attribution(), (tx) => append(tx, declared, row)));
}
