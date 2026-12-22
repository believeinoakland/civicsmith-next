// What the assistant proposes in obligations, held apart and labeled as its own until a member takes it up: an
// obligation or a power read from a document, the clause it names, the passage it was read from and why; and the
// member's act that adopts one as their own, checked as a declaration is, the proposal kept beside it. A source still a
// proposal in the norms is held as such, and taken up as the norm it was adopted as.

import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { judgeUptake } from "@civicsmith/kernel-work";
import { type HeldProposal, type NormId, normOf, type ProposalId, readProposal } from "@civicsmith/substrate-norms";
import type { ObligationId, ObligationsProposal } from "../contract.ts";
import { holdObligation, judgeForWrite } from "./acts.ts";
import { kindOf, parseAcceptance, parseProposed } from "./declare.ts";
import { type FieldCode, judgeProposed } from "./fields.ts";
import { accept, must, refuse } from "./outcome.ts";
import { idText, isObject, json, keysAre, memberText, passage, text, textOrNull } from "./shapes.ts";
import { inTransaction, isMember, type ObligationsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** What stands in for a source still a proposal in the norms while the rest of the fields are judged: a source that
 *  rests on nothing the call must see. */
const STAND_IN = { kind: "dependency", why: "the norm still proposed" } as const;

/** A source still a proposal in the norms, from outside: the norms proposal and the portion's path; `null` where the
 *  source is another kind, or the code. */
async function proposedNorm(
  state: ObligationsState,
  ctx: CallContext,
  source: unknown,
): Promise<
  { readonly proposal: ProposalId; readonly path: PortionPath | null } | null | "arguments_malformed" | "norm_unknown"
> {
  if (!isObject(source) || source.kind !== "norm_proposal") return null;
  if (!keysAre(source, ["kind", "proposal", "path"]) || idText(source.proposal) === null) return "arguments_malformed";
  const path = source.path === null ? null : parsePortionPath(source.path);
  if (path !== null && !path.ok) return "arguments_malformed";
  const read: Outcome<HeldProposal, string, object> = await call(state.ops, ctx, readProposal, {
    proposal: source.proposal as string,
  });
  if (!read.ok || !("norm" in read.value.proposal)) return "norm_unknown";
  return { proposal: read.value.id, path: path === null ? null : path.path };
}

/** A proposal from outside, judged: its fields' shape and what they rest on as the call may see it (a source still a
 *  proposal in the norms as a proposed norm the call may see), the clause it names, the passage it was read from, and
 *  why. */
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
async function judged(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
): Promise<
  ObligationsProposal | "arguments_malformed" | "passage_unknown" | "norm_unknown" | "clause_unknown" | "entity_unknown"
> {
  if (!isObject(value) || !keysAre(value, ["fields", "clause", "from", "why"])) return "arguments_malformed";
  const clause = memberText(value.clause);
  const why = memberText(value.why);
  const from = passage(value.from);
  if (clause === null || why === null || from === null) return "arguments_malformed";
  if (!isObject(value.fields)) return "arguments_malformed";
  const pending = await proposedNorm(state, ctx, value.fields.source);
  if (typeof pending === "string") return pending;
  const fields = judgeProposed(state, ctx, pending === null ? value.fields : { ...value.fields, source: STAND_IN });
  if (typeof fields === "string") return fields;
  if (!state.sees(ctx, from.document)) return "passage_unknown";
  const source = pending === null ? fields.source : { kind: "norm_proposal" as const, ...pending };
  return { fields: { ...fields, source }, clause, from, why };
}

/** Content taken up whose source is still a proposal in the norms, given the norm that proposal was adopted as, the
 *  portion's path kept; the content unchanged where its source is another kind; the code while it is still a
 *  proposal, or one the call may not see. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
async function adoptedSource(
  state: ObligationsState,
  ctx: CallContext,
  content: Record<string, unknown>,
): Promise<Record<string, unknown> | "arguments_malformed" | "norm_unknown"> {
  if (!isObject(content.fields)) return content;
  const source = content.fields.source;
  if (!isObject(source) || source.kind !== "norm_proposal") return content;
  const pending = await proposedNorm(state, ctx, source);
  if (pending === null || typeof pending === "string") return pending ?? "arguments_malformed";
  const read: Outcome<HeldProposal, string, object> = await call(state.ops, ctx, readProposal, {
    proposal: pending.proposal,
  });
  const adopted = read.ok ? read.value.adoptedAs : null;
  if (adopted === null) return "norm_unknown";
  const norm = normOf(state.norms, ctx, adopted as NormId);
  if (!norm.ok) return "norm_unknown";
  const kind = norm.value.kind === "court" || norm.value.kind === "agency" ? "court" : "norm";
  return { ...content, fields: { ...content.fields, source: { kind, norm: adopted, path: pending.path } } };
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
  const proposal = await judged(state, ctx, args.value.proposal);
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
  const taken: unknown = uptake.uptake === "as_proposed" ? held : uptake.content;
  if (!isObject(taken) || !keysAre(taken, ["fields", "clause", "from", "why"])) return refuse("arguments_malformed");
  const content = await adoptedSource(state, ctx, taken);
  if (typeof content === "string") return refuse(content);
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
