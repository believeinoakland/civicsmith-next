// Helpers shared by the cases run in workerd: a store over the case's own object, the record bound in every scope, two
// owning packages (notes, team-wide in the corpus, and cases, kept per project), contexts admitted through ops, and
// documents to write.
import assert from "node:assert/strict";
import type { ExtentBounds } from "@civicsmith/found-passages";
import {
  declareIdKind,
  type FrontMatterValue,
  type Heading,
  type Id,
  type IdKind,
  type ObjectTypeName,
  type Outcome,
  sha256,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  type CallContext,
  type CallerClass,
  createOps,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import {
  type Attribution,
  bindEveryScope,
  bindPackage,
  type Clock,
  type EveryScopeStores,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  type ProjectScopes,
  parseActor,
  parsePackageName,
  parseStoreName,
  projectStore,
  type Store,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  type BundleType,
  bindRecordPackage,
  type Change,
  createRecord,
  declareBundleType,
  type GivenFile,
  onProject,
  openProjector,
  type Projector,
  type ProjectorPlace,
  type Promoted,
  type Promotion,
  projectedChanges,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  type RecordKernel,
  registerEveryProjectReader,
  registerTeamReader,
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
export const heading = (text: string) => text as Heading;

export const NOTE = value(declareIdKind("NOTE", "sequential", null, false));
export const CASE = value(declareIdKind("CASE", "sequential", null, false));
export const MEMO = value(declareIdKind("MEMO", "sequential", null, false));

export const PROJECT_A = id("PRJ-2026-0001");
export const PROJECT_B = id("PRJ-2026-0002");

const machine = {
  states: ["draft", "verified", "retired"],
  legacyStates: ["pending"],
  transitions: [
    { from: "draft", to: "verified", binds: true },
    { from: "draft", to: "retired", binds: false },
    { from: "verified", to: "retired", binds: true },
  ],
  retired: ["retired"],
  lowest: "draft",
};

/** A type with two schema versions, each with one heading and the same machine. */
export function typeOf(name: string, kind: IdKind<string>): BundleType {
  return value(
    declareBundleType(name as ObjectTypeName, kind, [
      { version: 1, headings: [heading("## Question")], machine },
      { version: 2, headings: [heading("## Question")], machine },
    ]),
  );
}

export const NOTE_TYPE = typeOf("note", NOTE);
export const CASE_TYPE = typeOf("case", CASE);
export const MEMO_TYPE = typeOf("memo", MEMO);

export const NOTES = (): PackageDeclaration<"corpus"> => ({
  name: pkg("slice-notes"),
  scope: "corpus",
  tables: [],
  idKinds: [NOTE],
  dependsOn: [],
});

export const TERM = value(declareIdKind("TERM", "sequential", null, false));
export const TERM_TYPE = typeOf("term", TERM);

/** A package keeping its bundles team-wide in the meaning scope. */
export const TERMS = (): PackageDeclaration<"meaning"> => ({
  name: pkg("slice-terms"),
  scope: "meaning",
  tables: [],
  idKinds: [TERM],
  dependsOn: [],
});

/** Binds the terms package to the store and the record, as the composition root would at startup. */
export function bindTerms(w: World): { readonly store: PackageStore; readonly hold: RecordHold } {
  return {
    store: value(bindPackage(w.store, TERMS())),
    hold: value(bindRecordPackage(w.record, w.stores.meaning, TERMS(), [TERM_TYPE])),
  };
}

export const PAPER = value(declareIdKind("PAPER", "opaque", "sequential", false, true));
export const PAPER_TYPE = typeOf("paper", PAPER);

/** A package whose ids are opaque and carry no slug, and once carried a sequence and a slug. */
export const PAPERS = (): PackageDeclaration<"corpus"> => ({
  name: pkg("slice-papers"),
  scope: "corpus",
  tables: [],
  idKinds: [PAPER],
  dependsOn: [],
});

export const MEMOS = (): PackageDeclaration<"corpus"> => ({
  name: pkg("slice-memos"),
  scope: "corpus",
  tables: [],
  idKinds: [MEMO],
  dependsOn: [],
});

export const CASES = (): PackageDeclaration<"project"> => ({
  name: pkg("slice-cases"),
  scope: "project",
  tables: [],
  idKinds: [CASE],
  dependsOn: [],
});

/** The callers the test resolver knows, by what is presented. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: "s-1" as SessionId },
  bo: { caller: actor("bo"), class: "interface", actsFor: actor("bo"), session: "s-2" as SessionId },
  // Ann, while she is away.
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
  // An assistant whose run is over project A, while project B keeps its material from AI.
  run: { caller: actor("ai-2"), class: "assistant", actsFor: actor("run"), session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [PROJECT_B], skeleton: [PROJECT_A], administers: false },
  run: { projects: [PROJECT_A], skeleton: [], administers: false, keptAway: [PROJECT_B] },
};

/** Contexts admitted through ops for each test caller. */
export type Contexts = Readonly<
  Record<"ann" | "bo" | "away" | "assistant" | "run" | "scheduler" | "operator", CallContext>
>;

export async function contexts(clock: Clock): Promise<Contexts> {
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
          : { projects: "all" as const, skeleton: [], administers: true },
    })),
  );
  const made: Record<string, CallContext> = {};
  for (const name of Object.keys(CALLERS)) made[name] = value(await admitCaller(ops, name));
  return made as Contexts;
}

/** What a passage reader answers of a passage inside its document, of one past its last page, and of one in a document
 *  whose paragraphs were never counted. */
export const INSIDE: ExtentBounds = { ok: true, within: "inside" };
export const OUTSIDE: ExtentBounds = { ok: false, code: "extent_outside", field: "page", value: 12, figure: 9 };
export const UNTOLD: ExtentBounds = {
  ok: true,
  within: "undetermined",
  level: "paragraph_count",
  why: "not_held",
};

/** Everything a case starts from. */
export type World = {
  readonly state: DurableObjectState;
  readonly clock: TestClock;
  readonly store: Store;
  readonly stores: EveryScopeStores;
  readonly record: RecordKernel;
  readonly projector: Projector | null;
  readonly team: { current: TeamSlug | null };
  readonly notesStore: PackageStore;
  readonly notes: RecordHold;
  readonly casesScopes: ProjectScopes;
  readonly casesHold: RecordHold;
  readonly cases: RecordHold;
  readonly ctx: Contexts;
};

/** The record bound in every scope with notes and cases, the team `oakland-team` recorded, both projects read unless
 *  asked otherwise, the kind `cites`, and the
 *  projector open on what the cases write in, unless a case opens its own. */
export async function world(
  state: DurableObjectState,
  options: { readonly reader?: boolean; readonly everyProject?: false; readonly projector?: false } = {},
): Promise<World> {
  const clock = testClock();
  const store = value(
    openStore(state.storage, value(parseStoreName("oakland-team")), clock, {
      fill: (bytes) => crypto.getRandomValues(bytes),
    }),
  );
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const notesStore = value(bindPackage(store, NOTES()));
  const casesScopes = value(bindPackage(store, CASES()));
  const record = createRecord(clock, { fill: (bytes) => crypto.getRandomValues(bytes) });
  const projector =
    options.projector === false
      ? null
      : value(openProjector(record, pkg("slice-find"), ["corpus", "meaning", "project"]));
  const team = { current: "oakland-team" as TeamSlug | null };
  if (options.reader !== false) value(registerTeamReader(record, () => team.current));
  if (options.everyProject !== false) value(registerEveryProjectReader(record, () => [PROJECT_A, PROJECT_B]));
  const notes = value(bindRecordPackage(record, stores.corpus, NOTES(), [NOTE_TYPE]));
  const casesHold = value(bindRecordPackage(record, stores.project, CASES(), [CASE_TYPE]));
  return {
    state,
    clock,
    store,
    stores,
    record,
    projector,
    team,
    notesStore,
    notes,
    casesScopes,
    casesHold,
    cases: onProject(casesHold, PROJECT_A),
    ctx: await contexts(clock),
  };
}

/** Every change the record holds in a place (the corpus by default), as the projector is told of it. */
export function changesIn(w: World, place: ProjectorPlace = { scope: "corpus" }): readonly Change[] {
  if (w.projector === null) throw new Error("the case opens a projector of its own");
  const changes: Change[] = [];
  let page = projectedChanges(w.projector, place, null, 200);
  while (page.happened.length > 0) {
    for (const one of page.happened) if (one.happened === "changed") changes.push(one.change);
    page = projectedChanges(w.projector, place, page.next, 200);
  }
  return changes;
}

export function attribution(who = "ann"): Attribution {
  return { producedBy: { component: pkg("slice-notes"), version: "1.0.0" }, actor: actor(who) };
}

/** Runs the work in a transaction on the owner's handle, as the owner's op would, and returns what it returned, its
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

/** The cases package's handle on a project. */
export const caseStore = (w: World, project: Id<string> = PROJECT_A): PackageStore =>
  projectStore(w.casesScopes, project);

export type Fields = Readonly<Record<string, FrontMatterValue>>;

/** A document of the type given, every core field present, with the fields and body given written over the defaults. */
export function documentOf(type = "note", fields: Fields = {}, body = "## Question\nWhy is the sky blue?\n"): string {
  const all = {
    id: "NOTE-2026-0000",
    object_type: type,
    schema: `${type}@1`,
    title: "A note",
    current_state: "draft",
    prior_state: null,
    created: "2020-01-01T00:00:00Z",
    last_updated: "2020-01-01T00:00:00Z",
    produced_by: "tester",
    group: "stated-team",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
    ...fields,
  } as Parameters<typeof writeDocument>[0];
  return writeDocument(all, body);
}

export const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });
/** A large file, its bytes named by the text whose digest stands for them. */
export const large = (path: string, bytes: string): GivenFile => ({
  held: "large",
  path,
  sha256: sha256(bytes),
  bytes: 1000,
});

/** Writes a note as Ann, or as the context given: created, its sight restricted if asked, or over the target given. */
export function writeNote(
  w: World,
  given: {
    readonly target?: Promotion["target"];
    readonly restrictedTo?: readonly Id<string>[];
    readonly writer?: Promotion["writer"];
    readonly fields?: Fields;
    readonly files?: readonly GivenFile[];
    readonly capture?: string;
    readonly ctx?: CallContext;
  } = {},
) {
  const { restrictedTo, capture } = given;
  return inTx(w.notesStore, (tx) =>
    promote(w.notes, tx, given.ctx ?? w.ctx.ann, {
      target: given.target ?? {
        create: "note" as ObjectTypeName,
        year: 2026,
        slug: null,
        ...(restrictedTo === undefined ? {} : { restrictedTo }),
      },
      writer: given.writer ?? { writer: "authored" },
      files: [inline("bundle.md", documentOf("note", given.fields)), ...(given.files ?? [])],
      resolves: [],
      ...(capture === undefined ? {} : { capture }),
    }),
  );
}

/** The edge a document's references hold. */
export const cites = (target: string, status = "confirmed") => ({ kind: "cites", target, status, note: "rests on it" });

export const CLASSES: readonly CallerClass[] = ["interface", "assistant", "scheduler", "operator"];

/** Writes a case under a project that cites something, as the operator, who sees every project. */
export const citingCase = (w: World, project: Id<string>, target: Id<string>, status = "confirmed"): Promoted =>
  value(
    inTx(caseStore(w, project), (tx) =>
      promote(onProject(w.casesHold, project), tx, w.ctx.operator, {
        target: { create: "case" as ObjectTypeName, year: 2026, slug: null },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("case", { references: [cites(target, status)] }))],
        resolves: [],
      }),
    ),
  ) as Promoted;
