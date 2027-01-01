// A proposal's uptake, marked in the transaction of the act that takes it up, so that both commit together or neither.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Uptake, uptakeKept, type WorkProposalId } from "@civicsmith/kernel-work";
import type { StatementProposal } from "../contract.ts";
import { sightOf } from "./reading.ts";
import { canonical, json } from "./shapes.ts";
import { type ActsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { tellingTo } from "./told.ts";

/** A proposal being taken up: its id, the document that the act cites, and how it is taken up. */
export type Taking = {
  readonly id: WorkProposalId;
  readonly document: string;
  readonly uptake: Uptake<StatementProposal>;
};

/** Whether a proposal's row may be taken up: it wasn't yet, set aside or not. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const isUntaken = (row: Row | undefined): row is Row => row !== undefined && row.taken_as === null;

/** Whether a proposal's row waits for a member still: neither taken up nor set aside. */
export const isOpen = (row: Row | undefined): row is Row => isUntaken(row) && row.aside_by === null;

/** Marks the proposal as what the act made, by the caller; or answers `false` for one taken up or gone meanwhile, or
 *  whose file gave way while the act waited, which undoes the act with it: else words that a removal takes out would be
 *  held anew, as if read since. It is told anew here, so that why it was made is kept as the member's own only where they
 *  are told it still. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function takeUp(state: ActsState, tx: Transaction, ctx: CallContext, taking: Taking, made: string): boolean {
  const [row] = runIn(tx, sql`SELECT * FROM ${PROPOSAL} WHERE id = ${taking.id}`);
  const told = isUntaken(row) ? tellingTo(state, ctx, sightOf(state, ctx))(row) : null;
  if (row === undefined || told === null) return false;
  // Its act is the one that was proposed, though they know its event by another id: that alone is no edit.
  const held = { ...json<StatementProposal>(row.proposal), act: told.proposal.act };
  const kept = keptOf(held, told.proposal, taking.uptake);
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET taken_as = ${made}, uptake = ${canonical(kept)}, taken_by = ${ctx.caller}, taken_at = ${state.nowOf(taking.document)} WHERE id = ${taking.id}`,
  );
  return true;
}

/** What is kept of how a member took a proposal up: of what they wrote, why without a word where they are told none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function keptOf(
  held: StatementProposal,
  told: StatementProposal,
  uptake: Uptake<StatementProposal>,
): Uptake<StatementProposal> {
  if (uptake.uptake === "as_proposed") return uptakeKept(held, told, uptake);
  return told.why === "" ? { ...uptake, content: { ...uptake.content, why: "" } } : uptake;
}
