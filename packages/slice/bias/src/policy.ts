// Reading an outside policy into statements a member may take up: sentence by sentence by the language's own phrases,
// or as work a member does or hands to the assistant, whose proposal is held apart until a member decides it.
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Page } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  LanguageNotHeld,
  MachineDraft,
  NotAMember,
  PolicyOver,
  PolicySentence,
  ProposalUnknown,
  SetRefused,
  SetWritten,
  StatementsProposed,
  StatementsRefused,
  StatementsUnwritten,
} from "../contract.ts";
import type { ContentGiven } from "./content.ts";
import {
  JUSTIFICATION_MAX,
  POLICY_STATEMENTS_WORK,
  POLICY_TEXT_MAX,
  SECTION_MAX,
  STATEMENT_TEXT_MAX,
  STATEMENTS_MAX,
  TITLE_MAX,
} from "./declare.ts";
import { judge } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { mayWrite } from "./powers.ts";
import { createSet } from "./sets.ts";
import {
  characters,
  idText,
  isLimit,
  isObject,
  json,
  keysAre,
  plain,
  policySource,
  projectOf,
  text,
  textOrNull,
} from "./shapes.ts";
import { type BiasState, isMember, type PositionRefused, positionRefused, runIn, sees } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { judgeWording, phrasesOf, readSentence, sentencesOf } from "./wording.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most sentences one page answers, and the most bars one proposal holds. */
const SENTENCES_MAX = 500;

// ---- the machine's own reading ----

// canon:r3byxf — Reading an outside organization's policy produces a proposal only
export async function readPolicyRun(
  state: BiasState,
  _ctx: CallContext,
  args: { readonly text: string; readonly after: string | null; readonly limit: number },
): Answer<
  { readonly sentences: Page<PolicySentence>; readonly total: number },
  ArgumentsMalformed | PolicyOver | LanguageNotHeld | "position_malformed"
> {
  if (!isLimit(args.limit, SENTENCES_MAX)) return refuse("arguments_malformed");
  if (characters(args.text) > POLICY_TEXT_MAX) return refuse("policy_over");
  const phrases = phrasesOf(state);
  if (phrases === null) return refuse("language_not_held");
  const sentences = sentencesOf(phrases.language, args.text);
  // The position is how many sentences were read: the text is the caller's own, so it tells them nothing.
  if (args.after !== null && !/^[1-9]\d{0,5}$/.test(args.after)) return refuse("position_malformed");
  const from = args.after === null ? 0 : Number(args.after);
  if (from > sentences.length) return refuse("position_malformed");
  const page = sentences.slice(from, from + args.limit);
  const end = from + page.length;
  return accept({
    sentences: {
      items: page.map((sentence) => readSentence(phrases, sentence)),
      next: end < sentences.length ? String(end) : null,
    },
    total: sentences.length,
  });
}

// ---- asking for it as work ----

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly text: string; readonly source: unknown; readonly project: string | null },
): Answer<
  { readonly request: WorkRequestId },
  ArgumentsMalformed | NotAMember | PolicyOver | PositionRefused | "capability_missing" | ForeignCode
> {
  const source = policySource(args.source);
  if (source === null || source === "over" || args.text.trim() === "") return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  if (characters(args.text) > POLICY_TEXT_MAX) return refuse("policy_over");
  const may = mayWrite(state, ctx, args.project);
  if (may !== null) return refuse(may);
  const project = args.project as Id<string> | null;
  const asked = await askForWork(
    state.work,
    ctx,
    POLICY_STATEMENTS_WORK,
    { text: args.text, source, project },
    project,
  );
  return asked.ok ? asked : refuse(asked.code as string as ForeignCode);
}

// ---- what is proposed ----

/** A proposal from outside held to its shape and lengths, or `null`. */
function proposedOf(value: unknown): StatementsProposed | null {
  if (!isObject(value)) return null;
  if (!keysAre(value, ["title", "project", "source", "statements", "bars", "doesNotEnforce"])) return null;
  const { title, project, statements, bars, doesNotEnforce } = value;
  const isText = (one: unknown, most: number): one is string =>
    typeof one === "string" && one.trim() !== "" && characters(one.trim()) <= most;
  const source = policySource(value.source);
  if (source === null || source === "over" || !isText(title, TITLE_MAX)) return null;
  if (project !== null && idText(project) === null) return null;
  if (doesNotEnforce !== null && !isText(doesNotEnforce, SECTION_MAX)) return null;
  if (!Array.isArray(bars) || bars.length > SENTENCES_MAX || !bars.every((bar) => isText(bar, SECTION_MAX)))
    return null;
  if (!Array.isArray(statements) || statements.length > STATEMENTS_MAX) return null;
  const read: StatementsProposed["statements"][number][] = [];
  for (const one of statements) {
    if (!isObject(one) || !keysAre(one, ["kind", "effect", "text", "subject", "justification"])) return null;
    const { kind, effect, subject, justification } = one;
    if (kind !== "scrutiny" && kind !== "inference") return null;
    if (kind === "inference" ? effect !== "licenses" && effect !== "blocks" : effect !== null) return null;
    if (!isText(one.text, STATEMENT_TEXT_MAX)) return null;
    if (subject !== null && typeof subject !== "string") return null;
    if (justification !== null && (typeof justification !== "string" || characters(justification) > JUSTIFICATION_MAX))
      return null;
    read.push({
      kind,
      effect: effect as StatementsProposed["statements"][number]["effect"],
      text: one.text.trim(),
      subject: subject === null || subject.trim() === "" ? null : (subject.trim() as never),
      justification: justification === null || justification.trim() === "" ? null : justification.trim(),
    });
  }
  return {
    title: title.trim(),
    project: project as Id<string> | null,
    source,
    statements: read,
    bars: (bars as readonly string[]).map((bar) => bar.trim()),
    doesNotEnforce: doesNotEnforce === null ? null : doesNotEnforce.trim(),
  };
}

/** Whether what is proposed as a statement is one a member could be offered: no verdict, no threshold, and nothing that
 *  is a member's to write. */
// canon:tm2t8x — The assistant works under the lens in force and adopts, resolves and writes nothing
// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
function mayBeOffered(state: BiasState, proposal: StatementsProposed): boolean {
  const phrases = phrasesOf(state);
  return proposal.statements.every((one) => {
    if (one.subject !== null || one.justification !== null) return false;
    const wording = phrases === null ? null : judgeWording(phrases, one.text);
    return wording === null || (!wording.verdict && !wording.threshold);
  });
}

// canon:r3byxf — Reading an outside organization's policy produces a proposal only
export async function proposeRun(
  state: BiasState,
  ctx: CallContext,
  args: Proposed<StatementsProposed>,
): Answer<{ readonly proposal: WorkProposalId }, ArgumentsMalformed | StatementsRefused | PositionRefused> {
  const proposal = proposedOf(args.proposal);
  if (proposal === null || !mayBeOffered(state, proposal)) return refuse("statements_refused");
  const position = proposal.project === null ? null : positionRefused(state, ctx, proposal.project, "joined");
  if (position !== null) return refuse(position);
  const id = newProposalId(state.work);
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  const machine = ctx.class === "interface" ? 0 : 1;
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, project, proposal, proposer, machine, made_at) VALUES (${id}, ${args.request}, ${proposal.project}, ${canonicalJson(plain(proposal))}, ${ctx.caller}, ${machine}, ${state.now()})`,
    ),
  );
  return accept({ proposal: id });
}

/** A proposal still to be decided that the call sees, or `null`: one not held, one decided and one for a project out
 *  of sight are not told apart. */
function openProposal(state: BiasState, ctx: CallContext, id: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id} AND uptake IS NULL AND aside_by IS NULL`);
  return row !== null && sees(ctx, projectOf(row.project)) ? row : null;
}

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function openProposalsRun(
  state: BiasState,
  ctx: CallContext,
  args: OpenProposalsAsked,
): Answer<Page<OpenProposal<StatementsProposed>>, ArgumentsMalformed | "position_malformed"> {
  const { request, after, limit } = args;
  // A proposal decided since is a position still.
  const read = after === null ? null : state.row(sql`SELECT seq, project FROM ${PROPOSAL} WHERE id = ${after}`);
  if (after !== null && (read === null || !sees(ctx, projectOf(read.project)))) return refuse("position_malformed");
  const rows = state
    .rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND seq > ${read === null ? 0 : Number(read.seq)} AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
    )
    .filter((row) => sees(ctx, projectOf(row.project)));
  const items = rows.slice(0, limit).map(
    (row): OpenProposal<StatementsProposed> => ({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: json<StatementsProposed>(row.proposal),
      by: text(row.proposer) as OpenProposal<StatementsProposed>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
    }),
  );
  return accept({ items, next: rows.length > items.length ? (items.at(-1)?.id ?? null) : null });
}

// ---- deciding ----

/** What a member took up, as the content of a set. Where the machine's proposal was taken up edited, each text that may
 *  have come from it says so and whether its words are still the machine's; a statement carries no trace of which one
 *  it was, so one that is none of the proposal's word for word is told as edited. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function contentOf(taken: StatementsProposed, from: StatementsProposed, marked: WorkProposalId | null): ContentGiven {
  const mark = (edited: boolean): MachineDraft | null => (marked === null ? null : { proposal: marked, edited });
  const proposed = new Set(from.statements.map((one) => one.text));
  const limits = taken.doesNotEnforce;
  return {
    title: taken.title,
    opening: null,
    statements: taken.statements.map((one) => ({
      id: null,
      kind: one.kind,
      effect: one.effect,
      subject: one.subject ?? "",
      text: one.text,
      justification: one.justification ?? "",
      citations: [],
      overrides: null,
      overridesMalformed: false,
      locked: false,
      measure: null,
      // A proposal comes without a justification, so one is always the member's.
      drafted: { text: mark(!proposed.has(one.text)), justification: null },
    })),
    doesNotEnforce: limits,
    source: taken.source,
    drafted: {
      title: mark(taken.title !== from.title),
      opening: null,
      doesNotEnforce: limits === null || from.doesNotEnforce === null ? null : mark(limits !== from.doesNotEnforce),
    },
  };
}

type Decided = ArgumentsMalformed | NotAMember | ProposalUnknown | PositionRefused | "capability_missing";

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function acceptRun(
  state: BiasState,
  ctx: CallContext,
  args: Acceptance<StatementsProposed>,
): Answer<SetWritten, Decided | StatementsUnwritten | SetRefused | ForeignCode> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal: id } = args;
  return state.transact(ctx, (tx) => {
    const row = openProposal(state, ctx, id);
    if (row === null) return refuse("proposal_unknown");
    const may = mayWrite(state, ctx, projectOf(row.project));
    if (may !== null) return refuse(may);
    const uptake = judgeUptake(POLICY_STATEMENTS_WORK, args.taken);
    // The kind does not vouch, so any uptake passes; as proposed, no statement has what a member must write.
    if (!uptake.ok || uptake.value.uptake === "as_proposed") return refuse("statements_unwritten");
    const taken = proposedOf(uptake.value.content);
    if (taken === null) return refuse("arguments_malformed");
    if (taken.statements.some((one) => one.subject === null || one.justification === null))
      return refuse("statements_unwritten");
    const { project } = taken;
    const there = project === projectOf(row.project) ? null : mayWrite(state, ctx, project);
    if (there !== null) return refuse(there);
    const from = json<StatementsProposed>(row.proposal);
    const { uptake: how } = uptake.value;
    const content = contentOf(taken, from, how === "edited" && Number(row.machine) === 1 ? id : null);
    const { held } = judge(state, ctx, {
      set: null,
      project,
      base: null,
      given: content,
      standsAt: "draft",
      passages: new Map(),
      ownMarks: true,
    });
    if (held === null) return refuse("set_refused");
    const made = createSet(state, tx, ctx, project, held, "draft", { proposal: id, uptake: how });
    if (!made.ok) return made;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${canonicalJson(plain(uptake.value))}, taken_by = ${ctx.caller}, taken_at = ${state.now()}, made = ${made.value.set} WHERE id = ${id}`,
    );
    return made;
  });
}

// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideRun(
  state: BiasState,
  ctx: CallContext,
  args: SettingAside,
): Answer<ProposalSetAside, Decided> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args;
  return state.transact(ctx, (tx) => {
    const row = openProposal(state, ctx, proposal);
    if (row === null) return refuse("proposal_unknown");
    const may = mayWrite(state, ctx, projectOf(row.project));
    if (may !== null) return refuse(may);
    const at = state.now();
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET aside_by = ${ctx.caller}, aside_at = ${at}, aside_reason = ${reason} WHERE id = ${proposal}`,
    );
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}
