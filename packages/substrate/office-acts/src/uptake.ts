// A proposal's uptake, marked in the transaction of the act that takes it up, so that both commit together or neither.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { StatementProposal } from "../contract.ts";
import { canonical, json, text } from "./shapes.ts";
import { type ActsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** A proposal being taken up: its id, and the uptake kept with it. */
export type Taking = { readonly id: WorkProposalId; readonly document: string; readonly uptake: JsonValue };

/** Whether a proposal's row may be taken up: it wasn't yet, set aside or not. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const isUntaken = (row: Row | undefined): row is Row => row !== undefined && row.taken_as === null;

/** Whether a proposal's row waits for a member still: neither taken up nor set aside. */
export const isOpen = (row: Row | undefined): row is Row => isUntaken(row) && row.aside_by === null;

/** Marks the proposal as what the act made, by the caller; or answers `false` for one taken up or gone meanwhile, or
 *  whose file gave way while the act waited, which undoes the act with it: else words that a removal takes out would be
 *  held anew, as if read since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function takeUp(state: ActsState, tx: Transaction, ctx: CallContext, taking: Taking, made: string): boolean {
  const [row] = runIn(tx, sql`SELECT * FROM ${PROPOSAL} WHERE id = ${taking.id}`);
  if (!isUntaken(row)) return false;
  const proposed = json<StatementProposal | null>(row.proposal);
  if (proposed === null || !state.stands(proposed.cites.document, text(row.made_at) as Instant)) return false;
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET taken_as = ${made}, uptake = ${canonical(taking.uptake)}, taken_by = ${ctx.caller}, taken_at = ${state.nowOf(taking.document)} WHERE id = ${taking.id}`,
  );
  return true;
}
