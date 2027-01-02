// Reading an outside policy into statements a member may take up: sentence by sentence by the language's own phrases,
// or as work a member does or hands to the assistant, whose proposal is held apart until a member decides it;
// one set aside may be taken up later.
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  type FreeWords,
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  proposalsTold,
  type SetAside,
  type SettingAside,
  type Uptake,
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
  ReasonMissing,
  ReasonOver,
  SetRefused,
  SetWritten,
  StatementsProposed,
  StatementsRefused,
  StatementsTaken,
  StatementsUnwritten,
} from "../contract.ts";
import type { ContentGiven } from "./content.ts";
import {
  ADOPTION_REASON_MAX,
  JUSTIFICATION_MAX,
  POLICY_STATEMENTS_WORK,
  POLICY_TEXT_MAX,
  SECTION_MAX,
  STATEMENT_TEXT_MAX,
  STATEMENTS_MAX,
  TITLE_MAX,
} from "./declare.ts";
import { judge } from "./judge.ts";
import { accept, must, refuse } from "./outcome.ts";
import { mayWrite, reasonOf } from "./powers.ts";
import { createSet } from "./sets.ts";
import {
  characters,
  idText,
  isLimit,
  isObject,
  isText,
  json,
  keysAre,
  plain,
  policySource,
  projectOf,
  shows,
  text,
  textOrNull,
} from "./shapes.ts";
import { type BiasState, isMember, type PositionRefused, positionRefused, runIn, sees } from "./state.ts";
import { PROPOSAL, PROPOSAL_WORDS } from "./tables.ts";
import { judgeWording, phrasesOf, readSentence, sentencesOf } from "./wording.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most sentences one page answers, and the most bars one proposal holds. */
const SENTENCES_MAX = 500;
/** How much of a proposal's words one row holds, in units of its text: well within what the store takes, whatever the
 *  characters. */
const WORDS_PART = 500_000;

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
  if (source === null || source === "over" || !shows(args.text)) return refuse("arguments_malformed");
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
  const isWords = (one: unknown, most: number): one is string =>
    isText(one) && shows(one) && characters(one.trim()) <= most;
  const source = policySource(value.source);
  if (source === null || source === "over" || !isWords(title, TITLE_MAX)) return null;
  if (project !== null && idText(project) === null) return null;
  if (doesNotEnforce !== null && !isWords(doesNotEnforce, SECTION_MAX)) return null;
  if (!Array.isArray(bars) || bars.length > SENTENCES_MAX || !bars.every((bar) => isWords(bar, SECTION_MAX)))
    return null;
  // The bars are sentences of one policy, and together no longer than one may be.
  if (bars.reduce((sum: number, bar) => sum + characters(bar), 0) > POLICY_TEXT_MAX) return null;
  if (!Array.isArray(statements) || statements.length > STATEMENTS_MAX) return null;
  const read: StatementsProposed["statements"][number][] = [];
  for (const one of statements) {
    if (!isObject(one) || !keysAre(one, ["kind", "effect", "text", "subject", "justification"])) return null;
    const { kind, effect, subject, justification } = one;
    if (kind !== "scrutiny" && kind !== "inference") return null;
    if (kind === "inference" ? effect !== "licenses" && effect !== "blocks" : effect !== null) return null;
    if (!isWords(one.text, STATEMENT_TEXT_MAX)) return null;
    if (subject !== null && !isText(subject)) return null;
    if (justification !== null && (!isText(justification) || characters(justification) > JUSTIFICATION_MAX))
      return null;
    read.push({
      kind,
      effect: effect as StatementsProposed["statements"][number]["effect"],
      text: one.text.trim(),
      subject: subject === null || subject.trim() === "" ? null : (subject.trim() as never),
      justification: justification === null || !shows(justification) ? null : justification.trim(),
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

/** What a member took up, held to its shape as a proposal is, each statement with which of so many proposed it came
 *  from; or `null`. */
function takenOf(value: unknown, proposed: number): StatementsTaken | null {
  if (!isObject(value) || !Array.isArray(value.statements)) return null;
  const from: (number | null)[] = [];
  const bare: unknown[] = [];
  for (const one of value.statements as readonly unknown[]) {
    if (!isObject(one)) return null;
    const { from: place, ...rest } = one;
    if (place !== null && !(typeof place === "number" && Number.isInteger(place) && place >= 0 && place < proposed))
      return null;
    from.push(place);
    bare.push(rest);
  }
  const taken = proposedOf({ ...value, statements: bare });
  if (taken === null) return null;
  return { ...taken, statements: taken.statements.map((one, i) => ({ ...one, from: from[i] ?? null })) };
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

/** Whose a proposal is: of the project that the assistant's run is over, by the run and never by what it says, since its
 *  words may tell of that project; a member's own as the member says. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function projectFor(ctx: CallContext, said: Id<string> | null): Id<string> | null {
  if (ctx.class !== "assistant") return said;
  return ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
}

// canon:r3byxf — Reading an outside organization's policy produces a proposal only
export async function proposeRun(
  state: BiasState,
  ctx: CallContext,
  args: Proposed<StatementsProposed>,
): Answer<{ readonly proposal: WorkProposalId }, ArgumentsMalformed | StatementsRefused | PositionRefused> {
  const sent = proposedOf(args.proposal);
  if (sent === null || !mayBeOffered(state, sent)) return refuse("statements_refused");
  const proposal: StatementsProposed = { ...sent, project: projectFor(ctx, sent.project) };
  const position = proposal.project === null ? null : positionRefused(state, ctx, proposal.project, "joined");
  if (position !== null) return refuse(position);
  const id = newProposalId(state.work);
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  const machine = ctx.class === "interface" ? 0 : 1;
  state.write(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, project, proposer, machine, made_at) VALUES (${id}, ${args.request}, ${proposal.project}, ${ctx.caller}, ${machine}, ${state.now()})`,
    );
    holdWords(tx, id, "proposed", proposal);
  });
  return accept({ proposal: id });
}

/** Holds the words of a proposal, or of what a member took up of it, in parts that break no character. */
function holdWords(
  tx: Transaction,
  id: string,
  side: "proposed" | "taken",
  words: StatementsProposed | StatementsTaken,
): void {
  const whole = canonicalJson(plain(words));
  for (let part = 0, from = 0; from < whole.length; part++) {
    const cut = from + WORDS_PART;
    const end = /[\uD800-\uDBFF]/.test(whole.charAt(cut - 1)) ? cut - 1 : cut;
    must(append(tx, PROPOSAL_WORDS, { id, side, part, words: whole.slice(from, end) }), "a proposal's words");
    from = end;
  }
}

const proposedIn = (state: BiasState, id: string): StatementsProposed =>
  json(
    state
      .rows(sql`SELECT words FROM ${PROPOSAL_WORDS} WHERE id = ${id} AND side = 'proposed' ORDER BY part`)
      .map((row) => text(row.words))
      .join(""),
  );

/** The statements are the policy's own words, and none the machine's. */
const NO_WORDS: FreeWords = { whole: [], beside: [] };
/** That a member took one up, in whichever words. */
const TAKEN_UP: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** What is told of each proposal of one answer beside the proposal itself: how it was set aside, or `null` where it isn't
 *  there for the call. It is where it is of a project that the call sees, and of a machine's that no member took up only
 *  where nothing is kept from it that the run had read, or it set the proposal aside. Why another did is told only where
 *  nothing is kept. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function toldTo(state: BiasState, ctx: CallContext): (row: Row) => { readonly aside: SetAside | null } | null {
  const told = proposalsTold(state.work, ctx, NO_WORDS);
  return (row) => {
    if (!sees(ctx, projectOf(row.project))) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const aside = row.aside_by === null ? null : (asideOf(row).aside ?? null);
    return told(made, { proposal: null, aside }, row.uptake === null ? null : TAKEN_UP);
  };
}

/** A proposal that the call sees and may take up, set aside or not, or `null`: one not held, one taken up and one that is
 *  not there for the call are not told apart. */
function untaken(state: BiasState, ctx: CallContext, id: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id} AND uptake IS NULL`);
  return row !== null && toldTo(state, ctx)(row) !== null ? row : null;
}

/** What became of a proposal that was set aside: who did it, when and why, and who took it up since, where somebody
 *  did. */
const asideOf = (row: Row): Pick<OpenProposal<StatementsProposed>, "aside" | "taken"> => ({
  aside: {
    by: text(row.aside_by) as SetAside["by"],
    at: text(row.aside_at) as Instant,
    reason: textOrNull(row.aside_reason),
  },
  ...(row.uptake === null
    ? {}
    : { taken: { by: text(row.taken_by) as SetAside["by"], at: text(row.taken_at) as Instant } }),
});

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function openProposalsRun(
  state: BiasState,
  ctx: CallContext,
  args: ProposalsAsked,
): Answer<Page<OpenProposal<StatementsProposed>>, ArgumentsMalformed | "position_malformed"> {
  const { request, after, limit, aside = false, about = null } = args;
  // A proposal decided since is a position still.
  const read = after === null ? null : state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
  const tells = toldTo(state, ctx);
  if (after !== null && (read === null || tells(read) === null)) return refuse("position_malformed");
  const rows = state
    .rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, aside_by IS NOT NULL, uptake IS NULL AND aside_by IS NULL) AND seq > ${read === null ? 0 : Number(read.seq)} AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
    )
    .filter((row) => isMadeAbout(state.work, ctx, { by: text(row.proposer), project: textOrNull(row.project) }, about))
    .flatMap((row) => {
      const told = tells(row);
      return told === null ? [] : [{ row, became: told.aside === null ? {} : { ...asideOf(row), aside: told.aside } }];
    });
  const items = rows.slice(0, limit).map(
    ({ row, became }): OpenProposal<StatementsProposed> => ({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: proposedIn(state, text(row.id)),
      by: text(row.proposer) as OpenProposal<StatementsProposed>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...(aside ? became : {}),
    }),
  );
  return accept({ items, next: rows.length > items.length ? (items.at(-1)?.id ?? null) : null });
}

// ---- deciding ----

/** What a member took up, as the content of a set. Where the machine's proposal was taken up edited, each text that came
 *  from it says so and whether its words are still the machine's. A statement word for word one proposed came from it,
 *  whatever the member says of it. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function contentOf(taken: StatementsTaken, from: StatementsProposed, marked: WorkProposalId | null): ContentGiven {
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
      drafted: {
        text: one.from !== null || proposed.has(one.text) ? mark(!proposed.has(one.text)) : null,
        justification: null,
      },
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
  args: Acceptance<StatementsTaken> & { readonly reason: string },
): Answer<SetWritten, Decided | StatementsUnwritten | ReasonMissing | ReasonOver | SetRefused | ForeignCode> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal: id } = args;
  return state.transact(ctx, (tx) => {
    const row = untaken(state, ctx, id);
    if (row === null) return refuse("proposal_unknown");
    const may = mayWrite(state, ctx, projectOf(row.project));
    if (may !== null) return refuse(may);
    const uptake = judgeUptake(POLICY_STATEMENTS_WORK, args.taken);
    // The kind does not vouch, so any uptake passes; as proposed, no statement has what a member must write.
    if (!uptake.ok || uptake.value.uptake === "as_proposed") return refuse("statements_unwritten");
    const from = proposedIn(state, id);
    const taken = takenOf(uptake.value.content, from.statements.length);
    if (taken === null) return refuse("arguments_malformed");
    if (taken.statements.some((one) => one.subject === null || one.justification === null))
      return refuse("statements_unwritten");
    const { project } = taken;
    const there = project === projectOf(row.project) ? null : mayWrite(state, ctx, project);
    if (there !== null) return refuse(there);
    const reason = reasonOf(args.reason, ADOPTION_REASON_MAX);
    if (!reason.ok) return reason;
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
    const made = createSet(state, tx, ctx, project, held, "draft", { proposal: id, uptake: how, reason: reason.value });
    if (!made.ok) return made;
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${how}, taken_by = ${ctx.caller}, taken_at = ${state.now()}, made = ${made.value.set} WHERE id = ${id}`,
    );
    holdWords(tx, id, "taken", taken);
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
    const row = untaken(state, ctx, proposal);
    if (row === null || row.aside_by !== null) return refuse("proposal_unknown");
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
