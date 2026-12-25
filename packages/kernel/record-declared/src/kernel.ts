// The record kernel: every package with its bundle types, the closed vocabulary of edge kinds, the check catalog and
// the readers and judges the record asks, until the record serves a call; what each package keeps at a place of its
// own; and each package's hold.
import type { Id, IdKind, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageDeclaration, PackageName, Scope } from "@civicsmith/kernel-store";
import type {
  BundleType,
  Declared,
  DeclaredCheck,
  EdgeKind,
  EdgeKindMalformed,
  EdgeKindTaken,
  EveryProjectReader,
  FileReferencesReader,
  FocusReader,
  HoldDeclared,
  KindNotDeclared,
  MechanicalOperation,
  OperationMalformed,
  OperationTaken,
  ProjectReader,
  ProjectReaderRegistered,
  RecordHold,
  RecordKernel,
  RecordPackageBound,
  RecordPlace,
  ReleaseJudge,
  RestrictionJudge,
  RowResolver,
  TeamReader,
  TeamReaderRegistered,
  TypeDuplicated,
  TypeTaken,
  UseReader,
} from "../contract.ts";
import { OperationValue } from "./operations.ts";
import { accept, refuse } from "./outcome.ts";
import { TypeValue } from "./types.ts";
import { isLowerWords, isStated } from "./words.ts";

/** A package that has a hold: its name and scope, the id kinds it declares to the store, the types it owns, and the
 *  mechanical operations it declared. */
export type PackageEntry = {
  readonly name: PackageName;
  readonly scope: Scope;
  readonly idKinds: readonly IdKind<string>[];
  readonly types: ReadonlyMap<string, TypeValue>;
  readonly operations: Map<string, OperationValue>;
};

/** A row kind registered by its owner: the kind, the owner, and the owner's resolver of its ids. */
export type RowKind = { readonly kind: IdKind<string>; readonly owner: PackageName; readonly resolver: RowResolver };

// canon:x3ec1n — The relationship vocabulary
export const CITES = "cites" as EdgeKind;

/** The record kernel at run time. Everything it holds lives as long as the composition root holds it. */
export class Kernel {
  teamReader: TeamReader | null = null;
  projectReader: ProjectReader | null = null;
  everyProjectReader: EveryProjectReader | null = null;
  useReader: UseReader | null = null;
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
  readonly edgeKinds = new Map<string, { readonly owner: PackageName; readonly meaning: string }>();
  /** The checks packages registered, in the order they were added. */
  readonly catalog: DeclaredCheck[] = [];
  /** What was declared, as the record is told of it: made when it first asks, after which nothing changes. */
  declared: Declared | null = null;
  /** What packages keep in this record, each at a place of its own. */
  readonly #places = new Map<RecordPlace<object>, object>();
  /** Whether the record has served a read or a write, after which nothing more is registered. */
  #serving = false;

  constructor(self: PackageName) {
    this.edgeKinds.set(CITES, { owner: self, meaning: "the citing object depends on the target as evidence" });
  }

  /** Returns the value as a record kernel, or throws: one not made by `openDeclarations` is a defect. */
  static of(value: RecordKernel): Kernel {
    if (value instanceof Kernel) return value;
    throw new TypeError("record: a record kernel is made only by createRecord");
  }

  /** Marks the record as serving: its startup is over. */
  serve(): void {
    this.#serving = true;
  }

  /** Throws once the record serves: a registration is made at startup, and a catalog, vocabulary or binding changed
   *  while calls are served would judge the next write by what the last one was not. */
  // canon:w090xd — The catalog is added to, never changed in place
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  starting(): void {
    if (this.#serving)
      throw new TypeError("record: a registration is made at startup, before the record serves a call");
  }

  /** What is kept at the place, or `null` for nothing. */
  at<V extends object>(place: RecordPlace<V>): V | null {
    // Only what `keep` was given with this very place stands under it.
    return (this.#places.get(placeOf(place)) as V | undefined) ?? null;
  }

  /** Keeps the value at the place, or throws where something is kept there already. */
  keep<V extends object>(place: RecordPlace<V>, value: V): void {
    if (this.#places.has(placeOf(place))) throw new TypeError("record: something is kept at that place already");
    this.#places.set(place, value);
  }
}

class PlaceValue {
  constructor() {
    Object.freeze(this);
  }
}

/** Returns the value as a place, or throws: one not made by `recordPlace` is a defect. */
function placeOf<V extends object>(value: RecordPlace<V>): RecordPlace<V> {
  if (value instanceof PlaceValue) return value;
  throw new TypeError("record: a place is made only by recordPlace");
}

export const recordPlace = <V extends object>(): RecordPlace<V> => new PlaceValue() as unknown as RecordPlace<V>;

// canon:w090xd — The catalog is added to, never changed in place
export function startingAt<V extends object>(record: RecordKernel, place: RecordPlace<V>): V | null {
  const kernel = Kernel.of(record);
  kernel.starting();
  return kernel.at(place);
}

// canon:w090xd — The catalog is added to, never changed in place
export function keepAt<V extends object>(record: RecordKernel, place: RecordPlace<V>, value: V): void {
  const kernel = Kernel.of(record);
  kernel.starting();
  kernel.keep(place, value);
}

/** What a hold stands for: the kernel, the package, and for a project-scoped package the project it was opened on. */
type Held = { readonly kernel: Kernel; readonly pkg: PackageEntry; readonly project: Id<string> | null };

/** Returns what the hold stands for, or throws: one not made by `declarePackage` or `onProject` is a defect. It is no
 *  member of the hold's class, which whoever has a hold reaches by it. */
export let heldBy: (value: RecordHold) => Held;

/** A package's hold. What it stands for is private to it, since its package has the hold and not the kernel. */
export class Hold {
  readonly #held: Held;

  static {
    heldBy = (value) => {
      if (value instanceof Hold) return value.#held;
      throw new TypeError("record: a hold is made only by bindRecordPackage");
    };
  }

  constructor(held: Held) {
    this.#held = held;
    Object.freeze(this);
  }
}

export const holdDeclared = (hold: RecordHold): HoldDeclared => {
  const { pkg, project } = heldBy(hold);
  return Object.freeze({ owner: pkg.name, scope: pkg.scope, project });
};

// canon:x3ec1n — The relationship vocabulary
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const openDeclarations = (self: PackageName): RecordKernel => new Kernel(self) as unknown as RecordKernel;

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
const declaresKind = (declaration: Pick<PackageDeclaration, "idKinds">, type: TypeValue): boolean =>
  declaration.idKinds.some((kind) => sameKind(kind, type.kind));

export function declarePackage(
  record: RecordKernel,
  declaration: Pick<PackageDeclaration, "name" | "scope" | "idKinds">,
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
  const entry: PackageEntry = {
    name: declaration.name,
    scope: declaration.scope,
    idKinds: Object.freeze([...declaration.idKinds]),
    types: own,
    operations: new Map(),
  };
  kernel.packages.set(entry.name, entry);
  for (const type of own.values()) kernel.types.set(type.name, { type, owner: entry.name });
  return accept(new Hold({ kernel, pkg: entry, project: null }) as unknown as RecordHold);
}

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export function onProject(given: RecordHold, project: Id<string>): RecordHold {
  const { kernel, pkg } = heldBy(given);
  if (pkg.scope !== "project") return given;
  if (typeof project !== "string" || project === "")
    throw new TypeError("record: a project's id is a non-empty string");
  return new Hold({ kernel, pkg, project }) as unknown as RecordHold;
}

// canon:8cyw13 — The vocabulary of edge kinds is closed
export function registerEdgeKind(
  given: RecordHold,
  name: string,
  meaning: string,
): Outcome<EdgeKind, EdgeKindMalformed | EdgeKindTaken, { readonly heldBy?: PackageName }> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (!isLowerWords(name) || !isStated(meaning)) return refuse("edge_kind_malformed");
  const held = kernel.edgeKinds.get(name);
  if (held !== undefined) return refuse("edge_kind_taken", { heldBy: held.owner });
  kernel.edgeKinds.set(name, { owner: pkg.name, meaning });
  return accept(name as EdgeKind);
}

// canon:ja743p — A mechanical write changes only its operation's declared fields
export function declareMechanicalOperation(
  given: RecordHold,
  name: string,
  fields: readonly string[],
): Outcome<MechanicalOperation, OperationMalformed | OperationTaken> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (!isLowerWords(name) || fields.length === 0 || !fields.every(isLowerWords)) return refuse("operation_malformed");
  if (pkg.operations.has(name)) return refuse("operation_taken");
  const operation = new OperationValue(pkg.name, name, fields);
  pkg.operations.set(name, operation);
  return accept(operation as unknown as MechanicalOperation);
}
