// Whose a document is. That is three facts, and none stands for another: who brought it in, by whom homes, receipts and
// lists go; who holds it now, by whom opening and handing on go; and who is told of it where neither may be there still.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ITSELF } from "./names.ts";
import { docRow, hasLeft, limitsOf, ownSession } from "./sight.ts";
import type { State } from "./state.ts";
import type { DocRow } from "./tables.ts";

/** Who made the capture and, where that was another, whom it was made for, by its first receipt that the call sees; that
 *  of a file cut from an archive, or served with a page, has the fetch which that was brought by. */
export function broughtBy(state: State, ctx: CallContext, row: DocRow): Pick<C.HeldCapture, "by" | "onBehalfOf"> {
  const receipt =
    row.capture === null
      ? undefined
      : receiptsOf(state.given.provenance, ctx, row.capture).find((one) => one.document === row.document);
  const by = receipt?.by ?? row.received_by ?? ITSELF;
  const member = row.received_by ?? receipt?.fetch?.onBehalfOf ?? null;
  return { by, onBehalfOf: member === by ? null : member };
}

/** Whether the call is the own session of the member who holds a document. */
export const holds = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  ownSession(ctx) && docRow(state, document)?.holder === ctx.caller;
/** The member who holds it, until they are known to have left the team: nobody stands in for them then. */
export const holderNow = (state: State, { holder }: DocRow): Actor | null =>
  holder === null || hasLeft(state, holder) ? null : holder;

/** Who is told that a document still holds bytes removed elsewhere, with no sight applied: the member, until they are
 *  known to have left the team, or have left every project it is limited to and so see neither it nor what is told. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function holderTold(state: State, document: C.InformationId): C.HolderTold {
  const row = docRow(state, document);
  const limits = limitsOf(state, document);
  const member = row === null ? null : limits === null ? row.received_by : row.holder;
  const sees = limits === null || (member !== null && limits.some((project) => state.given.joined(project, member)));
  if (member !== null && sees && !hasLeft(state, member)) return { member };
  return limits === null ? "administrators" : { ownersOf: limits };
}
