// A proposal's uptake, marked in the transaction of the act that takes it up, so the act and the marking commit
// together or not at all.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { canonical } from "./shapes.ts";
import { type NormsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** Why a proposal can no longer be decided: it is adopted, or a member set it aside. */
export type ProposalDecided = C.ProposalAdopted | C.ProposalAside;

/** How a proposal's row was decided already, or `null` while it is open. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export const decidedBy = (row: Row): ProposalDecided | null =>
  row.adopted_as !== null ? "proposal_adopted" : row.aside_by !== null ? "proposal_set_aside" : null;

/** A proposal being taken up: its id, and the uptake kept with it. */
export type Taking = { readonly id: string; readonly uptake: JsonValue };

/** Marks the proposal taken up as what the act made, by the caller, now, in the act's own transaction. `acted`
 *  has refused a proposal already decided in the turn that writes the act, and nothing runs between, so one decided
 *  here is a defect, thrown, which rolls the act back with it. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function takeUp(
  state: NormsState,
  tx: Transaction,
  ctx: CallContext,
  taking: Taking | null,
  made: string,
): void {
  if (taking === null) return;
  const [row] = runIn(tx, sql`SELECT adopted_as, aside_by FROM ${PROPOSAL} WHERE id = ${taking.id}`);
  if (row === undefined || decidedBy(row) !== null)
    throw new TypeError("norms: a proposal already decided was taken up");
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET adopted_as = ${made}, uptake = ${canonical(taking.uptake)}, taken_by = ${ctx.caller}, taken_at = ${state.now()} WHERE id = ${taking.id}`,
  );
}
