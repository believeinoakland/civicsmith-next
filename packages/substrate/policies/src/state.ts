// Policies' state, which its handle is: what it was given at startup, its hold on the core, and the two origin checks.
// It holds nothing read from storage, so nothing outlives a request; the slot closes at the first call served.
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { DocumentSight, Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { LayerHold, Norms } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";

export class PoliciesState {
  readonly ops: PackageOps;
  readonly norms: Norms;
  readonly jurisdiction: JurisdictionReader;
  readonly entities: Entities;
  readonly sight: DocumentSight;
  /** The core's hold, set once the layer has registered. */
  hold: LayerHold | null = null;
  readonly checks = new Map<C.TextOriginCheckName, C.TextOriginCheck>();
  #served = false;

  constructor(
    ops: PackageOps,
    norms: Norms,
    jurisdiction: JurisdictionReader,
    entities: Entities,
    sight: DocumentSight,
  ) {
    this.ops = ops;
    this.norms = norms;
    this.jurisdiction = jurisdiction;
    this.entities = entities;
    this.sight = sight;
  }

  static of(value: unknown): PoliciesState {
    if (!(value instanceof PoliciesState)) throw new TypeError("policies: the handle was not made by startPolicies");
    return value;
  }

  get served(): boolean {
    return this.#served;
  }

  /** Marks that a call has been served, which closes the slot, and answers the state. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  serve(): this {
    this.#served = true;
    return this;
  }

  /** The core's hold; a call before the layer registered is a defect. */
  layer(): LayerHold {
    if (this.hold === null) throw new TypeError("policies: no hold on the core");
    return this.hold;
  }
}
