// Helpers shared by the cases run in workerd: a store over the case's own object, the record bound in every scope, the
// packages that own the documents (notes, team-wide in the corpus, cases, kept per project, and terms, team-wide in the
// scope of meanings), contexts admitted through ops, and documents to write.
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
  createOps,
  type ResolvedCaller,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  declareBundleType,
  type GivenFile,
  onProject,
  type Promoted,
  type Promotion,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  type RecordKernel,
  registerEveryProjectReader,
  registerProjectReader,
  registerTeamReader,
} from "@civicsmith/kernel-record";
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

/** A clock that stands still. */
export const CLOCK: Clock = { now: () => Date.UTC(2026, 11, 21, 9, 30, 0, 250) };

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;

export const NOTE = value(declareIdKind("NOTE", "sequential", null, false));
export const CASE = value(declareIdKind("CASE", "sequential", null, false));

export const PROJECT_A = id("PRJ-2026-0001");
export const PROJECT_B = id("PRJ-2026-0002");

const machine = {
  states: ["draft", "verified", "retired"],
  legacyStates: [],
  transitions: [
    { from: "draft", to: "verified", binds: true },
    { from: "draft", to: "retired", binds: false },
    { from: "verified", to: "retired", binds: true },
  ],
  retired: ["retired"],
  lowest: "draft",
};

/** A type with one schema version, of one heading. */
export function typeOf(name: string, kind: IdKind<string>): BundleType {
  return value(
    declareBundleType(name as ObjectTypeName, kind, [{ version: 1, headings: ["## Question" as Heading], machine }]),
  );
}

export const NOTE_TYPE = typeOf("note", NOTE);
export const CASE_TYPE = typeOf("case", CASE);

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
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};

const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [PROJECT_A], skeleton: [], administers: false },
  bo: { projects: [PROJECT_B], skeleton: [PROJECT_A], administers: false },
};

/** Contexts admitted through ops for each test caller. */
export type Contexts = Readonly<Record<"ann" | "bo" | "scheduler", CallContext>>;

export async function contexts(): Promise<Contexts> {
  const ops = createOps<"credential_unknown", never>(CLOCK);
  value(
    registerClassResolver(ops, async (presented) => {
      const found = typeof presented === "string" ? CALLERS[presented] : undefined;
      return found === undefined
        ? { ok: false as const, code: "credential_unknown" as const }
        : { ok: true as const, value: found };
    }),
  );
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
  readonly store: Store;
  readonly stores: EveryScopeStores;
  readonly record: RecordKernel;
  readonly notesStore: PackageStore;
  readonly notes: RecordHold;
  readonly casesScopes: ProjectScopes;
  readonly casesHold: RecordHold;
  readonly cases: RecordHold;
  readonly ctx: Contexts;
};

/** The record bound in every scope with notes and cases, the team `oakland-team` recorded, both projects read and the
 *  kind `cites`. */
export async function world(state: DurableObjectState, clock: Clock = CLOCK): Promise<World> {
  const store = value(
    openStore(state.storage, value(parseStoreName("oakland-team")), clock, {
      fill: (bytes) => crypto.getRandomValues(bytes),
    }),
  );
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const notesStore = value(bindPackage(store, NOTES()));
  const casesScopes = value(bindPackage(store, CASES()));
  const record = createRecord(clock, { fill: (bytes) => crypto.getRandomValues(bytes) });
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(registerEveryProjectReader(record, () => [PROJECT_A, PROJECT_B]));
  value(registerProjectReader(record, () => ({ owners: [actor("ann")] })));
  const notes = value(bindRecordPackage(record, stores.corpus, NOTES(), [NOTE_TYPE]));
  const casesHold = value(bindRecordPackage(record, stores.project, CASES(), [CASE_TYPE]));
  return {
    store,
    stores,
    record,
    notesStore,
    notes,
    casesScopes,
    casesHold,
    cases: onProject(casesHold, PROJECT_A),
    ctx: await contexts(),
  };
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

/** A case recorded under a project that cites something, written by a member of that project. */
export const caseIn = (w: World, project: Id<string>, target: Id<string>, status = "confirmed"): Id<string> =>
  (
    value(
      inTx(caseStore(w, project), (tx) =>
        promote(onProject(w.casesHold, project), tx, project === PROJECT_A ? w.ctx.ann : w.ctx.bo, {
          target: { create: "case" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case", { references: [cites(target, status)] }))],
          resolves: [],
        }),
      ),
    ) as Promoted
  ).bundle;

/** A term with the fields given, restricted to the projects given. */
export const termOf = (
  w: World,
  terms: ReturnType<typeof bindTerms>,
  fields: Fields,
  restrictedTo: readonly Id<string>[],
  ctx: CallContext = w.ctx.ann,
): Promoted =>
  value(
    inTx(terms.store, (tx) =>
      promote(terms.hold, tx, ctx, {
        target: { create: "term" as ObjectTypeName, year: 2026, slug: null, restrictedTo },
        writer: { writer: "authored" },
        files: [inline("bundle.md", documentOf("term", fields))],
        resolves: [],
      }),
    ),
  ) as Promoted;
