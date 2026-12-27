// The registry of dimensions, each package's hold on it, and the reader traversal is given. Everything it holds lives
// as long as the composition root holds the registry; nothing is kept at module level.
import { createVocabulary } from "@civicsmith/found-query";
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
  FindDeclaration,
  FindFieldMalformed,
  HubBoundMalformed,
  KindClass,
  KindClassMalformed,
  KindNameMalformed,
  KindTaken,
  NeighboursRead,
  ReadMismatch,
  RederiveRead,
  RegisteredKind,
  RelationshipKindName,
  RelationshipsRemovedRead,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

const KIND_NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Each class of kind, and whether its relationships are graded. */
const CLASS_GRADED: Readonly<Record<KindClass, boolean>> = {
  evidenced: true,
  derived: true,
  declared: false,
  hunch: false,
};

type RegisterCode =
  | DimensionRegistered
  | DimensionEmpty
  | KindNameMalformed
  | KindClassMalformed
  | KindTaken
  | ReadMismatch
  | HubBoundMalformed
  | FindFieldMalformed;

/** What a refused declaration names: the dimension holding what it asked for, and the type, kind or field at fault. */
type RegisterDetail = { readonly heldBy?: PackageName; readonly kind?: string; readonly field?: string };

/** One registered dimension: its entry as listed, its kinds by name, its read, its re-derivation, what
 *  it tells of what went, and what it answers to a search. */
export type Registered = {
  readonly entry: DimensionEntry;
  readonly kinds: ReadonlyMap<string, RegisteredKind>;
  readonly read: NeighboursRead | null;
  readonly rederive: RederiveRead | null;
  readonly removed: RelationshipsRemovedRead | null;
  readonly find: FindDeclaration | null;
};

/** The fields a dimension declares to a search as the query language takes them, copied, or the name it does not take.
 *  A point is kept for whoever puts an owner's name before a field's. */
function searchable({ fields }: FindDeclaration): ReturnType<typeof createVocabulary> | { ok: false; name: string } {
  const pointed = fields.find((field) => field.name.includes("."));
  return pointed === undefined ? createVocabulary({ fields, arms: [] }) : { ok: false, name: pointed.name };
}

/** The registry's own copy of what a dimension answers to a search, which its declarer cannot change; each read is
 *  still called on the declaration it came from. */
function held(find: FindDeclaration, fields: FindDeclaration["fields"]): FindDeclaration {
  const { recordedAt } = find;
  return Object.freeze({
    fields,
    find: find.find.bind(find),
    count: find.count.bind(find),
    recordedAt: recordedAt === null ? null : recordedAt.bind(find),
  });
}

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
  ): Outcome<readonly RelationshipKindName[], RegisterCode, RegisterDetail> {
    this.#open();
    const owner = hold.owner;
    if (this.dimensions.has(owner)) return refuse("dimension_registered");
    const { recordTypes, relationshipKinds, neighbours } = declaration;
    const rederive = declaration.rederive ?? null;
    const removed = declaration.removed ?? null;
    const find = declaration.find ?? null;
    if (recordTypes.length === 0 && relationshipKinds.length === 0) return refuse("dimension_empty");
    if ((relationshipKinds.length === 0) !== (neighbours === null)) return refuse("read_mismatch");
    // canon:tnxf4b — The removal of cited material is never silent
    if ((neighbours === null) !== (removed === null)) return refuse("read_mismatch");
    if (find !== null && recordTypes.length === 0) return refuse("read_mismatch");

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
      // A kind's class says what its relationships rest on; absent, a graded kind is evidenced and an ungraded one a
      // hunch's, as before classes were named.
      // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
      // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
      const kindClass: unknown = kind.class === undefined ? (kind.graded ? "evidenced" : "hunch") : kind.class;
      if (!Object.hasOwn(CLASS_GRADED, kindClass as string) || CLASS_GRADED[kindClass as KindClass] !== kind.graded)
        return refuse("kind_class_malformed", { kind: kind.name });
      // canon:n3kccs — A hub is named "too common to walk" by its measured size
      if (!Number.isSafeInteger(kind.hubBound) || kind.hubBound < 1)
        return refuse("hub_bound_malformed", { kind: kind.name });
      // canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
      const heldBy = this.kindOwners.get(kind.name);
      if (heldBy !== undefined) return refuse("kind_taken", { kind: kind.name, heldBy });
      if (kinds.has(kind.name)) return refuse("kind_taken", { kind: kind.name });
      kinds.set(
        kind.name,
        Object.freeze({
          name: kind.name as RelationshipKindName,
          graded: kind.graded,
          hubBound: kind.hubBound,
          class: kindClass as KindClass,
        }),
      );
    }
    // A derived kind's relationships are re-derived on request, so a dimension with one declares how, and only then.
    // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
    const derives = [...kinds.values()].some((kind) => kind.class === "derived");
    if (derives !== (rederive !== null)) return refuse("read_mismatch");

    // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
    const fields = find === null ? null : searchable(find);
    if (fields !== null && !fields.ok) return refuse("find_field_malformed", { field: fields.name });

    const kept = find === null || fields === null ? null : held(find, fields.vocabulary.fields);

    // Nothing is kept until every check has passed, so a refusal registers nothing.
    const entry: DimensionEntry = Object.freeze({
      owner,
      recordTypes: Object.freeze([...recordTypes]) as readonly ObjectTypeName[],
      relationshipKinds: Object.freeze([...kinds.values()]),
      find: kept && Object.freeze({ fields: kept.fields, recordedAt: kept.recordedAt !== null }),
    });
    this.dimensions.set(owner, {
      entry,
      kinds,
      read: neighbours,
      rederive,
      removed,
      find: kept,
    });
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
): Outcome<readonly RelationshipKindName[], RegisterCode, RegisterDetail> {
  const own = Hold.of(hold);
  return own.registry.register(own, declaration);
}

export function dimensions(reader: DimensionsReader): readonly DimensionEntry[] {
  return Object.freeze([...Reader.of(reader).registry.dimensions.values()].map((dimension) => dimension.entry));
}

export function ownerOf(reader: DimensionsReader, kind: RelationshipKindName): PackageName | null {
  return Reader.of(reader).registry.kindOwners.get(kind) ?? null;
}
