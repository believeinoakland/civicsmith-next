// What the assistant proposes in obligations, held apart and labeled as its own until a member takes it up: an
// obligation or a power read from a document, the clause it names, the passage it was read from and why; and the
// member's act that adopts one as their own, checked as a declaration is, the proposal kept beside it. A source still a
// proposal in the norms is held as such, and taken up as the norm it was adopted as.

import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Row, sql } from "@civicsmith/kernel-store";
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
  uptakeKept,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Page } from "@civicsmith/substrate-entities";
import { type HeldProposal, readProposal } from "@civicsmith/substrate-norm-binding";
import { type NormId, type NormKind, normOf, type ProposalId } from "@civicsmith/substrate-norms";
import { namedIn } from "@civicsmith/substrate-obligation-forms";
import type { ObligationFields, ObligationId, ObligationsProposal, OpenObligationsProposal } from "../contract.ts";
import { holdObligation, judgeForWrite, matterDocument } from "./acts.ts";
import { type Behind, clauseBehind, clauseInText, documentsIn } from "./behind.ts";
import { type CitationCode, judgeCitations, passageKey } from "./citations.ts";
import { kindOf, OBLIGATIONS_FREE_WORDS } from "./declare.ts";
import { addressGiven, type FieldCode, judgeProposed } from "./fields.ts";
import { isSaidStill, madeAt, passagesOf } from "./held.ts";
import { accept, must, refuse } from "./outcome.ts";
import { idText, isObject, json, keysAre, memberReason, memberText, passage, text, textOrNull } from "./shapes.ts";
import { inTransaction, isMember, type ObligationsState, runIn, seesProject } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { field, tells, textTold } from "./told.ts";
import { putAside, type Taken, type Taking, takeUp } from "./uptake.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** What stands in for a source still a proposal in the norms while the rest of the fields are judged: a source that
 *  rests on nothing the call must see. */
const STAND_IN = { kind: "dependency", why: "the norm still proposed" } as const;

/** A source still a proposal in the norms, from outside: the norms proposal, the portion's path, the kind of norm
 *  proposed and the documents of its text; `null` where the source is another kind, or the code. */
async function proposedNorm(
  state: ObligationsState,
  ctx: CallContext,
  source: unknown,
): Promise<
  | {
      readonly proposal: ProposalId;
      readonly path: PortionPath | null;
      readonly kind: NormKind | null;
      readonly documents: readonly string[];
    }
  | null
  | "arguments_malformed"
  | "norm_unknown"
> {
  if (!isObject(source) || source.kind !== "norm_proposal") return null;
  if (!keysAre(source, ["kind", "proposal", "path"]) || idText(source.proposal) === null) return "arguments_malformed";
  const path = source.path === null ? null : parsePortionPath(source.path);
  if (path !== null && !path.ok) return "arguments_malformed";
  const read: Outcome<HeldProposal, string, object> = await call(state.ops, ctx, readProposal, {
    proposal: source.proposal as string,
  });
  if (!read.ok || !("norm" in read.value.proposal)) return "norm_unknown";
  const { kind, text } = read.value.proposal.norm;
  return { proposal: read.value.id, path: path === null ? null : path.path, kind, documents: documentsIn(text) };
}

/** Why something is proposed, from outside: a text; one of nothing only where an AI may give no reason; or `null`. */
const whyIn = (value: unknown, isSilent: boolean): string | null =>
  isSilent && value === "" ? value : memberText(value);

/** A proposal from outside, judged: its fields' shape and what they rest on as the call may see it (a source still a
 *  proposal in the norms as a proposed norm the call may see), the clause it names, the passage it was read from, and
 *  why, which may be a text of nothing where it is an AI's (`isSilent`). */
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
async function judged(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
  isSilent: boolean,
): Promise<
  | ObligationsProposal
  | "arguments_malformed"
  | "passage_unknown"
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown"
  | "stated_day_refused"
> {
  if (!isObject(value) || !keysAre(value, ["fields", "clause", "from", "why"])) return "arguments_malformed";
  const clause = memberText(value.clause);
  const why = whyIn(value.why, isSilent);
  const from = passage(value.from);
  if (clause === null || why === null || from === null) return "arguments_malformed";
  if (!isObject(value.fields)) return "arguments_malformed";
  const pending = await proposedNorm(state, ctx, value.fields.source);
  if (typeof pending === "string") return pending;
  const fields =
    pending === null
      ? judgeProposed(state, ctx, value.fields)
      : judgeProposed(state, ctx, { ...value.fields, source: STAND_IN }, pending.kind);
  if (typeof fields === "string") return fields;
  if (!state.sees(ctx, from.document)) return "passage_unknown";
  const source =
    pending === null
      ? fields.source
      : { kind: "norm_proposal" as const, proposal: pending.proposal, path: pending.path };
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

/** What judging a proposal answers where it names something not held, or that the call may not see. */
const UNSEEN: readonly string[] = ["passage_unknown", "norm_unknown", "clause_unknown", "entity_unknown"];

/** The documents of those. */
const documentsOf = (held: ObligationsProposal): readonly string[] => passagesOf(held).map(({ document }) => document);

/** Whether the call may see everything a held proposal names; and whether each passage it names still says what was read
 *  there, and the text of its clause, or of the norm still proposed, stands. To a caller who may not, the proposal is as
 *  one not held: neither read nor decided; and so to everybody once one of these doesn't. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function seen(state: ObligationsState, ctx: CallContext, row: Row): Promise<boolean> {
  const held = json<ObligationsProposal>(row.proposal);
  // Made in a run over a project, its words may tell of that project, whatever focus they name.
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  if (row.project !== null && !seesProject(ctx, text(row.project))) return false;
  // What a decided one proposed goes with a document it cites that is expunged, or with a file of it that gave way.
  if (!("fields" in held)) return false;
  const read = await judged(state, ctx, held, true);
  const at = text(row.made_at) as Instant;
  if (!isSaidStill(state, row) || !passagesOf(held).every((one) => state.stands(one, at))) return false;
  return typeof read !== "string" || !UNSEEN.includes(read);
}

/** What a held proposal is to a call: `null` where that may not see what it names, or what an AI had read before it
 *  proposed it, since nearly all that is proposed here is in its own words; else as it is held, but that words of an AI's
 *  which it may not be told are left out. Asked of the runs anew for each, since what it names is waited for. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
async function toldOf(
  state: ObligationsState,
  ctx: CallContext,
  row: Row,
): Promise<{ readonly proposal: ObligationsProposal; readonly aside?: SetAside } | null> {
  const taken = row.uptake === null ? null : json<Taken>(row.uptake);
  if (taken?.wordsGone === true || !(await seen(state, ctx, row))) return null;
  const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: madeAt(row) };
  const held = { proposal: json<JsonValue>(row.proposal), ...(row.aside_by === null ? {} : { aside: asideOf(row) }) };
  const one = proposalsTold(state.work, ctx, OBLIGATIONS_FREE_WORDS)(made, held, taken);
  return one === null ? null : { ...one, proposal: one.proposal as unknown as ObligationsProposal };
}

/** A held proposal as the call reads it and takes it up: the project it names as focus only to who may see it, so that
 *  to any other it names none. */
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
// canon:m3nb22 — A count is a disclosure
const asSeen = (ctx: CallContext, held: ObligationsProposal): ObligationsProposal =>
  held.fields.focus === null || seesProject(ctx, held.fields.focus)
    ? held
    : { ...held, fields: { ...held.fields, focus: null } };

/** Whether what the call sends is machine work, as the table keeps it: whatever no member sent in their own session. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const isMachine = (ctx: CallContext): 0 | 1 => (ctx.class === "interface" ? 0 : 1);

/** The project that the assistant's run is over, kept with what it proposes there, since its words may tell of that
 *  project; `null` for a run over none, and for a member's own call. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const projectOfRun = (ctx: CallContext): string | null =>
  ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;

/** Receives a proposal from the route that did the work, and holds it apart under its own new id, labeled as its
 *  proposer's, until a member takes it up. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
export async function proposeRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly proposal: WorkProposalId },
  | "arguments_malformed"
  | "text_malformed"
  | CitationCode
  | "norm_unknown"
  | "clause_unknown"
  | "entity_unknown"
  | "stated_day_refused"
  | "focus_refused"
> {
  const args = parseProposed<ObligationsProposal>(given);
  if (!args.ok) return args;
  const proposal = await judged(state, ctx, args.value.proposal, isMachine(ctx) === 1);
  if (typeof proposal === "string") return refuse(proposal);
  const gaveWay = state.filesOf(documentsOf(proposal));
  if (isMachine(ctx) === 0) {
    if (memberReason(proposal.why) === null) return refuse("text_malformed", textTold("reason", proposal.why));
    const address = addressGiven(proposal.fields, null);
    if (address !== null) return address;
  }
  const fields = proposal.fields as ObligationFields;
  if (fields.focus !== null && !state.joined(ctx, fields.focus)) return refuse("focus_refused");
  const cited = await judgeCitations(state, ctx, [...namedIn(fields).passages, proposal.from], matterDocument(fields));
  if (!cited.ok) return cited;
  const pending = await proposedNorm(state, ctx, fields.source);
  if (typeof pending === "string") return refuse(pending);
  // Asked again now that nothing more is waited for: a document expunged meanwhile would else be cited by a row that
  // nothing asks of again.
  const standing =
    pending === null
      ? judgeProposed(state, ctx, fields)
      : judgeProposed(state, ctx, { ...fields, source: STAND_IN }, pending.kind);
  if (typeof standing === "string") return refuse(standing);
  if (!state.sees(ctx, proposal.from.document)) return refuse("passage_unknown");
  // The same place may hold other words since it was judged.
  if (gaveWay()) return proposeRun(state, ctx, given);
  const documents = pending === null ? clauseBehind(state, ctx, fields.source) : pending.documents;
  const behind: readonly Behind[] = documents.map((document) => ({ version: 1, document, by: "source" }));
  const id = newProposalId(state.work);
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposal, undetermined, project, proposer, machine, made_at, behind) VALUES (${id}, ${args.value.request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${canonicalJson(cited.value as unknown as JsonValue)}, ${projectOfRun(ctx)}, ${ctx.caller}, ${isMachine(ctx)}, ${state.nowOf([...documentsOf(proposal), ...documents])}, ${canonicalJson(behind as unknown as JsonValue)})`,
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
export async function openObligationsProposalsRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<OpenObligationsProposal>, "arguments_malformed" | "position_malformed"> {
  const args = parseProposalsAsked(given);
  if (!args.ok) return args;
  const { request, after, limit, aside, about } = args.value;
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || (await toldOf(state, ctx, row)) === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, uptake IS NULL AND aside_by IS NULL) AND seq > ${position} AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
  );
  const items: OpenObligationsProposal[] = [];
  for (const row of rows) {
    if (!isMadeAbout(state.work, ctx, madeBy(row), about)) continue;
    const told = await toldOf(state, ctx, row);
    if (told === null) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: asSeen(ctx, told.proposal),
      passagesUndetermined: json<OpenObligationsProposal["passagesUndetermined"]>(row.undetermined),
      by: text(row.proposer) as OpenProposal<ObligationsProposal>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...(aside && told.aside !== undefined ? { aside: told.aside } : {}),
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

/** Takes a proposal up as the member's own adoption, as proposed, edited or in their own words, checked as a
 *  declaration is checked, the proposal and how it was taken up kept beside the obligation. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:843ch5 — Who does what with obligations: the member, the system and the assistant
export async function acceptRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligation: ObligationId; readonly removed: readonly RemovedNote[] },
  FieldCode | CitationCode | "not_a_member" | "proposal_unknown"
> {
  const args = parseAcceptance<ObligationsProposal>(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const id = args.value.proposal;
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  // What is taken up is what the member was told.
  const held = (await toldOf(state, ctx, row))?.proposal;
  if (held === undefined) return refuse("proposal_unknown");
  // Neither kind vouches, so every uptake is taken.
  const uptake = must(judgeUptake(kindOf(held), args.value.taken), "an uptake");
  const taken: unknown = uptake.uptake === "as_proposed" ? asSeen(ctx, held) : uptake.content;
  if (!isObject(taken) || !keysAre(taken, ["fields", "clause", "from", "why"])) return refuse("arguments_malformed");
  const content = await adoptedSource(state, ctx, taken);
  if (typeof content === "string") return refuse(content);
  const clause = memberText(content.clause);
  if (clause === null) return refuse("text_malformed", textTold("clause_named", content.clause));
  const at = passage(content.from);
  const why = whyIn(content.why, held.why === "");
  if (at === null || why === null) return refuse("arguments_malformed");
  // Why it was proposed is the proposer's; what a member wrote in its place is a reason of their own, kept with how they
  // took it up.
  if (why !== held.why && memberReason(why) === null) return refuse("text_malformed", textTold("reason", why));
  if (!state.sees(ctx, at.document)) return refuse("passage_unknown");
  const gaveWay = state.filesOf([...documentsOf(held), ...documentsIn(json(row.behind ?? "[]")), at.document]);
  const read = await judgeCitations(state, ctx, [at]);
  if (!read.ok) return read;
  const fields = await judgeForWrite(state, ctx, content.fields, [clause], null, held.fields);
  if (!fields.ok) return fields;
  // The passage it was read from is one the adoption rests on, so where the record cannot place it the first version
  // says so with the rest.
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  const unplaced = [...fields.value.passagesUndetermined, ...read.value];
  const passagesUndetermined = [...new Map(unplaced.map((one) => [passageKey(one.passage), one])).values()];
  const adopted = { ...fields.value, passagesUndetermined };
  const proposed = json<ObligationsProposal>(row.proposal);
  const from = { id, by: text(row.proposer), machine: Number(row.machine) === 1, why: proposed.why || null };
  const named = { clause, inText: await clauseInText(state, ctx, fields.value.fields, clause) };
  // The proposal, or what was taken up in its place, may have been read in a file that gave way since.
  if (gaveWay() || fields.value.gaveWay()) return acceptRun(state, ctx, given);
  const kept = uptakeKept<JsonValue>(
    json(row.proposal),
    held as unknown as JsonValue,
    uptake as unknown as Uptake<JsonValue>,
  );
  const taking: Taking = { id, uptake: kept };
  return inTransaction(state, ctx, (tx) => {
    if (!state.sees(ctx, at.document)) return refuse("passage_unknown");
    const held = holdObligation(state, tx, ctx, adopted, named, from);
    if (!held.ok) return held;
    const obligation = held.value;
    // Refused where another acceptance took the proposal up while this one was judged, the obligation undone with it.
    const taken = takeUp(state, tx, ctx, taking, obligation);
    return taken.ok ? accept({ obligation, removed: adopted.removed }) : taken;
  });
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: refused as its acceptance is where it is
 *  not held, already decided, or names what the call may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideObligationsProposalRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "text_malformed" | "not_a_member" | "proposal_unknown"> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  // The reason's length is `kernel/work`'s to judge, whose parser counts it by code points.
  if (args.value.reason !== null && beginsWithAddress(args.value.reason))
    return refuse("text_malformed", tells(field("reason")));
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || (await toldOf(state, ctx, row)) === null) return refuse("proposal_unknown");
  return inTransaction(state, ctx, (tx) => putAside(state, tx, ctx, args.value));
}
