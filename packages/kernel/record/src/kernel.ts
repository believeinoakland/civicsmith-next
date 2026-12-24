// The record kernel: every bound package with its bundle types, the closed vocabulary of edge kinds, the check
// catalog, the producing team's reader and the record's handle in each scope; and each package's hold on it.
import type { Id, IdKind, Outcome } from "@civicsmith/kernel-grammar";
import {
  type BoundStore,
  type Clock,
  type PackageDeclaration,
  type PackageName,
  type PackageStore,
  type ProjectScopes,
  projectStore,
  type Randomness,
  type Scope,
} from "@civicsmith/kernel-store";
import type {
  BundleType,
  EdgeKind,
  EdgeKindMalformed,
  EdgeKindTaken,
  EveryProjectReader,
  FileReferencesReader,
  FocusReader,
  KindNotDeclared,
  MechanicalOperation,
  NewerDocumentsReader,
  OperationMalformed,
  OperationTaken,
  PassageReader,
  ProjectReader,
  ProjectReaderRegistered,
  RecordHold,
  RecordKernel,
  RecordPackageBound,
  ReleaseJudge,
  RestrictionJudge,
  RowResolver,
  TeamReader,
  TeamReaderRegistered,
  TypeDuplicated,
  TypeTaken,
  UseReader,
} from "../contract.ts";
import type { CatalogEntry } from "./catalog.ts";
import { OperationValue } from "./operations.ts";
import { accept, refuse } from "./outcome.ts";
import { ownChecks } from "./own-checks.ts";
import { RECORD_PACKAGE } from "./tables.ts";
import { TypeValue } from "./types.ts";
import { isLowerWords, isStated } from "./words.ts";

/** A package bound to the record: its name and scope, the id kinds it declares to the store, the types it owns, the
 *  record's handle it was bound with, and the mechanical operations it declared. */
export type PackageEntry = {
  readonly name: PackageName;
  readonly scope: Scope;
  readonly idKinds: readonly IdKind<string>[];
  readonly types: ReadonlyMap<string, TypeValue>;
  readonly bound: PackageStore | ProjectScopes;
  readonly operations: Map<string, OperationValue>;
};

/** A row kind registered by its owner: the kind, the owner, and the owner's resolver of its ids. */
export type RowKind = { readonly kind: IdKind<string>; readonly owner: PackageName; readonly resolve: RowResolver };

// canon:x3ec1n — The relationship vocabulary
export const CITES = "cites" as EdgeKind;

/** The record kernel at run time. Everything it holds lives as long as the composition root holds it. */
export class Kernel {
  readonly clock: Clock;
  readonly randomness: Randomness;
  teamReader: TeamReader | null = null;
  projectReader: ProjectReader | null = null;
  everyProjectReader: EveryProjectReader | null = null;
  passageReader: PassageReader | null = null;
  useReader: UseReader | null = null;
  newerDocuments: NewerDocumentsReader | null = null;
  /** The reader of what each bundle type's files name, by the type's name. */
  readonly fileReferences = new Map<string, FileReferencesReader>();
  /** The reader of the project each team-wide bundle type's bundles name as their focus, by the type's name. */
  readonly focusReaders = new Map<string, FocusReader>();
  /** Who may release a bundle of each type whose owner says so, by the type's name. */
  readonly releaseJudges = new Map<string, ReleaseJudge>();
  /** Who may restrict a held bundle of each type whose owner lets any be, by the type's name. */
  readonly restrictionJudges = new Map<string, RestrictionJudge>();
  /** The packages a projector was opened for. */
  readonly projecting = new Set<PackageName>();
  /** Every row kind, by its prefix, which the store keeps unique among packages. */
  readonly rowKinds = new Map<string, RowKind>();
  /** Every bound package, by name. */
  readonly packages = new Map<string, PackageEntry>();
  /** Every bundle type, by name, with the package that owns it. */
  readonly types = new Map<string, { readonly type: TypeValue; readonly owner: PackageName }>();
  /** The closed vocabulary of edge kinds, by name: the record's own from the first, then what packages register. */
  readonly edgeKinds = new Map<string, { readonly owner: PackageName; readonly meaning: string }>([
    [CITES, { owner: RECORD_PACKAGE.name, meaning: "the citing object depends on the target as evidence" }],
  ]);
  /** The check catalog, in the order checks were added: the record's own first. */
  readonly catalog: CatalogEntry[];
  /** The record's handle in each scope a package was bound in. */
  readonly scopes = new Map<Scope, PackageStore | ProjectScopes>();
  /** Whether the record has served a read or a write, after which nothing more is registered. */
  private serving = false;

  constructor(clock: Clock, randomness: Randomness) {
    this.clock = clock;
    this.randomness = randomness;
    this.catalog = [...ownChecks()];
  }

  /** Returns the value as a record kernel, or throws: one not made by `createRecord` is a defect. */
  static of(value: RecordKernel): Kernel {
    if (value instanceof Kernel) return value;
    throw new TypeError("record: a record kernel is made only by createRecord");
  }

  /** Marks the record as serving: its startup is over. */
  serve(): void {
    this.serving = true;
  }

  /** Throws once the record serves: a registration is made at startup, and a catalog, vocabulary or binding changed
   *  while calls are served would judge the next write by what the last one was not. */
  // canon:w090xd — The catalog is added to, never changed in place
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  starting(): void {
    if (this.serving) throw new TypeError("record: a registration is made at startup, before the record serves a call");
  }

  /** The record's handle on the scope, or `null` when no package of that scope is bound; for the project scope, on the
   *  project given, or `null` when none is given. */
  handleOn(scope: Scope, project: string | null): PackageStore | null {
    const bound = this.scopes.get(scope);
    if (bound === undefined) return null;
    if (scope !== "project") return bound as PackageStore;
    return project === null ? null : projectStore(bound as ProjectScopes, project as Id<string>);
  }
}

/** A package's hold, and for a project-scoped package the project it was opened on. */
export class Hold {
  readonly kernel: Kernel;
  readonly pkg: PackageEntry;
  readonly project: string | null;
  readonly store: PackageStore | null;

  constructor(kernel: Kernel, pkg: PackageEntry, project: string | null, store: PackageStore | null) {
    this.kernel = kernel;
    this.pkg = pkg;
    this.project = project;
    this.store = store;
    Object.freeze(this);
  }

  /** Returns the value as a hold, or throws: one not made by `bindRecordPackage` or `onProject` is a defect. */
  static of(value: RecordHold): Hold {
    if (value instanceof Hold) return value;
    throw new TypeError("record: a hold is made only by bindRecordPackage");
  }

  /** The handle every read and write through the hold goes through, or `null` for a project-scoped package's hold not
   *  yet opened on a project. */
  get place(): Place | null {
    return this.store === null ? null : { store: this.store, scope: this.pkg.scope, project: this.project };
  }

  /** The place a write goes through; a write through a hold not opened on a project is a defect. */
  get writePlace(): Place {
    const place = this.place;
    if (place === null) throw new TypeError("record: a project-scoped hold is opened on a project before it writes");
    return place;
  }
}

/** Where a read or write goes: the record's handle, its scope, and the project it is on (`null` for a team-wide
 *  scope). */
export type Place = { readonly store: PackageStore; readonly scope: Scope; readonly project: string | null };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function createRecord(clock: Clock, randomness: Randomness): RecordKernel {
  return new Kernel(clock, randomness) as unknown as RecordKernel;
}

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function registerProjectReader(
  record: RecordKernel,
  reader: ProjectReader,
): Outcome<true, ProjectReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.projectReader !== null) return refuse("project_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a project reader is a function");
  kernel.projectReader = reader;
  return accept(true);
}

// canon:gse9ge — Retirement is refused while a live edge cites the item
export function registerEveryProjectReader(
  record: RecordKernel,
  reader: EveryProjectReader,
): Outcome<true, ProjectReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.everyProjectReader !== null) return refuse("project_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a reader of every project is a function");
  kernel.everyProjectReader = reader;
  return accept(true);
}

// canon:xvg0vd — The store's recorded producing team governs
export function registerTeamReader(record: RecordKernel, reader: TeamReader): Outcome<true, TeamReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.teamReader !== null) return refuse("team_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a team reader is a function");
  kernel.teamReader = reader;
  return accept(true);
}

/** Whether two id kinds are one: the same value, or equal in every part. */
export const sameKind = (one: IdKind<string>, other: IdKind<string>): boolean =>
  one === other ||
  (one.prefix === other.prefix &&
    one.form === other.form &&
    one.legacyForm === other.legacyForm &&
    one.slugged === other.slugged &&
    one.legacySlugged === other.legacySlugged);

// Whether the package declared the kind to the store.
const declaresKind = (declaration: PackageDeclaration, type: TypeValue): boolean =>
  declaration.idKinds.some((kind) => sameKind(kind, type.kind));

// canon:s12nnt — The record keeps one set of bundle tables in each scope
export function bindRecordPackage<S extends Scope>(
  record: RecordKernel,
  store: BoundStore<S>,
  declaration: PackageDeclaration<S>,
  types: readonly BundleType[],
): Outcome<
  RecordHold,
  RecordPackageBound | TypeTaken | TypeDuplicated | KindNotDeclared,
  { readonly heldBy?: PackageName }
> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.packages.has(declaration.name)) return refuse("record_package_bound");
  const own = new Map<string, TypeValue>();
  for (const given of types) {
    const type = TypeValue.of(given);
    if (own.has(type.name)) return refuse("type_duplicated");
    const held = kernel.types.get(type.name);
    if (held !== undefined) return refuse("type_taken", { heldBy: held.owner });
    if (!declaresKind(declaration, type)) return refuse("kind_not_declared");
    own.set(type.name, type);
  }
  const bound = store as PackageStore | ProjectScopes;
  const entry: PackageEntry = {
    name: declaration.name,
    scope: declaration.scope,
    idKinds: Object.freeze([...declaration.idKinds]),
    types: own,
    bound,
    operations: new Map(),
  };
  kernel.packages.set(entry.name, entry);
  for (const type of own.values()) kernel.types.set(type.name, { type, owner: entry.name });
  if (!kernel.scopes.has(entry.scope)) kernel.scopes.set(entry.scope, bound);
  const hold =
    entry.scope === "project"
      ? new Hold(kernel, entry, null, null)
      : new Hold(kernel, entry, null, bound as PackageStore);
  return accept(hold as unknown as RecordHold);
}

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export function onProject(given: RecordHold, project: Id<string>): RecordHold {
  const hold = Hold.of(given);
  if (hold.pkg.scope !== "project") return given;
  if (typeof project !== "string" || project === "")
    throw new TypeError("record: a project's id is a non-empty string");
  const store = projectStore(hold.pkg.bound as ProjectScopes, project);
  return new Hold(hold.kernel, hold.pkg, project, store) as unknown as RecordHold;
}

// canon:8cyw13 — The vocabulary of edge kinds is closed
export function registerEdgeKind(
  given: RecordHold,
  name: string,
  meaning: string,
): Outcome<EdgeKind, EdgeKindMalformed | EdgeKindTaken, { readonly heldBy?: PackageName }> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (!isLowerWords(name) || !isStated(meaning)) return refuse("edge_kind_malformed");
  const held = hold.kernel.edgeKinds.get(name);
  if (held !== undefined) return refuse("edge_kind_taken", { heldBy: held.owner });
  hold.kernel.edgeKinds.set(name, { owner: hold.pkg.name, meaning });
  return accept(name as EdgeKind);
}

// canon:ja743p — A mechanical write changes only its operation's declared fields
export function declareMechanicalOperation(
  given: RecordHold,
  name: string,
  fields: readonly string[],
): Outcome<MechanicalOperation, OperationMalformed | OperationTaken> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (!isLowerWords(name) || fields.length === 0 || !fields.every(isLowerWords)) return refuse("operation_malformed");
  if (hold.pkg.operations.has(name)) return refuse("operation_taken");
  const operation = new OperationValue(hold.pkg.name, name, fields);
  hold.pkg.operations.set(name, operation);
  return accept(operation as unknown as MechanicalOperation);
}
