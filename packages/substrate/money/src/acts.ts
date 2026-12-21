// What every act of money shares: who may act, and the one transaction each act writes in.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import type { MoneyState } from "./state.ts";

/** Whether the call is a member acting in their own session. */
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Runs the work, which refuses nothing, as one transaction in money's scope, attributed to the caller. */
export function inTransaction<T>(
  state: MoneyState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, never>,
): Outcome<T, never> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}
