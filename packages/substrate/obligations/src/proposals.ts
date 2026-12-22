// What the assistant proposes in obligations, held apart and labeled as its own until a member takes it up: an
// obligation or a power read from a document, the clause it names, the passage it was read from and why; and the
// member's act that adopts one as their own, checked as a declaration is, the proposal kept beside it.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { judgeUptake } from "@civicsmith/kernel-work";
import type { ObligationId, ObligationsProposal } from "../contract.ts";
import { holdObligation, judgeForWrite } from "./acts.ts";
import { kindOf, parseAcceptance, parseProposed } from "./declare.ts";
import { type FieldCode, judgeProposed } from "./fields.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isObject, json, keysAre, memberText, passage, text, textOrNull } from "./shapes.ts";
import { inTransaction, isMember, type ObligationsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** A proposal from outside, judged: its fields' shape and what they rest on as the call may see it, the clause it
 *  names, the passage it was read from, and why. */
function judged(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
):
  | ObligationsProposal
  | "arguments_malformed"
  | "passage_unknown"
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown" {
  if (!isObject(value) || !keysAre(value, ["fields", "clause", "from", "why"])) return "arguments_malformed";
  const clause = memberText(value.clause);
  const why = memberText(value.why);
  const from = passage(value.from);
  if (clause === null || why === null || from === null) return "arguments_malformed";
  const fields = judgeProposed(state, ctx, value.fields);
  if (typeof fields === "string") return fields;
  if (!state.sees(ctx, from.document)) return "passage_unknown";
  return { fields, clause, from, why };
}

/** Receives a proposal from the route that did the work, and holds it apart under its request, labeled as its
 *  proposer's, until a member takes it up; a request already taken up is not replaced. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
export async function proposeRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly held: true },
  "arguments_malformed" | "passage_unknown" | "norm_unknown" | "clause_unknown" | "entity_unknown"
> {
  const args = parseProposed(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (typeof proposal === "string") return refuse(proposal);
  const request = args.value.request;
  const machine = ctx.class === "assistant" ? 1 : 0;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (request, proposal, proposer, machine, made_at) VALUES (${request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${ctx.caller}, ${machine}, ${state.now()}) ON CONFLICT (request) DO UPDATE SET proposal = excluded.proposal, proposer = excluded.proposer, machine = excluded.machine, made_at = excluded.made_at WHERE uptake IS NULL`,
    );
    return accept({ held: true as const });
  });
}

/** Takes a proposal up as the member's own adoption, as proposed, edited or in their own words, checked as a
 *  declaration is checked, the proposal and how it was taken up kept beside the obligation. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:843ch5 — Who does what with obligations: the member, the system and the assistant
export async function acceptRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligation: ObligationId },
  FieldCode | "not_a_member" | "proposal_unknown" | "work_request_id_malformed"
> {
  const args = parseAcceptance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const request = args.value.request;
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE request = ${request}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  const held = json<ObligationsProposal>(row.proposal);
  // Neither kind vouches, so every uptake is taken.
  const uptake = must(judgeUptake(kindOf(held), args.value.taken), "an uptake");
  const content: unknown = uptake.uptake === "as_proposed" ? held : uptake.content;
  if (!isObject(content) || !keysAre(content, ["fields", "clause", "from", "why"]))
    return refuse("arguments_malformed");
  const clause = memberText(content.clause);
  if (clause === null) return refuse("text_malformed");
  if (passage(content.from) === null || memberText(content.why) === null) return refuse("arguments_malformed");
  const fields = await judgeForWrite(state, ctx, content.fields, [clause]);
  if (!fields.ok) return fields;
  const from = { request, by: text(row.proposer), machine: Number(row.machine) === 1, why: textOrNull(held.why) };
  const made = inTransaction(state, ctx, (tx) => {
    const obligation = holdObligation(state, tx, ctx, fields.value, clause, from);
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${canonicalJson(uptake as unknown as JsonValue)}, taken_by = ${ctx.caller}, taken_at = ${state.now()}, made = ${obligation} WHERE request = ${request}`,
    );
    return accept(obligation);
  });
  return made.ok ? accept({ obligation: made.value }) : made;
}
