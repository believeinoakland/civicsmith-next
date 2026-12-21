// Law's state, which its handle is: the core's handle, law's hold on the core, and the jurisdiction reader. It holds
// nothing read from storage, so nothing outlives a request.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { JurisdictionReader } from "@civicsmith/substrate-entities";
import { type LayerHold, type Norms, roleKinds } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { LAW_ROLES } from "./declare.ts";

export class LawState {
  readonly norms: Norms;
  readonly hold: LayerHold;
  readonly jurisdiction: JurisdictionReader;

  constructor(norms: Norms, hold: LayerHold, jurisdiction: JurisdictionReader) {
    this.norms = norms;
    this.hold = hold;
    this.jurisdiction = jurisdiction;
  }

  static of(value: unknown): LawState {
    if (!(value instanceof LawState)) throw new TypeError("law: the handle was not made by startLaw");
    return value;
  }

  /** The name the core's dimension gave each role law claims. Asked before the core has opened, it is a startup
   *  defect, and throws. */
  kinds(): Readonly<Record<C.LawRole, RelationshipKindName>> {
    const given = roleKinds(this.norms);
    const out: Partial<Record<C.LawRole, RelationshipKindName>> = {};
    for (const role of LAW_ROLES) {
      const name = given[role];
      if (name === undefined) throw new TypeError(`law: the role ${role} has no kind until the core opens`);
      out[role] = name;
    }
    return out as Record<C.LawRole, RelationshipKindName>;
  }
}

/** Whether the caller is a member acting in their own session: the only caller that relates laws. */
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;
