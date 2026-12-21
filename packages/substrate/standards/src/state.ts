// What standards holds between its start and the calls it serves: the core's handle and the hold the core gave it.
// Nothing here is per request: the hold is fixed at startup and every read asks the core.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type LayerHold, type Norms, roleKinds } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";

const STATES = new WeakMap<object, StandardsState>();

export class StandardsState {
  readonly norms: Norms;
  hold: LayerHold | null = null;

  constructor(norms: Norms) {
    this.norms = norms;
  }

  /** The handle the composition root passes on. */
  handle(): C.Standards {
    const handle = Object.freeze({}) as C.Standards;
    STATES.set(handle, this);
    return handle;
  }

  /** The state behind a handle; a handle standards did not make is a defect. */
  static of(standards: C.Standards): StandardsState {
    const state = STATES.get(standards);
    if (state === undefined) throw new TypeError("standards: the handle is not one startStandards made");
    return state;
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
