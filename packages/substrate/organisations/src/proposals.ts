// What the assistant proposes in organisations, held apart and labeled as the machine's until a member takes it up: a
// person, a line, or a possible identity match; and the member's act that takes one up, performing what it proposes
// as the member's own, the uptake kept.
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { parseActor, type Row, sql } from "@civicsmith/kernel-store";
import {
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
import { createEntity, type EntityId, type Page } from "@civicsmith/substrate-entities";
import type { CitationRefused, ContactInText, LineId, OrganisationsProposal } from "../contract.ts";
import { hypothesisIn, inTransaction, isMember, seesProject } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import {
  CAPACITIES,
  kindOf,
  LINE_KINDS,
  LINE_ROLES,
  MATCH_FIELDS,
  ORGANISATIONS_FREE_WORDS,
  oneOf,
} from "./declare.ts";
import { basisInUse, citedBy, entityAt, holdLine, isOfNow, judgeLine, type LineCode, refusalOf } from "./lines.ts";
import { aboutField, accept, refuse } from "./outcome.ts";
import { isObject, json, keysAre, memberText, NAME_MAX, passage, text, textOrNull } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { complete, putAside, release, type Taking, takeUp } from "./uptake.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The letters each scale of a grade has. */
const LETTERS: Readonly<Record<string, readonly unknown[]>> = {
  capture: ["A", "B", "C", null],
  connection: ["A", "B", "C", "D", null],
};

/** Whether a value from outside is a grade. */
function isGrade(value: unknown): boolean {
  if (!isObject(value) || typeof value.scale !== "string") return false;
  if (value.scale === "testimony")
    return (
      keysAre(value, ["scale", "letter", "author"]) &&
      value.letter === "D" &&
      typeof value.author === "string" &&
      parseActor(value.author).ok
    );
  return keysAre(value, ["scale", "letter"]) && (LETTERS[value.scale] ?? []).includes(value.letter);
}

/** Whether a value from outside names the fields that a match rests on, each once, and nothing else: what a field says was
 *  read out of documents that the proposal doesn't name, so it is never kept here. */
// canon:96be7r — A possible match is explained field by field, never with a probability
// canon:p80hn5 — A fact from a public document follows that document's visibility
const isMatch = (value: unknown): value is Extract<OrganisationsProposal, { match: unknown }>["match"]["candidate"] =>
  isObject(value) &&
  keysAre(value, ["person", "fields", "earns"]) &&
  isGrade(value.earns) &&
  Array.isArray(value.fields) &&
  new Set(value.fields).size === value.fields.length &&
  value.fields.every((one) => typeof one === "string" && oneOf(MATCH_FIELDS, one));

/** Whether what a proposed line says is of the closed lists; one that its kind needs and that is not said is left to the
 *  member who takes it up. */
// canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
// canon:z4kz1j — Product packages are written in strict TypeScript
const isInLists = ({ kind, role, capacity }: Extract<OrganisationsProposal, { line: unknown }>["line"]): boolean =>
  oneOf(LINE_KINDS, kind) &&
  (role === null || oneOf(LINE_ROLES[kind] ?? [], role)) &&
  (capacity === null || oneOf(CAPACITIES, capacity));

/** Whether a match earns what a member's own word would, whose author is a name that nothing here holds to anybody: from a
 *  machine a text of its own there would be told as if it were none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
const isTestimony = (proposal: OrganisationsProposal): boolean =>
  "match" in proposal && proposal.match.candidate.earns.scale === "testimony";

/** A proposal from outside or as held, judged by what the call may see alone, so one held is still read once a document
 *  it cites is out of use: a person named at a passage the call may see; a line between entities the call
 *  reads, from such a passage; or a match between two records, by the fields it rests on. Of one held, `readAt` is when it
 *  was read, and what no longer stands is as what the call may not see. */
function judged(
  state: OrgState,
  ctx: CallContext,
  value: unknown,
  readAt: Instant | null = null,
): Outcome<OrganisationsProposal, "arguments_malformed" | "entity_refused" | "passage_unknown", OffendingItems> {
  if (!isObject(value) || Object.keys(value).length !== 1) return refuse("arguments_malformed");
  const isSeen = (document: string) =>
    state.sees(ctx, document) && (readAt === null || state.standing()(document, readAt));
  if (isObject(value.person)) {
    const p = value.person;
    const at = passage(p.passage);
    const label = memberText(p.label, NAME_MAX);
    if (!keysAre(p, ["label", "passage"]) || at === null || label === null) return refuse("arguments_malformed");
    if (!isSeen(at.document)) return refuse("passage_unknown");
    return accept({ person: { label, passage: at } });
  }
  if (isObject(value.line)) {
    const p = value.line;
    const at = passage(p.passage);
    if (!keysAre(p, ["kind", "from", "to", "role", "capacity", "passage"]) || at === null)
      return refuse("arguments_malformed");
    for (const end of ["from", "to"] as const)
      if (entityAt(state, ctx, p[end]) === null) return refuse("entity_refused", aboutField(end));
    if (!isSeen(at.document)) return refuse("passage_unknown");
    return accept({
      line: { ...(p as unknown as Extract<OrganisationsProposal, { line: unknown }>["line"]), passage: at },
    });
  }
  if (isObject(value.match)) {
    const p = value.match;
    if (!keysAre(p, ["a", "candidate"]) || !isMatch(p.candidate)) return refuse("arguments_malformed");
    if (entityAt(state, ctx, p.a) === null) return refuse("entity_refused", aboutField("a"));
    if (entityAt(state, ctx, p.candidate.person) === null) return refuse("entity_refused", aboutField("person"));
    return accept(value as unknown as OrganisationsProposal);
  }
  return refuse("arguments_malformed");
}

/** A proposal with the passage it cites as it is held, and whether that was judged by the version its document has now;
 *  or the refusal of one that may not be cited. A match cites none. */
async function citedProposal(
  state: OrgState,
  ctx: CallContext,
  proposal: OrganisationsProposal,
): Promise<
  Outcome<
    { readonly proposal: OrganisationsProposal; readonly isOfNow: () => boolean },
    CitationRefused,
    OffendingItems
  >
> {
  if ("match" in proposal) return accept({ proposal, isOfNow: () => true });
  const cited = await citePassage(state, ctx, "person" in proposal ? proposal.person.passage : proposal.line.passage);
  if (!cited.ok) return cited;
  const { passage, isOfNow } = cited.value;
  return accept({
    proposal:
      "person" in proposal ? { person: { ...proposal.person, passage } } : { line: { ...proposal.line, passage } },
    isOfNow,
  });
}

/** The documents a proposal cites. */
const documentsOf = (proposal: OrganisationsProposal): readonly string[] =>
  "person" in proposal
    ? [proposal.person.passage.document]
    : "line" in proposal
      ? [proposal.line.passage.document]
      : [];

/** What judging a proposal answers where it names something not held, or that the call may not see. */
const UNSEEN: readonly string[] = ["entity_refused", "passage_unknown"];

/** Whether the call may see everything a held proposal names, and that still stands. To a caller who may not, the proposal
 *  is as one not held: neither read nor decided. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function seen(state: OrgState, ctx: CallContext, row: Row): boolean {
  const held = json<OrganisationsProposal>(row.proposal);
  // A decided one that cited what went since holds nothing of what it proposed.
  if (Object.keys(held).length === 0) return false;
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  if (row.project !== null && !seesProject(ctx, text(row.project))) return false;
  const read = judged(state, ctx, held, text(row.made_at) as Instant);
  return read.ok || !UNSEEN.includes(read.code);
}

/** What tells each proposal of one answer to a call: with why it was set aside as the call may be told it, or `null` where
 *  that may not see what it names, or what its machine's words rest on where those are what is proposed. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function toldTo(state: OrgState, ctx: CallContext) {
  const told = proposalsTold(state.work, ctx, ORGANISATIONS_FREE_WORDS);
  return (row: Row): { readonly aside?: SetAside } | null => {
    if (!seen(state, ctx, row)) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const aside = row.aside_by === null ? {} : { aside: asideOf(row) };
    const taken = row.uptake === null ? null : json<Uptake<JsonValue>>(row.uptake);
    return told(made, { proposal: json<JsonValue>(row.proposal), ...aside }, taken);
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
// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
export async function proposeToOrganisationsRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly proposal: WorkProposalId }, "arguments_malformed" | "entity_refused" | CitationRefused> {
  const args = parseProposed<OrganisationsProposal>(given);
  if (!args.ok) return args;
  const read = judged(state, ctx, args.value.proposal);
  if (!read.ok) return read;
  if ("line" in read.value && !isInLists(read.value.line)) return refuse("arguments_malformed");
  if (isMachine(ctx) === 1 && isTestimony(read.value)) return refuse("arguments_malformed");
  const cited = await citedProposal(state, ctx, read.value);
  if (!cited.ok) return cited;
  if (!cited.value.isOfNow()) return proposeToOrganisationsRun(state, ctx, given);
  const { proposal } = cited.value;
  const id = newProposalId(state.work);
  return inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, documentsOf(proposal));
    if (!used.ok) return used;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposal, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${projectOfRun(ctx)}, ${ctx.caller}, ${isMachine(ctx)}, ${state.readAt(...documentsOf(proposal))})`,
    );
    return accept({ proposal: id });
  });
}

/** By whom a proposal was sent, and the project it is held for. */
const madeBy = (row: Row) => ({ by: text(row.proposer), project: textOrNull(row.project) });

/** A page of the proposals not yet decided, or of those set aside, oldest first, each only where the call may see all
 *  it names. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function openOrganisationsProposalsRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<OpenProposal<OrganisationsProposal>>, "arguments_malformed" | "position_malformed"> {
  const args = parseProposalsAsked(given);
  if (!args.ok) return args;
  const { request, after, limit, aside, about } = args.value;
  const told = toldTo(state, ctx);
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || told(row) === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, uptake IS NULL AND aside_by IS NULL) AND seq > ${position} AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
  );
  const items: OpenProposal<OrganisationsProposal>[] = [];
  for (const row of rows) {
    if (!isMadeAbout(state.work, ctx, madeBy(row), about)) continue;
    const one = told(row);
    if (one === null) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: json<OrganisationsProposal>(row.proposal),
      by: text(row.proposer) as OpenProposal<OrganisationsProposal>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...(aside && one.aside !== undefined ? { aside: one.aside } : {}),
      ...(aside && row.uptake !== null
        ? { taken: { by: text(row.taken_by) as SetAside["by"], at: text(row.taken_at) as Instant } }
        : {}),
    });
  }
  return accept({ items, next: null });
}

/** Who set a proposal aside, when and why. */
const asideOf = (row: Row): SetAside => ({
  by: text(row.aside_by) as SetAside["by"],
  at: text(row.aside_at) as Instant,
  reason: textOrNull(row.aside_reason),
});

/** Takes a proposal up as the member's own act, as proposed, edited, or in their own words: a person through
 *  entities' `createEntity`, a line through the checks `recordLine` makes, from the passage proposed and with no date
 *  stated; a match makes nothing, a claim being the member's act with their basis and grade. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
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
  | LineCode
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseAcceptance<OrganisationsProposal>(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  const held = json<OrganisationsProposal>(row.proposal);
  if (toldTo(state, ctx)(row) === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(kindOf(held), args.value.taken);
  // None of organisations' kinds vouches, so `judgeUptake` refusing one would be a defect here.
  if (!uptake.ok) throw new TypeError(`organisations: an uptake was refused (${uptake.code})`);
  const read = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content);
  if (!read.ok) return read;
  const content = read.value;
  const taking = (): Taking => ({
    id: args.value.proposal,
    uptake: uptake.value as unknown as Taking["uptake"],
    at: state.readAt(...documentsOf(content)),
  });
  if ("person" in content) {
    const cited = await citedProposal(state, ctx, content);
    if (!cited.ok) return cited;
    if (!cited.value.isOfNow() || !seen(state, ctx, row)) return acceptOrganisationsProposalRun(state, ctx, given);
    return await registerPerson(state, ctx, content.person, taking());
  }
  if (!("line" in content)) {
    const taken = inTransaction(state, ctx, (tx) => takeUp(tx, ctx, taking(), null));
    return taken.ok ? accept({ made: null }) : taken;
  }
  const p = content.line;
  const basis = { passage: p.passage };
  const cited = await citedBy(state, ctx, basis);
  const line = judgeLine(
    state,
    ctx,
    { ...p, title: null, valid: { valid: { from: null, to: null } } },
    basis,
    ctx.caller,
    cited,
  );
  if ("code" in line) return refusalOf(line);
  const hypothesis = hypothesisIn(state, p);
  if (!hypothesis.ok) return hypothesis;
  if (!isOfNow(cited) || !seen(state, ctx, row)) return acceptOrganisationsProposalRun(state, ctx, given);
  return inTransaction(state, ctx, (tx) => {
    const used = basisInUse(state, ctx, line.basis);
    if (!used.ok) return used;
    const made = holdLine(
      state,
      tx,
      ctx,
      { ...line, from: { entity: line.from }, attribution: null, machine: false },
      ctx.caller,
    );
    const taken = takeUp(tx, ctx, taking(), made);
    return taken.ok ? accept({ made }) : taken;
  });
}

/** Registers a proposed person through entities' `createEntity`, which writes in a transaction of its own that this
 *  one cannot join. So the proposal is marked taken up first: a second acceptance is refused before it could register
 *  the person again, and the uptake is never lost. Where the person is then not registered, the mark is taken back and
 *  the proposal stands as it did, open or set aside. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
async function registerPerson(
  state: OrgState,
  ctx: CallContext,
  { label, passage: cited }: Extract<OrganisationsProposal, { person: unknown }>["person"],
  taking: Taking,
): Promise<
  Outcome<
    { readonly made: EntityId },
    "arguments_malformed" | "text_malformed" | ContactInText | "proposal_unknown" | CitationRefused,
    OffendingItems
  >
> {
  const taken = inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, [cited.document]);
    return used.ok ? takeUp(tx, ctx, taking, null) : used;
  });
  if (!taken.ok) return taken;
  let person: EntityId | null = null;
  try {
    const created = await call(state.ops, ctx, createEntity, { kind: "person", label, aliases: [] });
    if (!created.ok) {
      // Refused as `createEntity` refuses; the kind is fixed, so its kind refusal is a defect here.
      // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
      if (created.code === "kind_unknown") throw new TypeError("organisations: a person is not an entity kind");
      if (created.code === "text_malformed") return refuse(created.code, aboutField("label"));
      return refuse(created.code);
    }
    person = created.value.written.entity;
  } finally {
    if (person === null) inTransaction(state, ctx, (tx) => accept(release(tx, taking)));
  }
  const made = person;
  inTransaction(state, ctx, (tx) => accept(complete(tx, taking, made)));
  return accept({ made });
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: refused as its acceptance is where it is
 *  not held, already decided, or names what the call may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideOrganisationsProposalRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "not_a_member" | "text_malformed" | "proposal_unknown"> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (args.value.reason !== null && beginsWithAddress(args.value.reason))
    return refuse("text_malformed", aboutField("reason"));
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || toldTo(state, ctx)(row) === null) return refuse("proposal_unknown");
  return inTransaction(state, ctx, (tx) => putAside(state, tx, ctx, args.value));
}
