// What the assistant proposes in money, held apart and labeled as the machine's until a member takes it up: a fact read
// from a passage, or a fact's inclusion in a trail; and the member's act that takes one up, performing what it proposes
// as the member's own, the uptake kept.
import { parseFigure } from "@civicsmith/found-calc";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalSetAside,
  parseProposed,
  parseSettingAside,
  proposalsTold,
  type SetAside,
  type Uptake,
  uptakeKept,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { CitedPassage, Page } from "@civicsmith/substrate-entities";
import type {
  CitationRefused,
  ContactInText,
  FactStanding,
  MoneyFactId,
  MoneyProposal,
  MoneySetId,
} from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import {
  BASES,
  MONEY_FREE_WORDS,
  MONEY_KINDS,
  MONEY_WORK_KINDS,
  oneOf,
  PHASES,
  parseAcceptMoneyProposal,
  parseOpen,
  STAGES,
} from "./declare.ts";
import { seenRow } from "./facts.ts";
import { foundInText } from "./in-text.ts";
import {
  holdFact,
  type Judging,
  judgeProposed,
  type ProposedCode,
  readFigure,
  readProposed,
  refused,
} from "./judge.ts";
import { areWordsKept, digitsOf, standingTold } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { readPeriod } from "./period.ts";
import { decidedSince, holdAct, isToldOf, latestActs, seenThen, setRow } from "./sets.ts";
import { isObject, json, keysAre, memberReason, memberText, NAME_MAX, passage, text, textOrNull } from "./shapes.ts";
import { standingDocument, standingInUse } from "./standing.ts";
import { type MoneyState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { field, tells, textTold } from "./told.ts";
import { putAside, type Taking, takeUp } from "./uptake.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

type ProposedFact = Extract<MoneyProposal, { readonly fact: unknown }>["fact"];

/** A proposed fact's standing by its shape alone, with the passage its words stand in: one of the four with the source's
 *  words and their passage, or undetermined, since the source says nothing or nobody looked; or `null` for anything
 *  else. */
function standingProposed(value: unknown): { readonly as: FactStanding; readonly passage: CitedPassage | null } | null {
  if (!isObject(value)) return null;
  if (value.standing === "undetermined") {
    const { why } = value;
    if (!keysAre(value, ["standing", "why"]) || (why !== "not_stated" && why !== "not_read")) return null;
    return { as: { standing: "undetermined", why }, passage: null };
  }
  if (!keysAre(value, ["standing", "words", "passage"])) return null;
  const at = passage(value.passage);
  return at === null ? null : { as: value as unknown as FactStanding, passage: at };
}

/** A proposal as held. One made before a proposed fact stated its standing says that nobody has looked. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function heldIn(row: Row): MoneyProposal {
  const held = json<MoneyProposal>(row.proposal);
  if (!("fact" in held) || "standing" in held.fact) return held;
  return { fact: { ...(held.fact as ProposedFact), standing: { standing: "undetermined", why: "not_read" } } };
}

/** A proposal from outside or as held, judged by what the call may see alone, so one held is still read once a document
 *  it cites is out of use: a fact whose passage the call may see, or an inclusion of a fact the call may see
 *  in a held trail, with the reason proposed for it, or with none where that `mayBeSilent`. Of one held, `readAt` is when
 *  it was read, and what no longer stands is as what the call may not see. */
function judged(
  state: MoneyState,
  ctx: CallContext,
  value: unknown,
  mayBeSilent: boolean,
  readAt: Instant | null = null,
): Judging<MoneyProposal, "arguments_malformed" | "passage_unknown" | "set_unknown" | "fact_unknown"> {
  if (!isObject(value) || Object.keys(value).length !== 1) return refuse("arguments_malformed");
  const stands = state.standing();
  const isSeen = (document: string) => state.sees(ctx, document) && (readAt === null || stands(document, readAt));
  if (isObject(value.fact)) {
    const p = value.fact;
    if (!keysAre(p, ["figure", "kind", "phase", "stage", "basis", "period", "standing", "passage"]))
      return refuse("arguments_malformed");
    const at = passage(p.passage);
    if (at === null || typeof p.figure !== "string" || !isObject(p.period)) return refuse("arguments_malformed");
    const standing = standingProposed(p.standing);
    if (standing === null) return refuse("arguments_malformed");
    if (!isSeen(at.document)) return refuse("passage_unknown");
    if (standing.passage !== null && !isSeen(standing.passage.document))
      return refuse("passage_unknown", tells(field("standing_passage")));
    return {
      fact: { ...(p as unknown as ProposedFact), standing: standing.as, passage: at },
    };
  }
  if (isObject(value.inclusion)) {
    const p = value.inclusion;
    if (!keysAre(p, ["set", "fact", "reason"])) return refuse("arguments_malformed");
    const reason = mayBeSilent && p.reason === "" ? "" : memberText(p.reason);
    if (reason === null) return refuse("arguments_malformed");
    const set = setRow(state, ctx, p.set);
    if (set === null) return refuse("set_unknown");
    if (set.purpose !== "trail") return refuse("arguments_malformed");
    const fact = seenRow(state, ctx, p.fact);
    if (fact === null) return refuse("fact_unknown");
    return { inclusion: { set: text(set.id) as MoneySetId, fact: text(fact.id) as MoneyFactId, reason } };
  }
  return refuse("arguments_malformed");
}

/** Whether an inclusion's reason, given by a member, begins with a web address: it is kept with the proposal or its
 *  uptake, and nothing can cut it later. One that the proposal taken up holds already is its proposer's, and is taken. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
const addressed = (given: MoneyProposal, held: MoneyProposal | null): boolean =>
  "inclusion" in given &&
  beginsWithAddress(given.inclusion.reason) &&
  !(held !== null && "inclusion" in held && held.inclusion.reason === given.inclusion.reason);

/** What judging a proposal answers where it names something not held, or that the call may not see. */
const UNSEEN: readonly string[] = ["passage_unknown", "set_unknown", "fact_unknown"];

/** Whether the call may see everything a held proposal names, and the project whose run it was made in, and that still
 *  stands. To a caller who may not, the proposal is as one not held: neither read nor decided. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function seen(state: MoneyState, ctx: CallContext, row: Row, held = heldIn(row)): boolean {
  // A decided one that cited what went since holds nothing of what it proposed.
  if (Object.keys(held).length === 0 || !isToldOf(ctx, row)) return false;
  const read = judged(state, ctx, held, true, text(row.made_at) as Instant);
  return !refused(read) || !UNSEEN.includes(read.code);
}

/** Whether what the call sends is machine work, as the table keeps it: whatever no member sent in their own session. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const isMachine = (ctx: CallContext): 0 | 1 => (ctx.class === "interface" ? 0 : 1);

/** The project that the assistant's run is over, kept with what it proposes there, since its words may tell of that
 *  project; `null` for a run over none, and for a member's own call. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const projectOfRun = (ctx: CallContext): string | null =>
  ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;

/** Why a proposed fact's amount is none, or `null` where it is one: a figure that reads, each axis of its closed list, and
 *  a period. Any other text there would be the machine's own words, told as if they were none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function amountRefused(
  state: MoneyState,
  ctx: CallContext,
  { figure, kind, phase, stage, basis, period }: ProposedFact,
) {
  const parts = [
    ["figure", figure.length <= NAME_MAX && parseFigure(figure).ok],
    ["kind", oneOf(MONEY_KINDS, kind)],
    ["phase", oneOf(PHASES, phase)],
    ["stage", stage === null || oneOf(STAGES, stage)],
    ["basis", oneOf(BASES, basis)],
  ] as const;
  const wrong = parts.find(([, isOne]) => !isOne)?.[0] ?? null;
  if (wrong !== null) return refuse("arguments_malformed", tells(field(wrong)));
  const read = readPeriod(state, ctx, period);
  return refused(read) ? refuse("arguments_malformed", tells(field("period"), ...(read.facts ?? []))) : null;
}

/** What tells each proposal of one answer to a call: `null` where that may not see what it names, or what its machine's
 *  words rest on where those are what is proposed; else as `proposalsTold` tells it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function toldTo(state: MoneyState, ctx: CallContext) {
  const told = proposalsTold(state.work, ctx, MONEY_FREE_WORDS);
  return (row: Row): { readonly proposal: MoneyProposal; readonly aside?: SetAside } | null => {
    const held = heldIn(row);
    if (!seen(state, ctx, row, held)) return null;
    if ("inclusion" in held && !seenThen(state, ctx, held.inclusion.fact, row.made_at)) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const taken = row.uptake === null ? null : json<Uptake<JsonValue>>(row.uptake);
    const aside = row.aside_by === null ? null : asideOf(row);
    const one = told(made, { proposal: held as unknown as JsonValue, ...(aside && { aside }) }, taken);
    return one === null ? null : { ...one, proposal: one.proposal as unknown as MoneyProposal };
  };
}

/** The project of the trail that an inclusion is for; `null` where that is of none, and for a proposed fact. */
const projectOfTrail = (state: MoneyState, ctx: CallContext, proposed: MoneyProposal): string | null =>
  "inclusion" in proposed ? textOrNull(setRow(state, ctx, proposed.inclusion.set)?.focus ?? null) : null;

/** Whether the caller may decide what is proposed: any proposed fact, and an inclusion where they take part in the project
 *  of its trail, if it is of one. */
// canon:9vkpjy — Every act on a project checks the actor's own position
const mayDecide = (state: MoneyState, ctx: CallContext, proposed: MoneyProposal): boolean =>
  state.takesPart(ctx, projectOfTrail(state, ctx, proposed));

/** Receives a proposal from the route that did the work, and holds it apart under its own new id, labeled as the
 *  proposer's, until a member takes it up. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:g27nkw — The machine may propose trail inclusions, labeled
export async function proposeToMoneyRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly proposal: WorkProposalId },
  "arguments_malformed" | "text_malformed" | ContactInText | CitationRefused | "set_unknown" | "fact_unknown"
> {
  const args = parseProposed<MoneyProposal>(given);
  if (!args.ok) return args;
  let proposal = judged(state, ctx, args.value.proposal, isMachine(ctx) === 1);
  if (refused(proposal)) return proposal;
  if (ctx.class === "interface" && addressed(proposal, null)) return refuse("text_malformed", tells(field("reason")));
  if ("fact" in proposal) {
    const wrong = isMachine(ctx) === 1 ? amountRefused(state, ctx, proposal.fact) : null;
    if (wrong !== null) return wrong;
    const cited = await citePassage(state, ctx, proposal.fact.passage);
    if (!cited.ok) return cited;
    const standing = await readProposed(state, ctx, proposal.fact.standing, isMachine(ctx) === 1);
    if (refused(standing))
      // This op states no code of its own for a standing's name or its words.
      return standing.code === "vocabulary_unknown" || standing.code === "text_malformed"
        ? refuse("arguments_malformed", { facts: standing.facts ?? [] })
        : { ...standing, code: standing.code };
    if (!cited.value.isOfNow() || !standing.isOfNow()) return proposeToMoneyRun(state, ctx, given);
    proposal = { fact: { ...proposal.fact, standing: standing.standing, passage: cited.value.passage } };
  }
  const id = newProposalId(state.work);
  const set = "inclusion" in proposal ? proposal.inclusion.set : null;
  const fact = "inclusion" in proposal ? proposal.inclusion.fact : null;
  const cites = "fact" in proposal ? [proposal.fact.passage.document] : [];
  const standing = "fact" in proposal ? proposal.fact.standing : null;
  return inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, cites);
    if (!used.ok) return used;
    const said = standingInUse(state, ctx, standing);
    if (!said.ok) return said;
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposal, money_set, fact, project, proposer, machine, made_at) VALUES (${id}, ${args.value.request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${set}, ${fact}, ${projectOfRun(ctx)}, ${ctx.caller}, ${isMachine(ctx)}, ${state.readAt(...cites, standingDocument(standing))})`,
    );
    return accept({ proposal: id });
  });
}

/** A proposal as a call is told it: the text of its figure, and the words of its standing, only where they are not kept
 *  from the call. */
function proposalTold(state: MoneyState, ctx: CallContext, proposal: MoneyProposal): MoneyProposal {
  if (!("fact" in proposal)) return proposal;
  const { fact } = proposal;
  const standing = standingTold(state, ctx, fact.standing, () => areWordsKept(state, ctx, () => fact.passage));
  if (!areWordsKept(state, ctx, () => fact.passage)) return { fact: { ...fact, standing } };
  const read = readFigure(fact.figure);
  const figure = refused(read) ? "" : digitsOf(read, read.currency);
  return { fact: { ...fact, figure, standing, membersOnly: true } };
}

/** By whom a proposal was sent, and the project it is held for. */
const madeBy = (row: Row) => ({ by: text(row.proposer), project: textOrNull(row.project) });

/** A page of the proposals not yet decided, or of those set aside, oldest first, each only where the call may see all
 *  it names. A proposed fact is of no trail, so `of` finds inclusions alone. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function openMoneyProposalsRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<OpenProposal<MoneyProposal>>, "arguments_malformed" | "position_malformed"> {
  const args = parseOpen(given);
  if (!args.ok) return args;
  const { request, after, limit, aside, about, of } = args.value;
  const told = toldTo(state, ctx);
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    if (row === undefined || told(row) === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, uptake IS NULL AND aside_by IS NULL) AND seq > ${position} AND (${request} IS NULL OR request = ${request}) AND (${of} IS NULL OR money_set = ${of}) ORDER BY seq`,
  );
  const items: OpenProposal<MoneyProposal>[] = [];
  for (const row of rows) {
    if (!isMadeAbout(state.work, ctx, madeBy(row), about)) continue;
    const one = told(row);
    if (one === null) continue;
    const { proposal: held } = one;
    if (!aside && "inclusion" in held && decidedSince(latestActs(state, ctx, held.inclusion.set), row)) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: proposalTold(state, ctx, held),
      by: text(row.proposer) as OpenProposal<MoneyProposal>["by"],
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

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words: a fact through the
 *  checks `recordFact` makes, read by a machine and marked so; an inclusion through `actInSet`'s; the act and
 *  the uptake in one transaction. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
export async function acceptMoneyProposalRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly made: MoneyFactId | null },
  | ProposedCode
  | "not_a_member"
  | "proposal_unknown"
  | "own_words_required"
  | "fact_unknown"
  | "set_unknown"
  | "focus_refused"
  | "act_standing"
> {
  const args = parseAcceptMoneyProposal(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  // What is taken up is what the member was told.
  const held = toldTo(state, ctx)(row)?.proposal;
  if (held === undefined) return refuse("proposal_unknown");
  if (!mayDecide(state, ctx, held)) return refuse("focus_refused");
  const isSilent = "inclusion" in held && held.inclusion.reason === "";
  const kind = "fact" in held ? MONEY_WORK_KINDS[0] : MONEY_WORK_KINDS[1];
  const uptake = judgeUptake(kind, args.value.taken);
  if (!uptake.ok) return refuse("own_words_required");
  const content = judged(state, ctx, uptake.value.uptake === "as_proposed" ? held : uptake.value.content, isSilent);
  if (refused(content)) return content;
  if (!mayDecide(state, ctx, content)) return refuse("focus_refused");
  // Who was told of the proposal sees it taken up, and in which trail; were that another project's, and hidden, that the
  // act stands in none they see would tell of it.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const into = projectOfTrail(state, ctx, content);
  if (into !== null && into !== projectOfTrail(state, ctx, held)) return refuse("arguments_malformed");
  if (addressed(content, held)) return refuse("text_malformed", tells(field("reason")));
  const kept = uptakeKept(heldIn(row), held, uptake.value);
  const taking = { id: args.value.proposal, uptake: kept as unknown as Taking["uptake"], reason };
  if ("fact" in content) {
    const fact = await judgeProposed(state, ctx, content.fact);
    if (!fact.ok) return fact;
    const inText = await foundInText(state, ctx, fact.value);
    if (!fact.value.isOfNow() || !seen(state, ctx, row)) return acceptMoneyProposalRun(state, ctx, given);
    const at = state.readAt(fact.value.restsOn, standingDocument(fact.value.standing));
    return inTransaction(state, ctx, (tx) => {
      const sides = { payer: false, payee: false };
      const made = holdFact(state, ctx, tx, fact.value, ctx.caller, false, null, sides, inText);
      if (!made.ok) return made;
      const taken = takeUp(tx, ctx, { ...taking, at }, made.value);
      return taken.ok ? accept({ made: made.value }) : taken;
    });
  }
  const { set, fact } = content.inclusion;
  const latest = latestActs(state, ctx, set).get(fact);
  if (latest !== undefined && latest.act === "include") return refuse("act_standing");
  return inTransaction(state, ctx, (tx) => {
    // The reason held is the member's own, never the one proposed.
    holdAct(state, tx, ctx, set, fact, "include", reason);
    const taken = takeUp(tx, ctx, { ...taking, at: state.now() }, null);
    return taken.ok ? accept({ made: null }) : taken;
  });
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: refused as its acceptance is where it is
 *  not held, already decided, or names what the call may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideMoneyProposalRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  ProposalSetAside,
  "arguments_malformed" | "not_a_member" | "text_malformed" | "proposal_unknown" | "focus_refused"
> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { reason } = args.value;
  if (reason !== null && beginsWithAddress(reason)) return refuse("text_malformed", tells(field("reason")));
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${args.value.proposal}`);
  const held = row === undefined ? null : toldTo(state, ctx)(row);
  if (held === null) return refuse("proposal_unknown");
  if (!mayDecide(state, ctx, held.proposal)) return refuse("focus_refused");
  return inTransaction(state, ctx, (tx) => putAside(state, tx, ctx, args.value));
}
