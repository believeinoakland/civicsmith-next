// How a proposal is decided: set aside, or its uptake, marked in the transaction of the act that takes it up, so the
// act and the marking commit together or not at all; and, where the act is another package's and commits apart, marked
// before it and then completed or taken back.
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ProposalSetAside, SettingAside, Uptake, WorkProposalId } from "@civicsmith/kernel-work";
import { accept, refuse } from "./outcome.ts";
import { type OrgState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** A proposal being taken up: its id, the uptake kept with it, and when, which is no earlier than the present file of what
 *  that cites (`readAt`). */
export type Taking = { readonly id: WorkProposalId; readonly uptake: Uptake<JsonValue>; readonly at: Instant };

/** Marks the proposal taken up as what the act made, by the caller, in the act's own transaction; or refuses one
 *  already taken up or set aside, and the refusal, returned from the transaction, undoes the act with it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takeUp(
  tx: Transaction,
  ctx: CallContext,
  taking: Taking,
  made: string | null,
): Outcome<true, "proposal_unknown"> {
  const marked = runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = ${canonicalJson(taking.uptake)}, taken_by = ${ctx.caller}, taken_at = ${taking.at}, made = ${made} WHERE id = ${taking.id} AND uptake IS NULL AND aside_by IS NULL RETURNING id`,
  );
  return marked.length === 1 ? accept(true) : refuse("proposal_unknown");
}

/** Keeps with an uptake marked before its act what the act then made. */
export function complete(tx: Transaction, taking: Taking, made: string): true {
  runIn(tx, sql`UPDATE ${PROPOSAL} SET made = ${made} WHERE id = ${taking.id}`);
  return true;
}

/** Takes back an uptake marked before its act, which made nothing: the proposal is open again. */
export function release(tx: Transaction, taking: Taking): true {
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = NULL, taken_by = NULL, taken_at = NULL WHERE id = ${taking.id} AND made IS NULL`,
  );
  return true;
}

/** Keeps, beside a proposal still open, that the caller set it aside now, and why; or refuses one already decided. */
// canon:3c03sk — Proposal
export function putAside(
  state: OrgState,
  tx: Transaction,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Outcome<ProposalSetAside, "proposal_unknown"> {
  const at = state.now();
  const marked = runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal} AND uptake IS NULL AND aside_by IS NULL RETURNING id`,
  );
  return marked.length === 1 ? accept({ proposal, by: ctx.caller, at, reason }) : refuse("proposal_unknown");
}
