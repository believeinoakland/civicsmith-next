// The catalog at run time: the packages bound to it with their kinds, the producers that raise them, and the reader the
// feed is given. What it holds is set at startup and lives as long as the composition root holds it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OpDescription } from "@civicsmith/kernel-ops";
import type {
  ItemCatalog,
  ItemHold,
  ItemKind,
  ItemKindDescription,
  ItemKindNotOwned,
  ItemKindRaised,
  ItemKindTaken,
  ItemKindUnbound,
  ItemPackageBound,
  ItemProducerDescription,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerSpec,
  ItemProducerTaken,
  ItemReader,
  ItemsRead,
} from "../contract.ts";
import { DeclaredKind } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";
import { isWords } from "./text.ts";

type Owner = OpDescription["owner"];
type HeldBy = { readonly heldBy?: Owner };

/** One registered producer: as readers see it, the kinds it raises, and its read. */
export type Producer = {
  readonly description: ItemProducerDescription;
  readonly kinds: ReadonlySet<DeclaredKind>;
  readonly read: ItemsRead;
};

class Catalog {
  readonly #packages: Set<Owner> = new Set();
  readonly #kinds: DeclaredKind[] = [];
  readonly #producers: Map<string, Producer> = new Map();
  // Set at the first use of a reader: from then on the catalog is fixed for its life.
  #closed = false;

  /** Returns the value as a catalog, or throws: one not made by `createItemCatalog` is a defect. */
  static of(value: unknown): Catalog {
    if (typeof value === "object" && value !== null && #packages in value) return value;
    throw new TypeError("notice: a catalog is made only by createItemCatalog");
  }

  /** Throws once the catalog has been read: a kind or producer added after that is a defect, as the catalog outlives
   *  the request that would change it. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  // canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
  #assertOpen(): void {
    if (this.#closed) throw new TypeError("notice: kinds and producers are registered only before the catalog is read");
  }

  // Every check runs before anything is bound, so a refused binding leaves the catalog as it was.
  bind(
    owner: Owner,
    given: readonly ItemKind<string>[],
  ): Outcome<Hold, ItemPackageBound | ItemKindNotOwned | ItemKindTaken, HeldBy> {
    this.#assertOpen();
    if (this.#packages.has(owner)) return refuse("item_package_bound");
    const own: DeclaredKind[] = [];
    for (const each of given) {
      const kind = DeclaredKind.of(each);
      const { name, id } = kind.description;
      if (kind.description.owner !== owner) return refuse("item_kind_not_owned");
      const holder = [...this.#kinds, ...own].find((k) => k.description.name === name || k.description.id === id);
      if (holder !== undefined) return refuse("item_kind_taken", { heldBy: holder.description.owner });
      own.push(kind);
    }
    this.#packages.add(owner);
    this.#kinds.push(...own);
    return accept(new Hold(this, owner, new Set(own)));
  }

  register(
    owner: Owner,
    own: ReadonlySet<DeclaredKind>,
    spec: ItemProducerSpec,
  ): Outcome<ItemProducerName, ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised, HeldBy> {
    this.#assertOpen();
    if (typeof spec.read !== "function") throw new TypeError("notice: a producer has a read");
    if (!isWords(spec.name)) return refuse("item_producer_malformed");
    const holder = this.#producers.get(spec.name);
    if (holder !== undefined) return refuse("item_producer_taken", { heldBy: holder.description.owner });
    const kinds = new Set(spec.raises.map((kind) => DeclaredKind.of(kind)));
    if (kinds.size === 0 || ![...kinds].every((kind) => own.has(kind))) return refuse("item_kind_unbound");
    const raised = this.producers().find((producer) => [...kinds].some((kind) => producer.kinds.has(kind)));
    if (raised !== undefined) return refuse("item_kind_raised", { heldBy: raised.description.owner });
    const name = spec.name as ItemProducerName;
    const raises = Object.freeze([...kinds].map((kind) => kind.description.name));
    this.#producers.set(name, { description: Object.freeze({ name, owner, raises }), kinds, read: spec.read });
    return accept(name);
  }

  close(): void {
    this.#closed = true;
  }

  kinds(): readonly DeclaredKind[] {
    return this.#kinds;
  }

  producers(): readonly Producer[] {
    return [...this.#producers.values()];
  }

  producer(name: string): Producer | undefined {
    return this.#producers.get(name);
  }
}

class Hold {
  readonly #catalog: Catalog;
  readonly #owner: Owner;
  readonly #kinds: ReadonlySet<DeclaredKind>;

  constructor(catalog: Catalog, owner: Owner, kinds: ReadonlySet<DeclaredKind>) {
    this.#catalog = catalog;
    this.#owner = owner;
    this.#kinds = kinds;
    Object.freeze(this);
  }

  /** Returns the value as a package's hold, or throws: one not made by `bindItemPackage` is a defect. */
  static of(value: unknown): Hold {
    if (typeof value === "object" && value !== null && #catalog in value) return value;
    throw new TypeError("notice: a package's hold is made only by bindItemPackage");
  }

  register(spec: ItemProducerSpec): ReturnType<Catalog["register"]> {
    return this.#catalog.register(this.#owner, this.#kinds, spec);
  }
}

/** The feed's reader at run time. */
export class Reader {
  readonly #catalog: Catalog;

  constructor(catalog: Catalog) {
    this.#catalog = catalog;
    Object.freeze(this);
  }

  /** Returns the catalog a reader reads, closed to registration, or throws: a reader not made by `itemReader` is a
   *  defect. */
  static catalogOf(value: unknown): Catalog {
    if (typeof value !== "object" || value === null || !(#catalog in value))
      throw new TypeError("notice: a reader is made only by itemReader");
    value.#catalog.close();
    return value.#catalog;
  }
}

export const createItemCatalog = (): ItemCatalog => new Catalog() as unknown as ItemCatalog;

export function bindItemPackage(
  catalog: ItemCatalog,
  owner: Owner,
  kinds: readonly ItemKind<string>[],
): Outcome<ItemHold, ItemPackageBound | ItemKindNotOwned | ItemKindTaken, HeldBy> {
  const bound = Catalog.of(catalog).bind(owner, kinds);
  return bound.ok ? accept(bound.value as unknown as ItemHold) : bound;
}

export const registerItemProducer = (
  hold: ItemHold,
  producer: ItemProducerSpec,
): Outcome<ItemProducerName, ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised, HeldBy> =>
  Hold.of(hold).register(producer);

export const itemReader = (catalog: ItemCatalog): ItemReader =>
  new Reader(Catalog.of(catalog)) as unknown as ItemReader;

export const itemKinds = (reader: ItemReader): readonly ItemKindDescription[] =>
  Reader.catalogOf(reader)
    .kinds()
    .map((kind) => kind.description);

export const itemProducers = (reader: ItemReader): readonly ItemProducerDescription[] =>
  Reader.catalogOf(reader)
    .producers()
    .map((producer) => producer.description);
