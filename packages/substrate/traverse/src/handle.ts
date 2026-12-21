// Traverse's handle: the dimensions' reader it walks through, and the registered kinds read through it.
import type { DimensionsReader, KindClass, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { dimensions } from "@civicsmith/kernel-dimension";
import type { PackageName } from "@civicsmith/kernel-store";

/** A registered kind as traverse walks it: its name, its owner, its class and its hub bound. */
export type KindEntry = {
  readonly name: RelationshipKindName;
  readonly owner: PackageName;
  readonly class: KindClass;
  readonly hubBound: number;
};

export class TraverseState {
  readonly reader: DimensionsReader;

  constructor(reader: DimensionsReader) {
    this.reader = reader;
  }

  static of(value: unknown): TraverseState {
    if (!(value instanceof TraverseState)) throw new TypeError("traverse: the handle was not made by startTraverse");
    return value;
  }

  /** Every registered kind by its name, in the order registered, read afresh from the registry each time, so traverse
   *  keeps no copy of what the registry holds. */
  kinds(): ReadonlyMap<string, KindEntry> {
    const byName = new Map<string, KindEntry>();
    for (const entry of dimensions(this.reader)) {
      for (const kind of entry.relationshipKinds) {
        byName.set(kind.name, { name: kind.name, owner: entry.owner, class: kind.class, hubBound: kind.hubBound });
      }
    }
    return byName;
  }
}
