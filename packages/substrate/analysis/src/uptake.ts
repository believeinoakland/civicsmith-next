// How a proposal is decided, marked in the transaction of the act that decides it: taken up, so the act and the marking
// commit together or not at all, or set aside. Each marks only a proposal neither has decided.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ProposalSetAside, Uptake, WorkProposalId } from "@civicsmith/kernel-work";
import { keepNames } from "./behind.ts";
import { heldAs, hold } from "./held.ts";
import { notedBy } from "./noted.ts";
import { accept, refuse } from "./outcome.ts";
import { type AnalysisState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** A proposal being taken up: its id, the uptake kept with it, and what stands behind what a member put in the proposal's
 *  place, `null` where they put nothing. */
export type Taking = {
  readonly id: WorkProposalId;
  readonly uptake: Uptake<JsonValue>;
  readonly reason: string;
  readonly behind: readonly string[] | null;
};

/** Marks the proposal taken up as what the act made, by the caller, now, in the act's own transaction; or refuses one
 *  already decided, and the refusal, returned from the transaction, undoes the act with it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takeUp(
  state: AnalysisState,
  tx: Transaction,
  ctx: CallContext,
  taking: Taking,
  made: string | null,
): Outcome<true, "proposal_unknown"> {
  const marked = runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET taken_by = ${ctx.caller}, taken_at = ${state.nowOf(taking.behind ?? [])}, taken_reason = ${taking.reason}, made = ${made === null ? null : notedBy(state, made)} WHERE id = ${taking.id} AND taken_at IS NULL AND set_aside IS NULL RETURNING id`,
  );
  if (marked.length === 0) return refuse("proposal_unknown");
  hold(tx, heldAs.uptake(taking.id), taking.uptake);
  if (taking.behind !== null) keepNames(tx, heldAs.uptake(taking.id), taking.behind);
  return accept(true);
}

/** Marks the proposal set aside, by whom, when and why, and returns whether it did: not where it was already
 *  decided. */
// canon:3c03sk — Proposal
export const setAside = (tx: Transaction, id: WorkProposalId, aside: Omit<ProposalSetAside, "proposal">): boolean =>
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET set_aside = ${canonicalJson(aside)} WHERE id = ${id} AND taken_at IS NULL AND set_aside IS NULL RETURNING id`,
  ).length === 1;
