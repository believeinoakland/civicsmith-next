// What standards holds between its start and the calls it serves: the handles of the core and of
// `substrate/norm-binding`, and the hold the core gave it.
// Nothing here is per request: the hold is fixed at startup and every read asks the core. The state is itself the
// handle the composition root passes on, so no module-level registry maps handles to states.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import { type LayerHold, type Norms, roleKinds } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";

export class StandardsState {
  readonly norms: Norms;
  readonly bindings: NormBindings;
  hold: LayerHold | null = null;

  constructor(norms: Norms, bindings: NormBindings) {
    this.norms = norms;
    this.bindings = bindings;
  }

  /** The handle the composition root passes on: this state. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  handle(): C.Standards {
    return this as unknown as C.Standards;
  }

  /** The state behind a handle; a handle standards did not make is a defect. */
  static of(standards: C.Standards): StandardsState {
    if (!((standards as unknown) instanceof StandardsState))
      throw new TypeError("standards: the handle is not one startStandards made");
    return standards as unknown as StandardsState;
  }

  /** The core's hold on standards' layer; asking before the core registered it is a defect. */
  layer(): LayerHold {
    if (this.hold === null) throw new TypeError("standards: the layer is not registered with the core");
    return this.hold;
  }

  /** The name `kernel/dimension` gave `law_incorporates`; asking before the core opened is a defect. */
  incorporates(): RelationshipKindName {
    const name = roleKinds(this.norms).incorporates;
    if (name === undefined) throw new TypeError("standards: the core is not open, so incorporates has no name");
    return name;
  }
}
