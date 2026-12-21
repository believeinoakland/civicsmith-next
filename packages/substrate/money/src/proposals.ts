// What the assistant proposes in money, held apart and labeled as the machine's until a member takes it up: a fact read
// from a passage, or a fact's inclusion in a trail; and the member's act that takes one up, performing what it proposes
// as the member's own, the uptake kept.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { judgeUptake } from "@civicsmith/kernel-work";
import type { MoneyFactId, MoneyProposal, MoneySetId } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { MONEY_WORK_KINDS, parseAcceptance, parseProposed } from "./declare.ts";
import { seenRow } from "./facts.ts";
import { holdFact, type JudgeCode, judgeFact } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { holdAct, latestActs, setRow } from "./sets.ts";
import { isObject, json, keysAre, memberText, passage, text } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** A proposal from outside, judged: a fact whose passage the call may see, or an inclusion of a fact the call may see
 *  in a held trail, with the reason proposed for it. */
function judged(
  state: MoneyState,
  ctx: CallContext,
  value: unknown,
): MoneyProposal | "arguments_malformed" | "passage_unknown" | "set_unknown" | "fact_unknown" {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  if (isObject(value.fact)) {
    const p = value.fact;
    if (!keysAre(p, ["figure", "kind", "phase", "stage", "basis", "period", "passage"])) return "arguments_malformed";
    const at = passage(p.passage);
    if (at === null || typeof p.figure !== "string" || !isObject(p.period)) return "arguments_malformed";
    if (!state.sees(ctx, at.document)) return "passage_unknown";
    return { fact: { ...(p as unknown as Extract<MoneyProposal, { fact: unknown }>["fact"]), passage: at } };
  }
  if (isObject(value.inclusion)) {
    const p = value.inclusion;
    if (!keysAre(p, ["set", "fact", "reason"])) return "arguments_malformed";
    const reason = memberText(p.reason);
    if (reason === null) return "arguments_malformed";
    const set = setRow(state, p.set);
    if (set === null) return "set_unknown";
    if (set.purpose !== "trail") return "arguments_malformed";
    const fact = seenRow(state, ctx, p.fact);
    if (fact === null) return "fact_unknown";
    return { inclusion: { set: text(set.id) as MoneySetId, fact: text(fact.id) as MoneyFactId, reason } };
  }
  return "arguments_malformed";
}

/** Receives a proposal from the route that did the work, and holds it apart under its request, labeled as the
 *  proposer's, until a member takes it up; a request already taken up is not replaced. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:g27nkw — The machine may propose trail inclusions, labeled
export async function proposeToMoneyRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly held: true }, "arguments_malformed" | "passage_unknown" | "set_unknown" | "fact_unknown"> {
  const args = parseProposed(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (typeof proposal === "string") return refuse(proposal);
  const request = args.value.request;
  const set = "inclusion" in proposal ? proposal.inclusion.set : null;
  const fact = "inclusion" in proposal ? proposal.inclusion.fact : null;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (request, proposal, money_set, fact, proposer, made_at) VALUES (${request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${set}, ${fact}, ${ctx.caller}, ${state.now()}) ON CONFLICT (request) DO UPDATE SET proposal = excluded.proposal, money_set = excluded.money_set, fact = excluded.fact, proposer = excluded.proposer, made_at = excluded.made_at WHERE uptake IS NULL`,
    );
    return accept({ held: true as const });
  });
}

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words: a fact through the
 *  checks `recordFact` makes, read by a machine and marked so; an inclusion through `actInSet`'s. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
export async function acceptMoneyProposalRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly made: MoneyFactId | null },
  JudgeCode | "not_a_member" | "proposal_unknown" | "own_words_required" | "set_unknown" | "act_standing"
> {
  const args = parseAcceptance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(sql`SELECT proposal, uptake FROM ${PROPOSAL} WHERE request = ${args.value.request}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  const held = json<MoneyProposal>(row.proposal);
  const kind = "fact" in held ? MONEY_WORK_KINDS[0] : MONEY_WORK_KINDS[1];
  const uptake = judgeUptake(kind, args.value.taken);
  if (!uptake.ok) return refuse("own_words_required");
  const content = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content);
  if (typeof content === "string") return refuse(content);
  let made: MoneyFactId | null = null;
  if ("fact" in content) {
    const p = content.fact;
    const fact = judgeFact(state, ctx, {
      figure: p.figure,
      kind: p.kind,
      phase: p.phase,
      stage: p.stage,
      adjusts: null,
      basis: p.basis,
      period: p.period,
      debtPart: null,
      payer: { stated: false },
      payee: { stated: false },
      balanceClass: null,
      buys: null,
      concerns: [],
      source: { passage: p.passage },
      method: "reader",
      inquiry: null,
    });
    if (!fact.ok) return fact;
    const written = inTransaction(state, ctx, (tx) =>
      accept(holdFact(state, tx, fact.value, ctx.caller, false, null, { payer: false, payee: false })),
    );
    if (!written.ok) return written;
    made = written.value;
  } else {
    const { set, fact, reason } = content.inclusion;
    const latest = latestActs(state, null, set).get(fact);
    if (latest !== undefined && latest.act === "include") return refuse("act_standing");
    // The reason taken up, as proposed or as the member edited it, is the member's own from this act on.
    holdAct(state, ctx, set, fact, "include", reason);
  }
  const request = args.value.request;
  const kept = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${canonicalJson(uptake.value as unknown as JsonValue)}, taken_by = ${ctx.caller}, taken_at = ${state.now()}, made = ${made} WHERE request = ${request}`,
    );
    return accept(true);
  });
  return kept.ok ? accept({ made }) : kept;
}
