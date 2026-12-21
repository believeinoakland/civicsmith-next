// The registry of dimensions, each package's hold on it, and the reader traversal is given. Everything it holds lives
// as long as the composition root holds the registry; nothing is kept at module level.
import type { ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import type {
  DimensionDeclaration,
  DimensionEmpty,
  DimensionEntry,
  DimensionHold,
  DimensionPackageBound,
  DimensionRegistered,
  Dimensions,
  DimensionsReader,
  HubBoundMalformed,
  KindNameMalformed,
  KindTaken,
  NeighboursRead,
  ReadMismatch,
  RegisteredKind,
  RelationshipKindName,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

const KIND_NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** One registered dimension: its entry as listed, its kinds by name, and its read. */
export type Registered = {
  readonly entry: DimensionEntry;
  readonly kinds: ReadonlyMap<string, RegisteredKind>;
  readonly read: NeighboursRead | null;
};

/** The registry at run time. */
export class Registry {
  readonly #bound = new Map<string, Hold>();
  /** Every registered dimension by its package, in the order registered. */
  readonly dimensions = new Map<string, Registered>();
  /** The package that owns each record type and each relationship kind. */
  readonly #typeOwners = new Map<string, PackageName>();
  readonly kindOwners = new Map<string, PackageName>();
  #closed = false;

  static of(value: unknown): Registry {
    if (value instanceof Registry) return value;
    throw new TypeError("dimension: a registry is made only by createDimensions");
  }

  /** Registration closes at the first read, so the registry an isolate keeps cannot change between requests. */
  close(): void {
    this.#closed = true;
  }

  #open(): void {
    if (this.#closed)
      throw new TypeError("dimension: packages are bound and dimensions registered only before the first read");
  }

  bind(declaration: PackageDeclaration): Outcome<Hold, DimensionPackageBound> {
    this.#open();
    if (this.#bound.has(declaration.name)) return refuse("dimension_package_bound");
    const hold = new Hold(this, declaration.name);
    this.#bound.set(declaration.name, hold);
    return accept(hold);
  }

  register(
    hold: Hold,
    declaration: DimensionDeclaration,
  ): Outcome<
    readonly RelationshipKindName[],
    DimensionRegistered | DimensionEmpty | KindNameMalformed | KindTaken | ReadMismatch | HubBoundMalformed,
    { readonly heldBy?: PackageName; readonly kind?: string }
  > {
    this.#open();
    const owner = hold.owner;
    if (this.dimensions.has(owner)) return refuse("dimension_registered");
    const { recordTypes, relationshipKinds, neighbours } = declaration;
    if (recordTypes.length === 0 && relationshipKinds.length === 0) return refuse("dimension_empty");
    if ((relationshipKinds.length === 0) !== (neighbours === null)) return refuse("read_mismatch");

    // canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
    const types = new Set<string>();
    for (const type of recordTypes) {
      const heldBy = this.#typeOwners.get(type);
      if (heldBy !== undefined) return refuse("kind_taken", { kind: type, heldBy });
      if (types.has(type)) return refuse("kind_taken", { kind: type });
      types.add(type);
    }
    const kinds = new Map<string, RegisteredKind>();
    for (const kind of relationshipKinds) {
      if (!KIND_NAME.test(kind.name)) return refuse("kind_name_malformed", { kind: kind.name });
      // canon:n3kccs — A hub is named "too common to walk" by its measured size
      if (!Number.isSafeInteger(kind.hubBound) || kind.hubBound < 1)
        return refuse("hub_bound_malformed", { kind: kind.name });
      // canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
      const heldBy = this.kindOwners.get(kind.name);
      if (heldBy !== undefined) return refuse("kind_taken", { kind: kind.name, heldBy });
      if (kinds.has(kind.name)) return refuse("kind_taken", { kind: kind.name });
      kinds.set(
        kind.name,
        Object.freeze({ name: kind.name as RelationshipKindName, graded: kind.graded, hubBound: kind.hubBound }),
      );
    }

    // Nothing is kept until every check has passed, so a refusal registers nothing.
    const entry: DimensionEntry = Object.freeze({
      owner,
      recordTypes: Object.freeze([...recordTypes]) as readonly ObjectTypeName[],
      relationshipKinds: Object.freeze([...kinds.values()]),
    });
    this.dimensions.set(owner, { entry, kinds, read: neighbours });
    for (const type of types) this.#typeOwners.set(type, owner);
    for (const name of kinds.keys()) this.kindOwners.set(name, owner);
    return accept(Object.freeze(entry.relationshipKinds.map((kind) => kind.name)));
  }
}

/** A package's hold on the registry: the registry and the package's name, as bound. */
export class Hold {
  readonly registry: Registry;
  readonly owner: PackageName;

  constructor(registry: Registry, owner: PackageName) {
    this.registry = registry;
    this.owner = owner;
    Object.freeze(this);
  }

  static of(value: unknown): Hold {
    if (value instanceof Hold) return value;
    throw new TypeError("dimension: a package's hold is made only by bindDimensionPackage");
  }
}

/** The registry's read side, which can reach the registry's reads and none of its registration. */
export class Reader {
  readonly registry: Registry;

  constructor(registry: Registry) {
    this.registry = registry;
    Object.freeze(this);
  }

  static of(value: unknown): Reader {
    if (value instanceof Reader) return value;
    throw new TypeError("dimension: a registry's reader is made only by dimensionsReader");
  }
}

export function createDimensions(): Dimensions {
  return new Registry() as unknown as Dimensions;
}

export function bindDimensionPackage(
  dimensions: Dimensions,
  declaration: PackageDeclaration,
): Outcome<DimensionHold, DimensionPackageBound> {
  return Registry.of(dimensions).bind(declaration) as Outcome<DimensionHold, DimensionPackageBound>;
}

export function dimensionsReader(dimensions: Dimensions): DimensionsReader {
  return new Reader(Registry.of(dimensions)) as unknown as DimensionsReader;
}

export function registerDimension(
  hold: DimensionHold,
  declaration: DimensionDeclaration,
): Outcome<
  readonly RelationshipKindName[],
  DimensionRegistered | DimensionEmpty | KindNameMalformed | KindTaken | ReadMismatch | HubBoundMalformed,
  { readonly heldBy?: PackageName; readonly kind?: string }
> {
  const own = Hold.of(hold);
  return own.registry.register(own, declaration);
}

export function dimensions(reader: DimensionsReader): readonly DimensionEntry[] {
  return Object.freeze([...Reader.of(reader).registry.dimensions.values()].map((dimension) => dimension.entry));
}

export function ownerOf(reader: DimensionsReader, kind: RelationshipKindName): PackageName | null {
  return Reader.of(reader).registry.kindOwners.get(kind) ?? null;
}
