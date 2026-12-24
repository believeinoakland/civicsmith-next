// Instance's hold for the composition root.
import type { PackageStore } from "@civicsmith/kernel-store";
import type { InstanceRoot } from "../contract.ts";

/** Instance's hold: its store handle, reachable only through this class. */
export class Root {
  readonly #store: PackageStore;

  constructor(store: PackageStore) {
    this.#store = store;
    Object.freeze(this);
  }

  /** Returns the store handle of a hold, or throws: a hold not made by `startInstance` is a defect. */
  static storeOf(root: InstanceRoot): PackageStore {
    const value: unknown = root;
    if (value instanceof Root) return value.#store;
    throw new TypeError("instance: a hold is made only by startInstance");
  }
}
