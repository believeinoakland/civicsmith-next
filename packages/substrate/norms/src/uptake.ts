// A proposal's uptake, marked in the transaction of the act that takes it up, so the act and the marking commit
// together or not at all.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { canonical } from "./shapes.ts";
import { type NormsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** A proposal being taken up: its id, and the uptake kept with it. */
export type Taking = { readonly id: string; readonly uptake: JsonValue };

/** Marks the proposal taken up as what the act made, by the caller, now, in the act's own transaction. `acted`
 *  has refused a proposal already taken up in the turn that writes the act, and nothing runs between, so one taken up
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
  const [row] = runIn(tx, sql`SELECT adopted_as FROM ${PROPOSAL} WHERE id = ${taking.id}`);
  if (row === undefined || row.adopted_as !== null) throw new TypeError("norms: a proposal was taken up twice");
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET adopted_as = ${made}, uptake = ${canonical(taking.uptake)}, taken_by = ${ctx.caller}, taken_at = ${state.now()} WHERE id = ${taking.id}`,
  );
}
