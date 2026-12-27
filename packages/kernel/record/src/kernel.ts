// What the record keeps of its own beside what is declared: its clock and randomness, its handle in each scope and for
// each package, and whether its reader of versions was given; and each package's hold as the record reads and writes
// through it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Declared,
  declaredIn,
  declarePackage,
  holdDeclared,
  keepAt,
  keptAt,
  openDeclarations,
  recordPlace,
  startingAt,
} from "@civicsmith/kernel-record-declared";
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
  KindNotDeclared,
  Projector,
  RecordHold,
  RecordKernel,
  RecordPackageBound,
  TypeDuplicated,
  TypeTaken,
} from "../contract.ts";
import { RECORD_PACKAGE } from "./tables.ts";

/** What the record keeps of its own in a record kernel. Everything it holds lives as long as the composition root holds
 *  that kernel. */
export class Kernel {
  readonly record: RecordKernel;
  readonly clock: Clock;
  readonly randomness: Randomness;
  /** Whether the reader of versions was given, which is given once. */
  versionReaderGiven = false;
  /** The record's handle each package was bound with, by the package's name. */
  readonly bound = new Map<PackageName, PackageStore | ProjectScopes>();
  /** The record's handle in each scope a package was bound in. */
  readonly scopes = new Map<Scope, PackageStore | ProjectScopes>();
  /** The rows a resolver is judging now: resolvers answer synchronously, so the set holds only the ids of the one chain
   *  of resolvers running, and is empty again before the call goes on: no call leaves it changed. */
  readonly judging = new Set<string>();
  /** Of which bundles an original gave way or nothing is left, as each call was told of it, by the place it asked from:
   *  the answer holds for that call alone, and for none once another goes (`replaceOriginal`, `expungeHistory`). */
  gaveWay = new WeakMap<CallContext, Map<string, ReadonlySet<Id<string>>>>();

  constructor(record: RecordKernel, clock: Clock, randomness: Randomness) {
    this.record = record;
    this.clock = clock;
    this.randomness = randomness;
  }

  /** What the record keeps in the kernel the value belongs to, whose startup this ends; or throws for one that
   *  `createRecord` did not make. */
  static of(value: RecordKernel | RecordHold | Projector): Kernel {
    return made(keptAt(value, OWN));
  }

  /** What the record keeps in the kernel while its startup lasts; or throws once the record serves. */
  static starting(record: RecordKernel): Kernel {
    return made(startingAt(record, OWN));
  }

  /** What packages declared. */
  get declared(): Declared {
    return declaredIn(this.record);
  }

  /** The record's handle on the scope, or `null` when no package of that scope is bound; for the project scope, on the
   *  project given, or `null` when none is given. */
  handleOn(scope: Scope, project: string | null): PackageStore | null {
    return opened(this.scopes.get(scope), scope, project);
  }
}

/** The record's place in every record kernel. */
const OWN = recordPlace<Kernel>();

function made(kernel: Kernel | null): Kernel {
  if (kernel === null) throw new TypeError("record: a record kernel is made only by createRecord");
  return kernel;
}

/** The handle bound in the scope, opened on the project given in the project scope; `null` where there is none. */
function opened(
  bound: PackageStore | ProjectScopes | undefined,
  scope: Scope,
  project: string | null,
): PackageStore | null {
  if (bound === undefined) return null;
  if (scope !== "project") return bound as PackageStore;
  return project === null ? null : projectStore(bound as ProjectScopes, project as Id<string>);
}

/** A package's hold as the record serves it: the package, its scope, and for a project-scoped package the project it was
 *  opened on. */
export class Hold {
  readonly kernel: Kernel;
  readonly owner: PackageName;
  readonly scope: Scope;
  readonly project: string | null;

  private constructor(kernel: Kernel, owner: PackageName, scope: Scope, project: string | null) {
    this.kernel = kernel;
    this.owner = owner;
    this.scope = scope;
    this.project = project;
  }

  /** Reads the hold, which ends the record's startup; or throws for a value that is none, or one whose package
   *  `bindRecordPackage` did not bind. */
  static of(value: RecordHold): Hold {
    const { owner, scope, project } = holdDeclared(value);
    const kernel = Kernel.of(value);
    if (!kernel.bound.has(owner)) throw new TypeError("record: a hold is made only by bindRecordPackage");
    return new Hold(kernel, owner, scope, project);
  }

  /** The bundle type of that name, where the hold's package owns it; `null` otherwise. */
  typeOf(name: string): BundleType | null {
    const declared = this.kernel.declared.type(name);
    return declared?.owner === this.owner ? declared.type : null;
  }

  /** The handle every read and write through the hold goes through, or `null` for a project-scoped package's hold not
   *  yet opened on a project. */
  get place(): Place | null {
    const { scope, project } = this;
    const store = opened(this.kernel.bound.get(this.owner), scope, project);
    return store === null ? null : { store, scope, project };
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
  const record = openDeclarations(RECORD_PACKAGE.name);
  keepAt(record, OWN, new Kernel(record, clock, randomness));
  return record;
}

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
  const kernel = Kernel.starting(record);
  const hold = declarePackage(record, declaration, types);
  if (!hold.ok) return hold;
  const bound = store as PackageStore | ProjectScopes;
  kernel.bound.set(declaration.name, bound);
  if (!kernel.scopes.has(declaration.scope)) kernel.scopes.set(declaration.scope, bound);
  return hold;
}
