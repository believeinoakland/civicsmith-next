// How a proposal is decided: set aside, or its uptake, marked in the transaction of the act that takes it up, so the
// act and the marking commit together or not at all.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ProposalSetAside, SettingAside, Uptake, WorkProposalId } from "@civicsmith/kernel-work";
import { accept, refuse } from "./outcome.ts";
import { runIn, type TimeState } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** A proposal being taken up: its id, and the uptake kept with it. */
export type Taking = { readonly id: WorkProposalId; readonly uptake: Uptake<JsonValue> };

/** Marks the proposal taken up as what the act made, by the caller, now, in the act's own transaction; or refuses one
 *  already taken up or set aside, and the refusal, returned from the transaction, undoes the act with it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function takeUp(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  taking: Taking,
  made: string | null,
): Outcome<true, "proposal_unknown"> {
  const uptake = canonicalJson(taking.uptake);
  // What was taken up in the proposal's place was read as it was.
  const read = runIn(tx, sql`SELECT atom FROM json_tree(${uptake}) WHERE key = 'document' AND atom IS NOT NULL`);
  const at = state.readAt(...read.map(({ atom }) => String(atom)));
  const marked = runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = ${uptake}, taken_by = ${ctx.caller}, taken_at = ${at}, made = ${made} WHERE id = ${taking.id} AND uptake IS NULL AND aside_by IS NULL RETURNING id`,
  );
  return marked.length === 1 ? accept(true) : refuse("proposal_unknown");
}

/** Keeps, beside a proposal still open, that the caller set it aside now, and why; or refuses one already decided. */
// canon:3c03sk — Proposal
export function putAside(
  state: TimeState,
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
