// What the assistant proposes in organisations, held apart and labeled as the machine's until a member takes it up: a
// person, a line, or a possible identity match; and the member's act that takes one up, performing what it proposes
// as the member's own, the uptake kept.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { judgeUptake } from "@civicsmith/kernel-work";
import { createEntity, type EntityId } from "@civicsmith/substrate-entities";
import type { LineId, OrganisationsProposal } from "../contract.ts";
import { hypothesisIn, inTransaction, isMember } from "./acts.ts";
import { kindOf, parseAcceptance, parseProposed } from "./declare.ts";
import { entityAt, holdLine, judgeLine, type LineCode } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, keysAre, memberText, NAME_MAX, passage } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** A proposal from outside, judged: a person named at a passage the call may see; a line between entities the call
 *  reads, from such a passage; or a match between two records, as candidates explain it. */
function judged(
  state: OrgState,
  ctx: CallContext,
  value: unknown,
): OrganisationsProposal | "arguments_malformed" | "entity_refused" | "passage_unknown" {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  if (isObject(value.person)) {
    const p = value.person;
    const at = passage(p.passage);
    const label = memberText(p.label, NAME_MAX);
    if (!keysAre(p, ["label", "passage"]) || at === null || label === null) return "arguments_malformed";
    if (!state.sees(ctx, at.document)) return "passage_unknown";
    return { person: { label, passage: at } };
  }
  if (isObject(value.line)) {
    const p = value.line;
    const at = passage(p.passage);
    if (!keysAre(p, ["kind", "from", "to", "role", "capacity", "passage"]) || at === null) return "arguments_malformed";
    if (entityAt(state, ctx, p.from) === null || entityAt(state, ctx, p.to) === null) return "entity_refused";
    if (!state.sees(ctx, at.document)) return "passage_unknown";
    return { line: { ...(p as unknown as Extract<OrganisationsProposal, { line: unknown }>["line"]), passage: at } };
  }
  if (isObject(value.match)) {
    const p = value.match;
    if (!keysAre(p, ["a", "candidate"]) || !isObject(p.candidate)) return "arguments_malformed";
    if (entityAt(state, ctx, p.a) === null || entityAt(state, ctx, p.candidate.person) === null)
      return "entity_refused";
    return value as unknown as OrganisationsProposal;
  }
  return "arguments_malformed";
}

/** Receives a proposal from the route that did the work, and holds it apart under its request, labeled as the
 *  proposer's, until a member takes it up; a request already taken up is not replaced. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export async function proposeToOrganisationsRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly held: true }, "arguments_malformed" | "entity_refused" | "passage_unknown"> {
  const args = parseProposed(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (typeof proposal === "string") return refuse(proposal);
  const request = args.value.request;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (request, proposal, proposer, made_at) VALUES (${request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${ctx.caller}, ${state.now()}) ON CONFLICT (request) DO UPDATE SET proposal = excluded.proposal, proposer = excluded.proposer, made_at = excluded.made_at WHERE uptake IS NULL`,
    );
    return accept({ held: true as const });
  });
}

/** Takes a proposal up as the member's own act, as proposed, edited, or in their own words: a person through
 *  entities' `createEntity`, a line through the checks `recordLine` makes, from the passage proposed and with no date
 *  stated; a match makes nothing, a claim being the member's act with their basis and grade. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export async function acceptOrganisationsProposalRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly made: EntityId | LineId | null },
  | "arguments_malformed"
  | "not_a_member"
  | "proposal_unknown"
  | "entity_refused"
  | "passage_unknown"
  | LineCode
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseAcceptance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(sql`SELECT proposal, uptake FROM ${PROPOSAL} WHERE request = ${args.value.request}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  const held = json<OrganisationsProposal>(row.proposal);
  const uptake = judgeUptake(kindOf(held), args.value.taken);
  // None of organisations' kinds vouches, so `judgeUptake` refusing one would be a defect here.
  if (!uptake.ok) throw new TypeError(`organisations: an uptake was refused (${uptake.code})`);
  const content = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content);
  if (typeof content === "string") return refuse(content);
  let made: EntityId | LineId | null = null;
  if ("person" in content) {
    const created = await call(state.ops, ctx, createEntity, {
      kind: "person",
      label: content.person.label,
      aliases: [],
    });
    // Refused as `createEntity` refuses; the kind is fixed, so its kind refusal is a defect here.
    // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
    if (!created.ok) {
      if (created.code === "kind_unknown") throw new TypeError("organisations: a person is not an entity kind");
      return refuse(created.code);
    }
    made = created.value.written.entity;
  } else if ("line" in content) {
    const p = content.line;
    const line = judgeLine(
      state,
      ctx,
      { ...p, title: null, valid: { valid: { from: null, to: null } } },
      { passage: p.passage },
      ctx.caller,
    );
    if ("code" in line) return refuse(line.code, line.detail === null ? {} : { detail: line.detail });
    const hypothesis = hypothesisIn(state, p);
    if (!hypothesis.ok) return hypothesis;
    const written = inTransaction(state, ctx, (tx) =>
      accept(
        holdLine(state, tx, { ...line, from: { entity: line.from }, attribution: null, machine: false }, ctx.caller),
      ),
    );
    if (!written.ok) return written;
    made = written.value;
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
