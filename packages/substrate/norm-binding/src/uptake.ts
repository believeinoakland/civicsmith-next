// A proposal's uptake, marked in the transaction of the act that takes it up, so the act and the marking commit
// together or not at all; and an act of this package that cites, run while the proposal it takes up is open.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { actCiting, type CitationRefused, type CitingAct, type ProposalId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { namedStanding } from "./proposal-sight.ts";
import { canonical, documentsIn } from "./shapes.ts";
import { type BindingState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** Why a proposal can no longer be decided: it is adopted, or a member set it aside. */
export type ProposalDecided = C.ProposalAdopted | C.ProposalAside;

/** Why a proposal being taken up can be no longer: it was adopted, or what it was read from stands no more. */
export type ProposalClosed = C.ProposalAdopted | C.ProposalUnknown;

/** How a proposal's row was decided already, or `null` while it is open. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export const decidedBy = (row: Row): ProposalDecided | null =>
  adopted(row) ?? (row.aside_by !== null ? "proposal_set_aside" : null);
/** Why a proposal's row can't be taken up, or `null` where it can, set aside or not. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const adopted = (row: Row): C.ProposalAdopted | null => (row.adopted_as === null ? null : "proposal_adopted");

/** A proposal being taken up: its id, and the uptake kept with it. */
export type Taking = { readonly id: ProposalId; readonly uptake: JsonValue };

const decision = (id: ProposalId) => sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`;

/** Why the proposal being taken up can be no longer, or `null` while it can. One read in a file that gave way in
 *  the wait names places that may hold other words since, and one undecided goes with its document. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function decidedNow(state: BindingState, taking: Taking): ProposalClosed | null {
  const [row] = state.rows(decision(taking.id));
  if (row === undefined) return "proposal_unknown";
  return adopted(row) ?? (namedStanding(state, row) === null ? "proposal_unknown" : null);
}

/** Marks the proposal, where one is taken up, as what the act made, by the caller, now, last in the act's own
 *  transaction; or refuses one already adopted, which undoes the act with it. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function takeUp(
  state: BindingState,
  tx: Transaction,
  ctx: CallContext,
  taking: Taking | null,
  made: string,
): Outcome<true, C.ProposalAdopted> {
  if (taking === null) return accept(true);
  const [row] = runIn(tx, decision(taking.id));
  if (row === undefined) throw new TypeError("norm-binding: a proposal not held was taken up");
  const already = adopted(row);
  if (already !== null) return refuse(already);
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET adopted_as = ${made}, uptake = ${canonical(taking.uptake)}, taken_by = ${ctx.caller}, taken_at = ${state.nowOf(documentsIn(taking.uptake), ctx, [])} WHERE id = ${taking.id}`,
  );
  return accept(true);
}

/** Runs an act that cites, by norms' `actCiting`. Of a proposal taken up, whether it still can be is asked before each
 *  judging, so one another member adopted in the wait is told as such, before what their act changed can refuse this
 *  one. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export function acted<T, K extends string>(
  state: BindingState,
  ctx: CallContext,
  taking: Taking | null,
  judge: CitingAct<T, K | ProposalClosed>,
): Promise<Outcome<T, K | ProposalClosed | CitationRefused, OffendingItems>> {
  return actCiting<T, K | ProposalClosed>(state.given.norms, ctx, () => {
    const already = taking === null ? null : decidedNow(state, taking);
    return already === null ? judge() : refuse(already);
  });
}
