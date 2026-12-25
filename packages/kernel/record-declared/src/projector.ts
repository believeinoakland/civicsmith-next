// Opening a projector: one for each consumer the composition root names, on the scopes it is to read.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageName, Scope } from "@civicsmith/kernel-store";
import type { Projector, ProjectorTaken, RecordKernel, ScopesEmpty } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

/** What a projector stands for: the kernel it reads through and the scopes it was opened on. */
type Opened = { readonly kernel: Kernel; readonly scopes: readonly Scope[] };

/** Returns what the projector stands for, or throws: one not made by `openProjector` is a defect. It is no member of the
 *  projector's class, as `heldBy` is none of a hold's. */
export let openedBy: (value: Projector) => Opened;

/** A projector as `openProjector` made it. What it stands for is private to it, as a hold's is. */
export class ProjectorValue {
  readonly #opened: Opened;

  static {
    openedBy = (value) => {
      if (value instanceof ProjectorValue) return value.#opened;
      throw new TypeError("record: a projector is made only by openProjector");
    };
  }

  constructor(opened: Opened) {
    this.#opened = opened;
    Object.freeze(this);
  }
}

// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
export function openProjector(
  record: RecordKernel,
  consumer: PackageName,
  scopes: readonly Scope[],
): Outcome<Projector, ProjectorTaken | ScopesEmpty> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (scopes.length === 0) return refuse("scopes_empty");
  if (kernel.projecting.has(consumer)) return refuse("projector_taken");
  kernel.projecting.add(consumer);
  return accept(new ProjectorValue({ kernel, scopes: Object.freeze([...scopes]) }) as unknown as Projector);
}

export const projectorScopes = (projector: Projector): readonly Scope[] => openedBy(projector).scopes;
