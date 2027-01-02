// What is proposed in analysis, held apart and labeled as the proposer's until a member takes it up: a recipe for a
// member's question, a table's types or structure, an explanation of lint; the member's act that takes one up, performing
// what it proposes as the member's own, the uptake kept; and the member's act that sets one aside.
import { contactCutter } from "@civicsmith/found-jurisdictions";
import type { Id, Instant, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalSetAside,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposalsTold,
  type SetAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import { judgeRecipe, LINT_KINDS, type RecipeFor, sheetHeldAs, takeUpInAnalysis } from "@civicsmith/substrate-analysis";
import {
  type Column,
  countedOf,
  isTableSaid,
  type SourceExtent,
  type TableGiven,
  type TableKey,
  type TableSaid,
  takeUpTable,
} from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
import type { AnalysisProposal } from "../contract.ts";
import { keepNames, namesOf, notedBy } from "./behind.ts";
import { asFilesStand, documentOf, heldOutOfUse } from "./captures.ts";
import { ANALYSIS_FREE_WORDS, ANALYSIS_WORK_KINDS, isColumn, parseAcceptAnalysisProposal } from "./declare.ts";
import { heldAs, heldOrNone, hold } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { contactRefused, textRefused } from "./refusals.ts";
import { headingsHeld, isObject, keysAre, memberReason, oneOf, shaKey, text, textOrNull } from "./shapes.ts";
import { isMember, mayBeSuggested, type ProposalsState, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { setAside, type Taking, takenAs, takeUp } from "./uptake.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** A table's extent from outside, or `null`. */
function sourceExtent(value: unknown): SourceExtent | null {
  if (!isObject(value)) return null;
  if (keysAre(value, ["whole"]) && (value.whole === "file" || value.whole === "export")) return { whole: value.whole };
  if (keysAre(value, ["sheet", "range"]) && typeof value.sheet === "string" && value.sheet.length > 0)
    if (value.range === null || (typeof value.range === "string" && value.range.length > 0))
      return { sheet: value.sheet, range: value.range };
  return null;
}

/** Whether a table's key from outside names one the call sees. */
const tableSeen = (state: ProposalsState, ctx: CallContext, key: string | null): boolean =>
  key !== null && countedOf(state.datasets, ctx, { table: key as TableKey }).ok;

type Judged =
  | AnalysisProposal
  | ReturnType<typeof textRefused>
  | Refused<ContactInText, OffendingItems>
  | "arguments_malformed"
  | "table_unknown"
  | "workbook_unknown";

/** A proposal from outside, judged against what the call may see: its inputs, its table (and any crosswalk's table a
 *  column names) or its workbook must be material the member brought or chose, which the call sees; its capture is
 *  asked for apart (`captureRefused`). One sent to be held (`proposed`) has every part of its type, and carries no
 *  figure: a recipe's input written as a figure is refused, since its value would be the model's. A text of it that
 *  would be the member's own reason once taken up is judged as one, and the words it quotes from a source as the act
 *  that takes it up judges them. A member's own edit is judged by the act it performs, with that act's codes. A finding
 *  of lint names its sheet as its workbook holds it. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
async function judged(state: ProposalsState, ctx: CallContext, value: unknown, proposed: boolean): Promise<Judged> {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  if (isObject(value.recipe)) {
    const read = judgeRecipe(state.analysis, ctx, value.recipe);
    if (!read.ok) return "arguments_malformed";
    const { inputs, unseen, terms } = read.value;
    if (proposed && inputs.some(({ ref }) => "figure" in ref)) return "arguments_malformed";
    if (proposed && unseen.length > 0) return "table_unknown";
    // A period it proposes is a suggestion, which the member accepts by taking the proposal up; nobody asked for it.
    // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
    if (proposed && (terms === null || terms.figures?.resolution.by === "asked")) return "arguments_malformed";
    return { recipe: value.recipe as unknown as RecipeFor };
  }
  if (isObject(value.types)) {
    const p = value.types;
    if (!keysAre(p, ["table", "columns"]) || !Array.isArray(p.columns)) return "arguments_malformed";
    const key = shaKey(p.table);
    if (!tableSeen(state, ctx, key)) return "table_unknown";
    if (proposed) {
      const crosswalks = p.columns.flatMap((one) =>
        isObject(one) && isObject(one.resolves) && "crosswalk" in one.resolves ? [shaKey(one.resolves.crosswalk)] : [],
      );
      if (!crosswalks.every((one) => tableSeen(state, ctx, one))) return "table_unknown";
      if (!p.columns.every(isColumn)) return "arguments_malformed";
    }
    return { types: { table: key as TableKey, columns: p.columns as readonly Column[] } };
  }
  if (isObject(value.structure)) {
    const p = value.structure;
    if (!keysAre(p, ["capture", "extent", "header"], ["said"]) || !Array.isArray(p.header))
      return "arguments_malformed";
    const capture = shaKey(p.capture);
    const extent = sourceExtent(p.extent);
    if (capture === null || extent === null || !p.header.every((name) => typeof name === "string"))
      return "arguments_malformed";
    // A member's own edit is judged with the table's act, whose codes say what is wrong with it.
    const said = p.said ?? null;
    const known = isObject(said) && isObject(said.sourceDate) ? said.sourceDate.reason : null;
    if (proposed && typeof known === "string" && memberReason(known) === null) return textRefused("reason", known);
    if (proposed && said !== null) {
      if (!isTableSaid(said)) return "arguments_malformed";
      const { standing } = said;
      const isQuoted = standing !== null && "words" in standing;
      const contact = isQuoted ? contactRefused(state, standing.words) : null;
      if (contact !== null) return contact;
    }
    return {
      structure: {
        capture: capture as never,
        extent,
        header: p.header as readonly string[],
        ...(said !== null && { said: said as TableSaid }),
      },
    };
  }
  if (isObject(value.lint)) {
    const p = value.lint;
    if (!keysAre(p, ["calculation", "kind", "sheet", "cell", "words"])) return "arguments_malformed";
    if (![p.calculation, p.kind, p.sheet, p.cell, p.words].every((one) => typeof one === "string"))
      return "arguments_malformed";
    const lint = p as unknown as Extract<AnalysisProposal, { lint: unknown }>["lint"];
    const sheet = await sheetHeldAs(state.analysis, ctx, lint);
    if (!sheet.ok) return sheet.code;
    if (proposed && !oneOf(LINT_KINDS, p.kind)) return "arguments_malformed";
    if (proposed && memberReason(p.words) === null) return textRefused("note", p.words);
    return { lint: { ...lint, sheet: sheet.value ?? contactCutter(state.jurisdiction().view).cut(lint.sheet) } };
  }
  return "arguments_malformed";
}

/** What is proposed as it is held: something may be left out of the name of a table's sheet, and of its headings, which
 *  are left as `substrate/datasets` leaves them. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function asHeld(state: ProposalsState, proposal: AnalysisProposal): AnalysisProposal {
  if (!("structure" in proposal)) return proposal;
  const { cut } = contactCutter(state.jurisdiction().view);
  const { extent, header } = proposal.structure;
  return {
    structure: {
      ...proposal.structure,
      extent: "sheet" in extent ? { ...extent, sheet: cut(extent.sheet) } : extent,
      header: headingsHeld(header, cut),
    },
  };
}

/** What stands behind what is proposed, or taken up in its place, to be kept with it: the document of its capture and of
 *  what says how settled its data is, and what stands behind each input, table or workbook it names. Refused where the
 *  capture is answered no more, since without its document no pass would find what is kept. */
async function behindProposal(
  state: ProposalsState,
  ctx: CallContext,
  proposal: AnalysisProposal,
): Promise<Outcome<readonly string[], "capture_unknown" | "document_not_in_use", OffendingItems>> {
  if ("lint" in proposal) return accept([proposal.lint.calculation]);
  if ("types" in proposal) return accept(tablesOf(state, ctx, proposal).map((key) => notedBy(state, key)));
  if ("recipe" in proposal) {
    const read = judgeRecipe(state.analysis, ctx, proposal.recipe);
    return accept(read.ok ? read.value.behind() : []);
  }
  const { capture, said } = proposal.structure;
  const document = await documentOf(state, ctx, capture);
  if (!document.ok) return document;
  const standing = said?.standing;
  return accept([document.value, ...(standing && "passage" in standing ? [standing.passage.document] : [])]);
}

/** Refuses what is proposed where something that it names went while it was judged: the pass that takes what rested on it
 *  may have run by then, and would never take this. `null` where all of it is still seen. */
// canon:2fvj3r — Expunging
function wentMeanwhile(
  state: ProposalsState,
  ctx: CallContext,
  proposal: AnalysisProposal,
  behind: readonly string[],
): Refused<"capture_unknown" | "passage_unknown" | "table_unknown" | "workbook_unknown", OffendingItems> | null {
  if (!("structure" in proposal)) {
    if (namesSeen(state, ctx, proposal)) return null;
    return refuse<"table_unknown" | "workbook_unknown", OffendingItems>(
      "lint" in proposal ? "workbook_unknown" : "table_unknown",
    );
  }
  const gone = behind.find((document) => !state.sees(ctx, document));
  if (gone === undefined) return null;
  return gone === behind[0]
    ? refuse<"capture_unknown", OffendingItems>("capture_unknown")
    : refuse<"passage_unknown", OffendingItems>("passage_unknown", { items: [gone as Id<string>] });
}

/** The tables that what is proposed names: a recipe's, or the one whose columns are typed, and each crosswalk's. */
function tablesOf(state: ProposalsState, ctx: CallContext, proposal: AnalysisProposal): readonly TableKey[] {
  if ("recipe" in proposal) {
    const read = judgeRecipe(state.analysis, ctx, proposal.recipe);
    return read.ok ? read.value.inputs.flatMap(({ ref }) => ("table" in ref ? [ref.table] : [])) : [];
  }
  if (!("types" in proposal)) return [];
  const { table, columns } = proposal.types;
  return [
    table,
    ...columns.flatMap(({ resolves }) => (resolves && "crosswalk" in resolves ? [resolves.crosswalk] : [])),
  ];
}

/** Whether each table that what is proposed names is the one it was proposed of (`holder` is what it is noted under): one
 *  that came in again after that was expunged, cell for cell the same, is another. */
function areTablesThen(state: ProposalsState, ctx: CallContext, holder: string, proposal: AnalysisProposal): boolean {
  const tables = tablesOf(state, ctx, proposal);
  const noted = new Set(tables.length === 0 ? [] : namesOf(state, holder));
  return tables.every((key) => noted.has(notedBy(state, key)) || noted.has(key));
}

/** Whether a proposal was read in no file that gave way since, and in no document deleted: of a table's structure, by
 *  the documents of its capture and of what says how settled its data is, as they are noted with it. Any other names
 *  what is asked of itself. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const isReadStill = (state: ProposalsState, { id, capture, made_at: at }: Row): boolean =>
  capture === null || namesOf(state, text(id)).every((document) => state.standsIn(document, text(at) as Instant));

/** Whether the call sees all that what is proposed names, as it now stands; a capture is asked for apart. */
function namesSeen(state: ProposalsState, ctx: CallContext, proposal: AnalysisProposal): boolean {
  if ("structure" in proposal) return true;
  if ("lint" in proposal) return state.sees(ctx, proposal.lint.calculation);
  if ("types" in proposal) return tablesOf(state, ctx, proposal).every((key) => tableSeen(state, ctx, key));
  const read = judgeRecipe(state.analysis, ctx, proposal.recipe);
  return !read.ok || read.value.unseen.length === 0;
}

/** Whether the call sees all that what is proposed names, as it was read at that instant: a figure only while the passage
 *  that a member read it in stands. A structure is read from one capture, whose document alone it is asked of. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function isNamedSeen(
  state: ProposalsState,
  ctx: CallContext,
  { holder, at }: { readonly holder: string; readonly at: Instant },
  proposal: AnalysisProposal,
): boolean {
  if ("structure" in proposal || !areTablesThen(state, ctx, holder, proposal)) return false;
  if (!namesSeen(state, ctx, proposal)) return false;
  if (!("recipe" in proposal)) return true;
  const read = judgeRecipe(state.analysis, ctx, proposal.recipe);
  return !read.ok || read.value.inputs.every(({ ref }) => !("figure" in ref) || state.stands(ref.cites, at));
}

/** Why the capture a proposed structure is read from, or the document that says how settled its data is, may not be
 *  cited: unknown to the call, or not released for use; `null` where each may, or the proposal names none. The capture's
 *  bytes are not asked for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function captureRefused(state: ProposalsState, ctx: CallContext, proposal: AnalysisProposal) {
  if (!("structure" in proposal)) return null;
  const read = await documentOf(state, ctx, proposal.structure.capture);
  if (!read.ok) return read;
  const says = proposal.structure.said?.standing;
  if (!says || !("passage" in says)) return null;
  const { document } = says.passage;
  return state.sees(ctx, document)
    ? heldOutOfUse(state, ctx, document)
    : refuse<"passage_unknown", OffendingItems>("passage_unknown", { items: [document] });
}

/** Whether the call sees the project in whose run the assistant sent a proposal, or it was sent in none. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const seesItsProject = ({ sight }: CallContext, { project }: Row): boolean =>
  project === null || sight.projects === "all" || (sight.projects as readonly string[]).includes(text(project));

/** Whether the call may see everything a held proposal names, a capture held out of use since included, and the project
 *  it was sent for. To a caller who may not, the proposal is as one not held: neither read nor decided. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function seen(state: ProposalsState, ctx: CallContext, row: Row, proposal: AnalysisProposal): Promise<boolean> {
  if (!seesItsProject(ctx, row) || !isReadStill(state, row)) return false;
  if (!areTablesThen(state, ctx, text(row.id), proposal) || !namesSeen(state, ctx, proposal)) return false;
  // Asked of one held before a rule that refuses it now, too.
  const refused = await captureRefused(state, ctx, proposal);
  return refused?.code !== "capture_unknown" && refused?.code !== "passage_unknown";
}

/** Whether what the call sends is machine work, as the table keeps it: whatever no member sent in their own session. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const isMachine = (ctx: CallContext): 0 | 1 => (ctx.class === "interface" ? 0 : 1);

/** The project that the assistant's run is over, kept with what it proposes there, since its words may tell of that
 *  project; `null` for a run over none, and for a member's own call. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const projectOfRun = (ctx: CallContext): Id<string> | null =>
  ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;

/** Receives a proposal from the route that did the work, and holds it apart under its own new id, labeled as the
 *  proposer's, until a member takes it up; refused where the calling member has not switched suggestions on. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:mm1ddk — The assistant produces no figure from its own knowledge
export async function proposeRun(
  state: ProposalsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly proposal: WorkProposalId },
  | "arguments_malformed"
  | "text_malformed"
  | ContactInText
  | "suggestions_off"
  | "table_unknown"
  | "capture_unknown"
  | "passage_unknown"
  | "document_not_in_use"
  | "workbook_unknown"
> {
  const args = parseProposed<AnalysisProposal>(given);
  if (!args.ok) return args;
  // A member's own call names the member; an assistant's names no member its run is for, so what it sends is held, and
  // is read and taken up only by members whose own suggestions are on, or who asked for it.
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  const member = ctx.class === "interface" ? ctx.caller : null;
  if (member !== null && !mayBeSuggested(state, member, null)) return refuse("suggestions_off");
  const proposal = await judged(state, ctx, args.value.proposal, true);
  if (typeof proposal === "string") return refuse(proposal);
  if ("ok" in proposal) return proposal;
  const read = await asFilesStand(
    state,
    async () => {
      const refused = await captureRefused(state, ctx, proposal);
      if (refused !== null) return refused;
      const content = asHeld(state, proposal);
      const behind = await behindProposal(state, ctx, content);
      return behind.ok ? accept({ content, behind: behind.value }) : behind;
    },
    (one) => (one.ok ? one.value.behind : []),
  );
  if (!read.ok) return read;
  const { content, behind } = read.value;
  const went = wentMeanwhile(state, ctx, content, behind);
  if (went !== null) return went;
  const id = newProposalId(state.work);
  const capture = "structure" in proposal ? proposal.structure.capture : null;
  state.write(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, capture, proposer, machine, member, project, made_at) VALUES (${id}, ${args.value.request}, ${capture}, ${ctx.caller}, ${isMachine(ctx)}, ${member}, ${projectOfRun(ctx)}, ${state.nowOf(behind)})`,
    );
    hold(tx, heldAs.proposal(id), content);
    keepNames(tx, id, behind);
  });
  return accept({ proposal: id });
}

/** What tells each proposal of one answer to a call that may see all it names: `null` where its machine's words, which all
 *  of it is, rest on what the call may not see. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function toldTo(state: ProposalsState, ctx: CallContext) {
  const told = proposalsTold(state.work, ctx, ANALYSIS_FREE_WORDS);
  return (row: Row, proposal: AnalysisProposal | null): { readonly aside?: SetAside } | null => {
    if (proposal === null) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const aside = row.set_aside === null ? {} : { aside: JSON.parse(text(row.set_aside)) as SetAside };
    return told(made, { proposal: proposal as unknown as JsonValue, ...aside }, takenAs(state, row));
  };
}

/** The work kind a proposal is of. */
const kindOf = (proposal: AnalysisProposal) =>
  "recipe" in proposal ? ANALYSIS_WORK_KINDS[0] : "lint" in proposal ? ANALYSIS_WORK_KINDS[2] : ANALYSIS_WORK_KINDS[1];

/** A page of the proposals not yet decided, oldest first, each only where the call may see all it names: to a member whose
 *  own suggestions are on, those of the assistant's and their own; to one whose are off, those of what they asked for
 *  themselves; to the assistant, those that this caller sent. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function openAnalysisProposalsRun(
  state: ProposalsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<OpenProposal<AnalysisProposal>>, "arguments_malformed" | "position_malformed"> {
  const args = parseProposalsAsked(given);
  if (!args.ok) return args;
  const { request, after, limit, aside, about } = args.value;
  const own = ctx.class === "assistant" ? ctx.caller : null;
  if (own === null && !isMember(ctx)) return accept({ items: [], next: null });
  const isFor = (row: Row): boolean =>
    own === null ? isTheirs(state, ctx, row) : row.member === null && row.proposer === own;
  const told = toldTo(state, ctx);
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after}`);
    // Of one decided since, what was proposed may have gone with a document.
    const proposal = heldOrNone<AnalysisProposal>(state, heldAs.proposal(after));
    if (row === undefined || !isFor(row) || proposal === null || told(row, proposal) === null)
      return refuse("position_malformed");
    if (!(await seen(state, ctx, row, proposal))) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state
    .rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE iif(${aside ? 1 : 0}, set_aside IS NOT NULL, taken_at IS NULL AND set_aside IS NULL) AND seq > ${position} AND (${request} IS NULL OR request = ${request}) ORDER BY seq`,
    )
    .filter(
      (row) =>
        isFor(row) && isMadeAbout(state.work, ctx, { by: text(row.proposer), project: textOrNull(row.project) }, about),
    );
  const items: OpenProposal<AnalysisProposal>[] = [];
  for (const row of rows) {
    // Of one set aside, what was proposed may have gone with a document.
    const proposal = heldOrNone<AnalysisProposal>(state, heldAs.proposal(text(row.id)));
    const one = told(row, proposal);
    if (proposal === null || one === null || !(await seen(state, ctx, row, proposal))) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal,
      by: text(row.proposer) as OpenProposal<AnalysisProposal>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
      ...(aside && one.aside !== undefined ? { aside: one.aside } : {}),
      ...(aside && row.taken_at !== null
        ? { taken: { by: text(row.taken_by) as SetAside["by"], at: text(row.taken_at) as Instant } }
        : {}),
    });
  }
  return accept({ items, next: null });
}

/** Which proposals an act decides: those open alone, or one set aside too, which a member may still take up. */
type Which = "open" | "untaken";

/** Whether a proposal is a member's to be told of and to decide, by whose it is alone: sent by no other member, and the
 *  assistant may suggest to them what it is, as their own suggestions are on or they asked for it. One that a member sent
 *  goes by their switch. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
function isTheirs(state: ProposalsState, { caller }: CallContext, { member, request }: Row): boolean {
  if (member !== null) return text(member) === caller && mayBeSuggested(state, caller, null);
  return mayBeSuggested(state, caller, textOrNull(request));
}

/** A proposal that is still for the caller to decide, by all that is told without asking what it names of a capture:
 *  held and not decided so, read in no file that gave way since, and theirs (`isTheirs`); else `null`. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
function rowFor(state: ProposalsState, ctx: CallContext, id: string, which: Which): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id} AND taken_at IS NULL`);
  if (row === undefined || (which === "open" && row.set_aside !== null)) return null;
  return isReadStill(state, row) && isTheirs(state, ctx, row) ? row : null;
}

/** The proposal of that id where the caller may decide it, or `null`: held and not decided so, naming nothing and resting
 *  on nothing they may not see, and theirs (`isTheirs`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function decidable(
  state: ProposalsState,
  ctx: CallContext,
  id: string,
  which: Which,
): Promise<AnalysisProposal | null> {
  const row = rowFor(state, ctx, id, which);
  const proposal = row === null ? null : heldOrNone<AnalysisProposal>(state, heldAs.proposal(id));
  if (row === null || proposal === null || toldTo(state, ctx)(row, proposal) === null) return null;
  return (await seen(state, ctx, row, proposal)) ? proposal : null;
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: it is no longer open, and is kept with
 *  who set it aside, when and why, for a member to take up later or not. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideProposalRun(
  state: ProposalsState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "not_a_member" | "text_malformed" | "proposal_unknown"> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args.value;
  if (reason !== null && beginsWithAddress(reason)) return textRefused("reason", reason);
  if ((await decidable(state, ctx, proposal, "open")) === null) return refuse("proposal_unknown");
  const aside = { by: ctx.caller, at: state.now(), reason };
  // Refused where another act decided the proposal while this one was judged.
  return state.transact(ctx, (tx) =>
    setAside(tx, proposal, aside) ? accept({ proposal, ...aside }) : refuse("proposal_unknown"),
  );
}

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words, performing what it
 *  proposes with that act's checks: a recipe by creating the calculation, a table's types or structure by declaring the
 *  table, an explanation of lint by recording the member's note, the uptake marked in the act's own transaction. A
 *  proposal is taken up only by a member whose suggestions are on or who asked for it, and one a member sent only by that
 *  member; one the assistant sent names no member, so any for whom that is so may, but where whoever asked has theirs
 *  off. The assistant never accepts. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export async function acceptProposalRun(state: ProposalsState, ctx: CallContext, given: unknown) {
  const args = parseAcceptAnalysisProposal(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason);
  const id = args.value.proposal;
  const proposed = await decidable(state, ctx, id, "untaken");
  if (proposed === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(kindOf(proposed), args.value.taken);
  if (!uptake.ok) return refuse("own_words_required");
  const asProposed = uptake.value.uptake === "as_proposed";
  const content = await judged(state, ctx, asProposed ? proposed : uptake.value.content, asProposed);
  if (typeof content === "string") {
    if (content === "arguments_malformed") return refuse("arguments_malformed");
    return refuse(content === "table_unknown" ? "input_unknown" : content);
  }
  if ("ok" in content) return content;
  const held = asHeld(state, content);
  const kept = "content" in uptake.value ? { ...uptake.value, content: held } : uptake.value;
  const behind = "content" in uptake.value ? await behindProposal(state, ctx, held) : accept(null);
  if (!behind.ok) return behind;
  const taking: Taking = { id, uptake: kept as unknown as Taking["uptake"], reason, behind: behind.value };
  const open = () => (rowFor(state, ctx, id, "untaken") === null ? "proposal_unknown" : null);
  const mark = (tx: Transaction, made: string | null) =>
    takeUp(state, joinTransaction(tx, state.store), ctx, taking, made);
  if ("types" in content || "structure" in content) {
    const declared = await takeUpTable<"proposal_unknown">(state.datasets, ctx, {
      makes: "types" in content ? { types: content.types } : { table: declaration(content.structure) },
      open,
      mark,
    });
    return !declared.ok && declared.code === "table_unknown" ? refuse("input_unknown") : declared;
  }
  if ("recipe" in content) {
    const project = textOrNull(rowFor(state, ctx, id, "untaken")?.project) as Id<string> | null;
    return takeUpInAnalysis<"proposal_unknown">(state.analysis, ctx, {
      // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
      makes: { recipe: content.recipe, methodNote: reason, project },
      open,
      mark,
    });
  }
  const { words: note, ...finding } = content.lint;
  return takeUpInAnalysis<"proposal_unknown">(state.analysis, ctx, {
    makes: { noted: { ...finding, note } },
    open,
    mark,
  });
}

/** What a proposed structure declares: a capture's extent and header, every column text with no role. */
const declaration = ({
  capture,
  extent,
  header,
  said,
}: Extract<AnalysisProposal, { structure: unknown }>["structure"]): DeclareGiven => ({
  capture,
  extent,
  columns: header.map((name) => ({
    name,
    type: "string",
    role: null,
    resolves: null,
    unit: null,
    combinedMeasure: false,
    locale: null,
  })),
  header,
  vintage: null,
  focus: null,
  said: said ?? null,
});

/** What declares a table, as `declareTable` of `substrate/datasets` takes it. */
type DeclareGiven = TableGiven & {
  readonly capture: string;
  readonly header: readonly string[];
  readonly focus: null;
};
