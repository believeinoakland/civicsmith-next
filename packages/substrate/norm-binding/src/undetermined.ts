// The passages an act here cited whose place in their document could not be told, held beside the fact or the proposal
// so that its reads say so.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { PlaceUndetermined } from "@civicsmith/substrate-norms";
import { canonical, json } from "./shapes.ts";
import { appendRow, type BindingState } from "./state.ts";
import { PLACE_UNDETERMINED } from "./tables.ts";

/** Holds the passages of a fact or a proposal whose place could not be told; nothing where there are none. */
export function holdUndetermined(tx: Transaction, subject: string, passages: PlaceUndetermined): void {
  if (passages.length > 0) appendRow(tx, PLACE_UNDETERMINED, { subject, passages: canonical(passages) });
}

/** Those passages as the call may read them: each in a document it may see. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function undeterminedOf(state: BindingState, ctx: CallContext, subject: string): PlaceUndetermined {
  const [row] = state.rows(sql`SELECT passages FROM ${PLACE_UNDETERMINED} WHERE subject = ${subject}`);
  if (row === undefined) return [];
  return json<PlaceUndetermined>(row.passages).filter((one) => state.sees(ctx, one.document));
}
