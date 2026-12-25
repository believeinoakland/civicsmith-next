// What every act of people's shares: who may act, the hypothesis check, and the one transaction each act writes in.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { noHypothesisCited } from "@civicsmith/substrate-time";
import { PRODUCED_BY } from "./declare.ts";
import { stringsIn } from "./shapes.ts";
import type { PeopleState } from "./state.ts";

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Refuses a value from outside that names a hypothesis anywhere. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const hypothesisIn = (
  state: PeopleState,
  value: unknown,
): Outcome<true, "hypotheses_unreadable" | "hypothesis_cited", OffendingItems> =>
  noHypothesisCited(
    state.time,
    stringsIn(value).map((one) => one as Id<string>),
  );

/** Runs the work as one transaction in people's scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: PeopleState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}
