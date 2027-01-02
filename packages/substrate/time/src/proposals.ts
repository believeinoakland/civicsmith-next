// What the assistant proposes in time, held apart and labeled as the machine's until a member takes it up; and the
// member's act that takes one up, performing what it proposes as the member's own, the uptake kept.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type FreeWords,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalSetAside,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposalsTold,
  type SetAside,
  type Uptake,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { CitationRefused, CitedPassage, Page, Unchecked } from "@civicsmith/substrate-entities";
import type { CascadeReach, DatedFactId, ParticipantId, TimeProposal } from "../contract.ts";
import { NOTHING_MOVED } from "./cascade.ts";
import { mayCite } from "./citing.ts";
import { daysInText, type Given, holdFacts } from "./dated-facts.ts";
import { readDate } from "./dates.ts";
import { DATED_FACT_KINDS, RELATION_KINDS, TIME_WORK_KIND } from "./declare.ts";
import { attestParticipant, holdEventNow, inTransaction, relateEventsNow } from "./event-acts.ts";
import {
  entityHeld,
  eventIdOf,
  givenAttestation,
  hypothesisFence,
  isEventKind,
  isMember,
  isRole,
  seenStanding,
} from "./events.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  heldBound,
  isObject,
  json,
  keysAre,
  LIST_MAX,
  passage,
  TAKEN_UP,
  text,
  textOrNull,
  uncheckedAt,
  uncheckedOf,
} from "./shapes.ts";
import { runIn, seesProject, type TimeState } from "./state.ts";
import { DATED_FACT, PROPOSAL } from "./tables.ts";
import { putAside, type Taking, takeUp } from "./uptake.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

type Judged = "arguments_malformed" | "event_unknown" | "entity_unknown" | "passage_unknown" | "date_malformed";

/** A proposal from outside, judged: of one of the five shapes, every event, entity and passage it names held and
 *  seen. */
function judged(state: TimeState, ctx: CallContext, value: unknown): TimeProposal | Judged {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  const seen = (at: unknown): CitedPassage | "arguments_malformed" | "passage_unknown" => {
    const cited = passage(at);
    if (cited === null) return "arguments_malformed";
    return state.captured(ctx, cited.document) ? cited : "passage_unknown";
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

/** The passage a proposal cites, or `null` for a deadline, which cites none. */
function passageOf(proposal: TimeProposal): CitedPassage | null {
  if ("datedFact" in proposal) return proposal.datedFact.passage;
  if ("event" in proposal) return proposal.event.passage;
  if ("participant" in proposal) return proposal.participant.passage;
  return "relation" in proposal ? proposal.relation.passage : null;
}

/** What judging a proposal answers where it names something not held, or that the call may not see. */
const UNSEEN: readonly string[] = ["event_unknown", "entity_unknown", "passage_unknown"];

/** Whether the call may see everything a held proposal names, and the file it was read in still stands. To a caller who
 *  may not, the proposal is as one not held: neither read nor decided. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function seen(state: TimeState, ctx: CallContext, row: Row): boolean {
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  if (row.project !== null && !seesProject(ctx, text(row.project))) return false;
  const held = json<TimeProposal | null>(row.proposal);
  // A decided one that cited what went since holds nothing of what it proposed.
  if (held === null) return false;
  const read = judged(state, ctx, held);
  if (typeof read === "string") return !UNSEEN.includes(read);
  const cited = passageOf(read);
  return cited === null || !state.wentBefore(cited.document, row.made_at);
}

/** What is proposed in time has no words of the machine's own. */
const NO_WORDS: FreeWords = { whole: [], beside: [] };
/** That a member took one up, in whichever words. */
const TAKEN: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** What is told of each held proposal of one answer beside the proposal itself: how it was set aside, or `null` where it
 *  isn't there for the call. It is where the call may see what the proposal names, and of a machine's that no member took
 *  up only where nothing is kept from it that the run had read, or it set that aside. Why another did is told only where
 *  nothing is kept. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function toldTo(state: TimeState, ctx: CallContext): (row: Row) => { readonly aside: SetAside | null } | null {
  const told = proposalsTold(state.work, ctx, NO_WORDS);
  return (row) => {
    if (!seen(state, ctx, row)) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const aside = row.aside_by === null ? null : (asideOf(row).aside ?? null);
    return told(made, { proposal: null, aside }, row.uptake === null ? null : TAKEN);
  };
}

/** The project that the assistant's run is over, kept with what it proposes there, since its words may tell of that
 *  project; `null` for a run over none, and for a member's own call. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const projectOfRun = (ctx: CallContext): string | null =>
  ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;

/** Whether what the call sends is machine work, as the table keeps it: whatever no member sent in their own session. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const isMachine = (ctx: CallContext): 0 | 1 => (ctx.class === "interface" ? 0 : 1);

/** Receives a proposal from the route that did the work, and holds it apart under its own new id, labeled as the
 *  proposer's, until a member takes it up. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export async function proposeToTimeRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly proposal: WorkProposalId } & Unchecked,
  "arguments_malformed" | "event_unknown" | "entity_unknown" | "passage_unknown" | CitationRefused
> {
  const args = parseProposed<TimeProposal>(given);
  if (!args.ok) return args;
  const proposal = judged(state, ctx, args.value.proposal);
  if (proposal === "date_malformed") return refuse("arguments_malformed");
  if (typeof proposal === "string") return refuse(proposal);
  const cited = await mayCite(state, ctx, [passageOf(proposal)]);
  if (!cited.ok) return cited;
  if (!cited.value.isOfNow()) return proposeToTimeRun(state, ctx, given);
  const unchecked = cited.value.bounds[0] ?? null;
  const id = newProposalId(state.work);
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposal, project, proposer, machine, unchecked, made_at) VALUES (${id}, ${args.value.request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${projectOfRun(ctx)}, ${ctx.caller}, ${isMachine(ctx)}, ${heldBound(unchecked)}, ${state.readAt(passageOf(proposal)?.document ?? null)})`,
    );
    return accept({ proposal: id, ...uncheckedAt(unchecked) });
  });
}

/** The attestation a passage of a captured document gives, through the document's dated fact, never as testimony: the
 *  fact drawn from that very passage (the passage then not repeated), else the document's one dated fact with the
 *  passage stating the happening; `part_unknown` where the document holds none, or several and none
 *  from the passage, so the member names the one by holding the event themselves. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
function documentAttestation(
  state: TimeState,
  at: CitedPassage,
): { readonly datedFact: string; readonly passage: CitedPassage | null } | "part_unknown" {
  const facts = state.standing(
    state.rows(
      sql`SELECT id, document, passage, made_at FROM ${DATED_FACT} WHERE document = ${at.document} ORDER BY write_order`,
    ),
  );
  const cited = canonicalJson(at as unknown as JsonValue);
  const exact = facts.find((fact) => fact.passage === cited);
  if (exact !== undefined) return { datedFact: text(exact.id), passage: null };
  const [only] = facts;
  return facts.length === 1 && only !== undefined ? { datedFact: text(only.id), passage: at } : "part_unknown";
}

/** By whom a proposal was sent, and the project it is held for. */
const madeBy = (row: Row) => ({ by: text(row.proposer), project: textOrNull(row.project) });

/** A page of the proposals not yet decided, or of those set aside, oldest first, each only where it is there for the
 *  call. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function openTimeProposalsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<OpenProposal<TimeProposal> & Unchecked>, "arguments_malformed" | "position_malformed"> {
  const args = parseProposalsAsked(given);
  if (!args.ok) return args;
  const { request, after, limit, aside, about } = args.value;
  const tells = toldTo(state, ctx);
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || tells(row) === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, uptake IS NULL AND aside_by IS NULL) AND seq > ${position} AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
  );
  const items: (OpenProposal<TimeProposal> & Unchecked)[] = [];
  for (const row of rows) {
    if (!isMadeAbout(state.work, ctx, madeBy(row), about)) continue;
    const held = json<TimeProposal>(row.proposal);
    const told = tells(row);
    if (told === null) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: held,
      by: text(row.proposer) as OpenProposal<TimeProposal>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...uncheckedOf(row),
      ...(told.aside === null || !aside ? {} : { ...asideOf(row), aside: told.aside }),
    });
  }
  return accept({ items, next: null });
}

/** What became of a proposal that was set aside: who did it, when and why, and who took it up since, where somebody
 *  did. */
const asideOf = (row: Row): Pick<OpenProposal<TimeProposal>, "aside" | "taken"> => ({
  aside: {
    by: text(row.aside_by) as SetAside["by"],
    at: text(row.aside_at) as Instant,
    reason: textOrNull(row.aside_reason),
  },
  ...(row.uptake === null
    ? {}
    : { taken: { by: text(row.taken_by) as SetAside["by"], at: text(row.taken_at) as Instant } }),
});

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words, and performs what
 *  it proposes; the uptake is kept with what it made, in the act's own transaction. The passage it cites is judged
 *  again first, since its document may have been withdrawn since it was proposed; the proposal is read once that is
 *  answered, and nothing waits between reading it undecided and the transaction. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
export async function acceptTimeProposalRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly made: Id<string> | ParticipantId | DatedFactId | null; readonly cascade: CascadeReach },
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "entity_unknown"
  | "passage_unknown"
  | "date_malformed"
  | "hypothesis_cited"
  | "part_unknown"
  | "proposal_unknown"
  | CitationRefused
  | ForeignCode
> {
  const args = parseAcceptance<TimeProposal>(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const read = () => {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
    if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
    const held = json<TimeProposal>(row.proposal);
    if (toldTo(state, ctx)(row) === null) return refuse("proposal_unknown");
    const uptake = judgeUptake(TIME_WORK_KIND, args.value.taken);
    if (!uptake.ok) return refuse(uptake.code as ForeignCode);
    const content = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content);
    return typeof content === "string" ? refuse(content) : accept({ content, uptake });
  };
  const first = read();
  if (!first.ok) return first;
  const cited = await mayCite(state, ctx, [passageOf(first.value.content)]);
  if (!cited.ok) return cited;
  const { content: before } = first.value;
  const dated = "datedFact" in before ? before.datedFact : null;
  const [inText = null] =
    dated === null ? [] : await daysInText(state, ctx, [{ passage: dated.passage, value: dated.value as DateTime }]);
  if (!cited.value.isOfNow()) return acceptTimeProposalRun(state, ctx, given);
  const now = read();
  if (!now.ok) return now;
  const { content, uptake } = now.value;
  const taking: Taking = { id: args.value.proposal, uptake: uptake.value as unknown as Taking["uptake"] };
  return perform(state, ctx, content, { unchecked: cited.value.bounds[0] ?? null, inText }, taking);
}

/** What an act that moves no event's date made, by its id. */
const madeStill = (id: string | null) => accept({ made: id as Id<string> | null, cascade: NOTHING_MOVED });

/** Performs what a proposal proposes as the member's act, answering the id of what it made (`null` for a deadline,
 *  which its owner adopts) and what the cascade reached where it moved an event's date, the proposal marked taken up
 *  in the act's transaction; a dated fact is held as asked for by the proposal. */
function perform(
  state: TimeState,
  ctx: CallContext,
  proposal: TimeProposal,
  { unchecked, inText }: Pick<Given, "unchecked" | "inText">,
  taking: Taking,
): Outcome<
  { readonly made: Id<string> | ParticipantId | null; readonly cascade: CascadeReach },
  ForeignCode | "hypothesis_cited" | "part_unknown"
> {
  const foreign = (outcome: { readonly ok: false; readonly code: string }) =>
    refuse(outcome.code === "hypothesis_cited" ? "hypothesis_cited" : (outcome.code as ForeignCode));
  if ("datedFact" in proposal) {
    const fact = proposal.datedFact;
    const given: Given = {
      passage: fact.passage,
      kind: fact.kind,
      value: fact.value as never,
      method: TAKEN_UP,
      grade: { scale: "capture", letter: null },
      unchecked,
      inText,
    };
    return inTransaction(state, ctx, (tx) => {
      const asked = { as: "proposal", id: taking.id } as const;
      const [id = null] = holdFacts(state, tx, ctx, fact.passage.document, asked, [given]);
      must(takeUp(state, tx, ctx, taking, id), "a proposal's uptake");
      return madeStill(id);
    });
  }
  if ("event" in proposal) {
    const attestation = documentAttestation(state, proposal.event.passage);
    if (attestation === "part_unknown") return refuse("part_unknown");
    const held = holdEventNow(
      state,
      ctx,
      {
        kind: proposal.event.kind,
        status: "scheduled",
        attestation,
        where: null,
        concerns: proposal.event.concerns,
        within: null,
      },
      attestation.passage === null ? null : unchecked,
      taking,
    );
    return held.ok ? madeStill(held.value.id) : foreign(held);
  }
  if ("participant" in proposal) {
    const p = proposal.participant;
    const attestation = documentAttestation(state, p.passage);
    if (attestation === "part_unknown") return refuse("part_unknown");
    const given = givenAttestation(state, ctx, attestation);
    if (typeof given === "string") return foreign(refuse(given));
    const fence = hypothesisFence(state, [p.passage.document]);
    if (fence !== null) return foreign(fence);
    const event = seenStanding(state, ctx, p.event);
    if (event === null) throw new TypeError("time: a judged event is not read back");
    const part = { event, entity: p.entity, role: p.role };
    return accept(attestParticipant(state, ctx, part, given, given.passage === null ? null : unchecked, taking));
  }
  if ("relation" in proposal) {
    const p = proposal.relation;
    const attestation = documentAttestation(state, p.passage);
    if (attestation === "part_unknown") return refuse("part_unknown");
    const asked = { from: p.from, to: p.to, kind: p.kind, attestation };
    const held = relateEventsNow(state, ctx, asked, attestation.passage === null ? null : unchecked, taking);
    return held.ok ? madeStill(held.value.id) : foreign(held);
  }
  must(
    inTransaction(state, ctx, (tx) => {
      must(takeUp(state, tx, ctx, taking, null), "a proposal's uptake");
      return accept(true);
    }),
    "a proposal's uptake",
  );
  return madeStill(null);
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: refused as its acceptance is where it is
 *  not held, already decided, or names what the call may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideTimeProposalRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "not_a_member" | "text_malformed" | "proposal_unknown"> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (args.value.reason !== null && beginsWithAddress(args.value.reason)) return refuse("text_malformed");
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || toldTo(state, ctx)(row) === null) return refuse("proposal_unknown");
  return inTransaction(state, ctx, (tx) => putAside(state, tx, ctx, args.value));
}
