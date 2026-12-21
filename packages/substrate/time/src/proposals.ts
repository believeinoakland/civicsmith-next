// What the assistant proposes in time, held apart and labeled as the machine's until a member takes it up; and the
// member's act that takes one up, performing what it proposes as the member's own, the uptake kept.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { judgeUptake } from "@civicsmith/kernel-work";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { DatedFactId, ParticipantId, TimeProposal } from "../contract.ts";
import { holdFacts } from "./dated-facts.ts";
import { readDate } from "./dates.ts";
import { DATED_FACT_KINDS, parseAcceptance, parseProposed, RELATION_KINDS, TIME_WORK_KIND } from "./declare.ts";
import { addParticipantRun, attestRun, holdEventRun, inTransaction, isMember, relateEventsRun } from "./event-acts.ts";
import { entityHeld, eventIdOf, isEventKind, isRole, seenStanding } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, keysAre, LIST_MAX, passage, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { DATED_FACT, PROPOSAL } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

type Judged = "arguments_malformed" | "event_unknown" | "entity_unknown" | "passage_unknown" | "date_malformed";

/** A proposal from outside, judged: of one of the five shapes, every event, entity and passage it names held and seen. */
function judged(state: TimeState, ctx: CallContext, value: unknown): TimeProposal | Judged {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  const seen = (at: unknown): CitedPassage | "arguments_malformed" | "passage_unknown" => {
    const cited = passage(at);
    if (cited === null) return "arguments_malformed";
    return state.sees(ctx, cited.document) ? cited : "passage_unknown";
  };
  const event = (id: unknown) =>
    typeof id === "string" && seenStanding(state, ctx, id) !== null ? (id as never) : null;
  if (isObject(value.datedFact)) {
    const p = value.datedFact;
    if (!keysAre(p, ["passage", "kind", "value"]) || typeof p.kind !== "string") return "arguments_malformed";
    if (!(DATED_FACT_KINDS as readonly string[]).includes(p.kind)) return "arguments_malformed";
    const at = seen(p.passage);
    if (typeof at === "string") return at;
    const date = readDate(p.value, state.zone());
    if (date === null) return "date_malformed";
    return { datedFact: { passage: at, kind: p.kind as never, value: date } };
  }
  if (isObject(value.event)) {
    const p = value.event;
    if (!keysAre(p, ["kind", "passage", "concerns"]) || typeof p.kind !== "string" || !isEventKind(p.kind))
      return "arguments_malformed";
    if (!Array.isArray(p.concerns) || p.concerns.length > LIST_MAX) return "arguments_malformed";
    const at = seen(p.passage);
    if (typeof at === "string") return at;
    for (const target of p.concerns)
      if (event(target) === null && entityHeld(state, ctx, target) === null)
        return eventIdOf(target) === null ? "entity_unknown" : "event_unknown";
    return { event: { kind: p.kind, passage: at, concerns: p.concerns as Id<string>[] } };
  }
  if (isObject(value.participant)) {
    const p = value.participant;
    if (!keysAre(p, ["event", "entity", "role", "passage"]) || typeof p.role !== "string" || !isRole(p.role))
      return "arguments_malformed";
    if (event(p.event) === null) return "event_unknown";
    const entity = entityHeld(state, ctx, p.entity);
    if (entity === null) return "entity_unknown";
    const at = seen(p.passage);
    if (typeof at === "string") return at;
    return { participant: { event: p.event as never, entity, role: p.role, passage: at } };
  }
  if (isObject(value.relation)) {
    const p = value.relation;
    if (!keysAre(p, ["from", "to", "kind", "passage"]) || typeof p.kind !== "string") return "arguments_malformed";
    if (!(RELATION_KINDS as readonly string[]).includes(p.kind)) return "arguments_malformed";
    if (event(p.from) === null || event(p.to) === null) return "event_unknown";
    const at = seen(p.passage);
    if (typeof at === "string") return at;
    return { relation: { from: p.from as never, to: p.to as never, kind: p.kind as never, passage: at } };
  }
  if (isObject(value.deadline)) {
    const p = value.deadline;
    if (!keysAre(p, ["rule", "anchor", "office"]) || typeof p.rule !== "string") return "arguments_malformed";
    if (event(p.anchor) === null) return "event_unknown";
    const office = p.office === null ? null : entityHeld(state, ctx, p.office);
    if (p.office !== null && office === null) return "entity_unknown";
    return { deadline: { rule: p.rule, anchor: p.anchor as never, office } };
  }
  return "arguments_malformed";
}

/** Receives a proposal from the route that did the work, and holds it apart under its request, labeled as the
 *  proposer's, until a member takes it up; a request already taken up is not replaced. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export async function proposeToTimeRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly held: true }, "arguments_malformed" | "event_unknown" | "entity_unknown" | "passage_unknown"> {
  const args = parseProposed(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (proposal === "date_malformed") return refuse("arguments_malformed");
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

/** The attestation a passage of a captured document gives, through the document's dated fact, never as testimony: the
 *  fact drawn from that very passage (the passage then not repeated), else the document's one dated fact with the
 *  passage stating the happening; `part_unknown` where the document holds none, or several and none from the passage,
 *  so the member names the one by holding the event themselves. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
function documentAttestation(
  state: TimeState,
  at: CitedPassage,
): { readonly datedFact: string; readonly passage: CitedPassage | null } | "part_unknown" {
  const facts = state.rows(
    sql`SELECT id, passage FROM ${DATED_FACT} WHERE document = ${at.document} ORDER BY write_order`,
  );
  const cited = canonicalJson(at as unknown as JsonValue);
  const exact = facts.find((fact) => fact.passage === cited);
  if (exact !== undefined) return { datedFact: text(exact.id), passage: null };
  const [only] = facts;
  return facts.length === 1 && only !== undefined ? { datedFact: text(only.id), passage: at } : "part_unknown";
}

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words, and performs what
 *  it proposes; the uptake is kept with what it made. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
export async function acceptTimeProposalRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly made: Id<string> | ParticipantId | DatedFactId | null },
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "entity_unknown"
  | "passage_unknown"
  | "date_malformed"
  | "hypothesis_cited"
  | "part_unknown"
  | ForeignCode
> {
  const args = parseAcceptance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(sql`SELECT proposal, uptake FROM ${PROPOSAL} WHERE request = ${args.value.request}`);
  if (row === undefined || row.uptake !== null) return refuse("arguments_malformed");
  const uptake = judgeUptake(TIME_WORK_KIND, args.value.taken);
  if (!uptake.ok) return refuse(uptake.code as ForeignCode);
  const content = judged(
    state,
    ctx,
    uptake.value.uptake === "as_proposed" ? json<TimeProposal>(row.proposal) : uptake.value.content,
  );
  if (typeof content === "string") return refuse(content);
  const made = await perform(state, ctx, content, args.value.request);
  if (!made.ok) return made;
  const request = args.value.request;
  const kept = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${canonicalJson(uptake.value as unknown as JsonValue)}, taken_by = ${ctx.caller}, taken_at = ${state.now()}, made = ${made.value} WHERE request = ${request}`,
    );
    return accept(true);
  });
  return kept.ok ? accept({ made: made.value as Id<string> | null }) : kept;
}

/** Performs what a proposal proposes as the member's act, answering the id of what it made (`null` for a deadline,
 *  which its owner adopts). */
async function perform(
  state: TimeState,
  ctx: CallContext,
  proposal: TimeProposal,
  request: string,
): Promise<Outcome<string | null, ForeignCode | "hypothesis_cited" | "part_unknown">> {
  const foreign = (outcome: { readonly ok: false; readonly code: string }) =>
    refuse(outcome.code === "hypothesis_cited" ? "hypothesis_cited" : (outcome.code as ForeignCode));
  if ("datedFact" in proposal) {
    const fact = proposal.datedFact;
    const held = holdFacts(state, ctx, fact.passage.document, request, [
      {
        passage: fact.passage,
        kind: fact.kind,
        value: fact.value as never,
        method: "taken up from a proposal",
        grade: { scale: "capture", letter: null },
      },
    ]);
    return held.ok ? accept(held.value[0]?.id ?? null) : foreign(held);
  }
  if ("event" in proposal) {
    const attestation = documentAttestation(state, proposal.event.passage);
    if (attestation === "part_unknown") return refuse("part_unknown");
    const held = await holdEventRun(state, ctx, {
      kind: proposal.event.kind,
      status: "scheduled",
      attestation,
      where: null,
      concerns: proposal.event.concerns,
      within: null,
    });
    return held.ok ? accept(held.value.id) : foreign(held);
  }
  if ("participant" in proposal) {
    const p = proposal.participant;
    const attestation = documentAttestation(state, p.passage);
    if (attestation === "part_unknown") return refuse("part_unknown");
    const attested = await attestRun(state, ctx, { event: p.event, attestation });
    if (!attested.ok) return foreign(attested);
    const governs = attested.value.attestations.find(
      (one) =>
        "datedFact" in one.by &&
        one.by.datedFact === attestation.datedFact &&
        canonicalJson(one.by.passage as unknown as JsonValue) ===
          canonicalJson(attestation.passage as unknown as JsonValue),
    );
    if (governs === undefined) throw new TypeError("time: an attestation just held is not read back");
    const held = await addParticipantRun(state, ctx, {
      event: attested.value.id,
      entity: p.entity,
      role: p.role,
      attestation: governs.id,
      vote: null,
    });
    return held.ok ? accept(held.value.id) : foreign(held);
  }
  if ("relation" in proposal) {
    const p = proposal.relation;
    const attestation = documentAttestation(state, p.passage);
    if (attestation === "part_unknown") return refuse("part_unknown");
    const held = await relateEventsRun(state, ctx, { from: p.from, to: p.to, kind: p.kind, attestation });
    return held.ok ? accept(held.value.id) : foreign(held);
  }
  return accept(null);
}
