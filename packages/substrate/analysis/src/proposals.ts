// What the assistant proposes in analysis, held apart and labeled as the machine's until a member takes it up: a recipe
// for a member's question, a table's types or structure, an explanation of lint; the member's act that takes one up,
// performing what it proposes as the member's own, the uptake kept; and the member's act that sets one aside.
import { contactCutter } from "@civicsmith/found-jurisdictions";
import type { Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Actor, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  judgeUptake,
  newProposalId,
  type OpenProposal,
  type ProposalSetAside,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import {
  type Column,
  isTableSaid,
  type SourceExtent,
  type TableGiven,
  type TableKey,
  type TableSaid,
  takeUpTable,
} from "@civicsmith/substrate-datasets";
import type { Page } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
import type { AnalysisProposal, CalculationId, InputRef } from "../contract.ts";
import { hypothesisFence } from "./acts.ts";
import { keepNames } from "./behind.ts";
import { judgeCalculation } from "./calculations.ts";
import { asFilesStand, heldOutOfUse, readCapture } from "./citations.ts";
import { askedOf } from "./compute.ts";
import { contactRefused } from "./contacts.ts";
import { ANALYSIS_WORK_KINDS, isColumn, LINT_KINDS, oneOf, parseAcceptAnalysisProposal } from "./declare.ts";
import { behindOf } from "./documents.ts";
import { heldAs, heldOf, hold } from "./held.ts";
import { calculationRow, countedSeen, inputsOf, refSeen } from "./inputs.ts";
import { isTableThen } from "./noted.ts";
import { accept, refuse } from "./outcome.ts";
import { textRefused } from "./refusals.ts";
import { isObject, keysAre, memberReason, shaKey, text, textOrNull } from "./shapes.ts";
import { namesHeld } from "./sheet-names.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { BEHIND, PROPOSAL } from "./tables.ts";
import { setAside, type Taking, takeUp } from "./uptake.ts";
import { judgeLintNote, sheetOfWorkbook } from "./workbooks.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Whether a member has switched the suggestions on, as the reader answers now; off while there is no reader. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
const suggestionsOn = (state: AnalysisState, member: Actor): boolean => state.suggestions?.(member) === true;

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
const tableSeen = (state: AnalysisState, ctx: CallContext, key: string | null): boolean =>
  key !== null && countedSeen(state, ctx, { table: key as TableKey }) !== null;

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
 *  that takes it up judges them. A member's own edit is judged by the act it performs, with that act's codes. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
function judged(state: AnalysisState, ctx: CallContext, value: unknown, proposed: boolean): Judged {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  if (isObject(value.recipe)) {
    const p = value.recipe;
    if (!keysAre(p, ["question", "kind", "terms", "period", "inputs", "recipe"])) return "arguments_malformed";
    if (typeof p.question !== "string" || typeof p.kind !== "string" || !Array.isArray(p.inputs) || !isObject(p.recipe))
      return "arguments_malformed";
    const inputs = inputsOf(p.inputs);
    if (inputs === null || (proposed && inputs.some((input) => "figure" in input.ref))) return "arguments_malformed";
    if (proposed && !inputs.every((input) => refSeen(state, ctx, input.ref))) return "table_unknown";
    const { question, kind, terms, period, recipe } = p;
    if (proposed) {
      const asked = askedOf({ question, kind, terms, period, inputs, recipe, threshold: null });
      // A period it proposes is a suggestion, which the member accepts by taking the proposal up; nobody asked for it.
      // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
      if ("ok" in asked || asked.terms.figures.resolution.by === "asked") return "arguments_malformed";
    }
    return { recipe: p as unknown as Extract<AnalysisProposal, { recipe: unknown }>["recipe"] };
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
      const contact = isQuoted ? contactRefused(state, [{ field: "words", words: standing.words, input: null }]) : null;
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
    const row = calculationRow(state, ctx, String(p.calculation));
    if (row === null || row.workbook === null) return "workbook_unknown";
    if (proposed && !oneOf(LINT_KINDS, p.kind)) return "arguments_malformed";
    if (proposed && memberReason(p.words) === null) return textRefused("note", p.words);
    return { lint: p as unknown as Extract<AnalysisProposal, { lint: unknown }>["lint"] };
  }
  return "arguments_malformed";
}

/** What is proposed as it is held: something may be left out of the name of a sheet, which a finding of lint names as its
 *  workbook holds it, and of a table's headings, which are left as `substrate/datasets` leaves them. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
async function asHeld(state: AnalysisState, ctx: CallContext, proposal: AnalysisProposal): Promise<AnalysisProposal> {
  const { cut } = contactCutter(state.jurisdiction().view);
  if ("lint" in proposal) {
    const { lint } = proposal;
    return { lint: { ...lint, sheet: (await sheetOfWorkbook(state, ctx, lint)) ?? cut(lint.sheet) } };
  }
  if (!("structure" in proposal)) return proposal;
  const { extent, header } = proposal.structure;
  return {
    structure: {
      ...proposal.structure,
      extent: "sheet" in extent ? { ...extent, sheet: cut(extent.sheet) } : extent,
      header: namesHeld(header, cut),
    },
  };
}

/** What judging a proposal answers where it names something not held, or that the call may not see. */
const UNSEEN: readonly string[] = ["table_unknown", "workbook_unknown"];

/** What stands behind what is proposed, or taken up in its place, to be kept with it: the document of its capture and of
 *  what says how settled its data is, and what stands behind each input, table or workbook it names. */
export async function behindProposal(
  state: AnalysisState,
  ctx: CallContext,
  proposal: AnalysisProposal,
): Promise<readonly string[]> {
  if (!("structure" in proposal)) return behindOf(state, ctx, namedIn(proposal));
  const { capture, said } = proposal.structure;
  const read = await readCapture(state, ctx, capture, 0, "table_over");
  const standing = said?.standing;
  return [
    ...(read.ok ? [read.value.document] : []),
    ...(standing && "passage" in standing ? [standing.passage.document] : []),
  ];
}

/** What a proposal names of what is held, but for a capture. */
function namedIn(proposal: Exclude<AnalysisProposal, { structure: unknown }>): {
  readonly refs: readonly InputRef[];
  readonly ids: readonly string[];
} {
  if ("lint" in proposal) return { refs: [], ids: [proposal.lint.calculation] };
  if ("recipe" in proposal) return { refs: (inputsOf(proposal.recipe.inputs) ?? []).map(({ ref }) => ref), ids: [] };
  const { table, columns } = proposal.types;
  const through = columns.flatMap(({ resolves }) => (resolves && "crosswalk" in resolves ? [resolves.crosswalk] : []));
  return { refs: [table, ...through].map((key) => ({ table: key })), ids: [] };
}

/** Whether each table that what is proposed names is the one it was proposed of (`holder` is what it is noted under). */
const areTablesThen = (state: AnalysisState, holder: string, proposal: AnalysisProposal): boolean =>
  "structure" in proposal ||
  namedIn(proposal).refs.every((ref) => !("table" in ref) || isTableThen(state, holder, ref.table));

/** Whether a proposal was read in no file that gave way since, and in no document deleted: of a table's structure, by
 *  the documents of its capture and of what says how settled its data is, as they are noted with it. Any other names
 *  what is asked of itself. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const isReadStill = (state: AnalysisState, { id, capture, made_at: at }: Row): boolean =>
  capture === null ||
  state
    .rows(sql`SELECT ref FROM ${BEHIND} WHERE holder = ${text(id)} AND ref <> ''`)
    .every(({ ref }) => state.standsIn(text(ref), text(at) as Instant));

/** Whether the call sees all that what is proposed names, as it was read at that instant: a figure only while the passage
 *  that a member read it in stands. A structure is read from one capture, whose document alone it is asked of. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function isNamedSeen(
  state: AnalysisState,
  ctx: CallContext,
  { holder, at }: { readonly holder: string; readonly at: Instant },
  proposal: AnalysisProposal,
): boolean {
  if ("structure" in proposal || !areTablesThen(state, holder, proposal)) return false;
  const { refs, ids } = namedIn(proposal);
  const isRefSeen = (ref: InputRef): boolean =>
    "figure" in ref ? state.reads(ctx, ref.cites, at) : refSeen(state, ctx, ref);
  return refs.every(isRefSeen) && ids.every((id) => calculationRow(state, ctx, id) !== null);
}

/** Why the capture a proposed structure is read from, or the document that says how settled its data is, may not be
 *  cited: unknown to the call, or not released for use; `null` where each may, or the proposal names none. The capture's
 *  bytes are not asked for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function captureRefused(state: AnalysisState, ctx: CallContext, proposal: AnalysisProposal) {
  if (!("structure" in proposal)) return null;
  const read = await readCapture(state, ctx, proposal.structure.capture, 0, "table_over");
  if (read.ok) {
    const says = proposal.structure.said?.standing;
    if (!says || !("passage" in says)) return null;
    const { document } = says.passage;
    return state.sees(ctx, document)
      ? heldOutOfUse(state, ctx, [document])
      : refuse<"passage_unknown", OffendingItems>("passage_unknown", { items: [document] });
  }
  const { ok: _, code, ...said } = read;
  return code === "document_not_in_use" ? refuse(code, said) : refuse("capture_unknown");
}

/** Whether the call may see everything a held proposal names, a capture held out of use since included. To a caller who
 *  may not, the proposal is as one not held: neither read nor decided. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function seen(state: AnalysisState, ctx: CallContext, row: Row, proposal: AnalysisProposal): Promise<boolean> {
  if (!isReadStill(state, row) || !areTablesThen(state, text(row.id), proposal)) return false;
  const read = judged(state, ctx, proposal, true);
  if (typeof read === "string" && UNSEEN.includes(read)) return false;
  // Asked of one held before a rule that refuses it now, too.
  const refused = await captureRefused(state, ctx, proposal);
  return refused?.code !== "capture_unknown" && refused?.code !== "passage_unknown";
}

/** Whether what the call sends is machine work, as the table keeps it: whatever no member sent in their own session. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const isMachine = (ctx: CallContext): 0 | 1 => (ctx.class === "interface" ? 0 : 1);

/** Receives a proposal from the route that did the work, and holds it apart under its own new id, labeled as the
 *  proposer's, until a member takes it up; refused where the calling member has not switched suggestions on. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:mm1ddk — The assistant produces no figure from its own knowledge
export async function proposeRun(
  state: AnalysisState,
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
  // is read and taken up only by members whose own suggestions are on.
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  const member = ctx.class === "interface" ? ctx.caller : null;
  if (member !== null && !suggestionsOn(state, member)) return refuse("suggestions_off");
  const proposal = judged(state, ctx, args.value.proposal, true);
  if (typeof proposal === "string") return refuse(proposal);
  if ("ok" in proposal) return proposal;
  const read = await asFilesStand(
    state,
    async () => {
      const refused = await captureRefused(state, ctx, proposal);
      if (refused !== null) return refused;
      const content = await asHeld(state, ctx, proposal);
      return accept({ content, behind: await behindProposal(state, ctx, content) });
    },
    (one) => (one.ok ? one.value.behind : []),
  );
  if (!read.ok) return read;
  const { content, behind } = read.value;
  const id = newProposalId(state.work);
  const capture = "structure" in proposal ? proposal.structure.capture : null;
  state.write(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, capture, proposer, machine, member, made_at) VALUES (${id}, ${args.value.request}, ${capture}, ${ctx.caller}, ${isMachine(ctx)}, ${member}, ${state.nowOf(behind)})`,
    );
    hold(tx, heldAs.proposal(id), content);
    keepNames(tx, id, behind);
  });
  return accept({ proposal: id });
}

/** The work kind a proposal is of. */
const kindOf = (proposal: AnalysisProposal) =>
  "recipe" in proposal ? ANALYSIS_WORK_KINDS[0] : "lint" in proposal ? ANALYSIS_WORK_KINDS[2] : ANALYSIS_WORK_KINDS[1];

/** A page of the proposals not yet decided, oldest first, each only where the call may see all it names. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function openAnalysisProposalsRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<OpenProposal<AnalysisProposal>>, "arguments_malformed" | "position_malformed"> {
  const args = parseOpenProposalsAsked(given);
  if (!args.ok) return args;
  const { request, after, limit } = args.value;
  if (!isMember(ctx) || !suggestionsOn(state, ctx.caller)) return accept({ items: [], next: null });
  let position = 0;
  if (after !== null) {
    const [row] = state.rows(
      sql`SELECT * FROM ${PROPOSAL} WHERE id = ${after} AND (member IS NULL OR member = ${ctx.caller})`,
    );
    if (row === undefined || !(await seen(state, ctx, row, contentOf(state, after))))
      return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE taken_at IS NULL AND set_aside IS NULL AND seq > ${position} AND (${request} IS NULL OR request = ${request}) AND (member IS NULL OR member = ${ctx.caller}) ORDER BY seq`,
  );
  const items: OpenProposal<AnalysisProposal>[] = [];
  for (const row of rows) {
    const proposal = contentOf(state, text(row.id));
    if (!(await seen(state, ctx, row, proposal))) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal,
      by: text(row.proposer) as OpenProposal<AnalysisProposal>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
    });
  }
  return accept({ items, next: null });
}

/** What a held proposal proposes. */
const contentOf = (state: AnalysisState, id: string): AnalysisProposal =>
  heldOf<AnalysisProposal>(state, heldAs.proposal(id));

/** A proposal that is still for the caller to decide, by all that is told without asking what it names of a capture:
 *  held and undecided, read in no file that gave way since, sent by no other member, and their own suggestions on; else
 *  `null`. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
function openRow(state: AnalysisState, ctx: CallContext, id: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id} AND taken_at IS NULL AND set_aside IS NULL`);
  if (row === undefined || !suggestionsOn(state, ctx.caller) || !isReadStill(state, row)) return null;
  return row.member === null || text(row.member) === ctx.caller ? row : null;
}

/** The proposal of that id where the caller may decide it, or `null`: held and undecided, naming nothing they may not
 *  see, sent by no other member, and their own suggestions on. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function decidable(state: AnalysisState, ctx: CallContext, id: string): Promise<AnalysisProposal | null> {
  const row = openRow(state, ctx, id);
  if (row === null) return null;
  const proposal = contentOf(state, id);
  return (await seen(state, ctx, row, proposal)) ? proposal : null;
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: it is no longer open and is never taken
 *  up, and is kept with who set it aside, when and why. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideProposalRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "not_a_member" | "text_malformed" | "proposal_unknown"> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args.value;
  if (reason !== null && beginsWithAddress(reason)) return textRefused("reason", reason);
  if ((await decidable(state, ctx, proposal)) === null) return refuse("proposal_unknown");
  const aside = { by: ctx.caller, at: state.now(), reason };
  // Refused where another act decided the proposal while this one was judged.
  return state.transact(ctx, (tx) =>
    setAside(tx, proposal, aside) ? accept({ proposal, ...aside }) : refuse("proposal_unknown"),
  );
}

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words, performing what it
 *  proposes with that act's checks: a recipe by creating the calculation, a table's types or structure by declaring the
 *  table, an explanation of lint by recording the member's note, the uptake marked in the act's own transaction. A
 *  proposal is taken up only by a member whose suggestions are on, and one a member sent only by that member; one the
 *  assistant sent names no member, so any whose suggestions are on may. The assistant never accepts. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export async function acceptProposalRun(state: AnalysisState, ctx: CallContext, given: unknown) {
  const args = parseAcceptAnalysisProposal(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason);
  const id = args.value.proposal;
  const proposed = await decidable(state, ctx, id);
  if (proposed === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(kindOf(proposed), args.value.taken);
  if (!uptake.ok) return refuse("own_words_required");
  const asProposed = uptake.value.uptake === "as_proposed";
  const content = judged(state, ctx, asProposed ? proposed : uptake.value.content, asProposed);
  if (typeof content === "string") {
    if (content === "arguments_malformed") return refuse("arguments_malformed");
    return refuse(content === "table_unknown" ? "input_unknown" : content);
  }
  if ("ok" in content) return content;
  const held = await asHeld(state, ctx, content);
  const kept = "content" in uptake.value ? { ...uptake.value, content: held } : uptake.value;
  const behind = "content" in uptake.value ? await behindProposal(state, ctx, held) : null;
  const taking: Taking = { id, uptake: kept as unknown as Taking["uptake"], reason, behind };
  if ("types" in content || "structure" in content) {
    const declared = await takeUpTable<"proposal_unknown">(state.datasets, ctx, {
      makes: "types" in content ? { types: content.types } : { table: declaration(content.structure) },
      open: () => (openRow(state, ctx, id) === null ? "proposal_unknown" : null),
      mark: (tx, made) => takeUp(state, joinTransaction(tx, state.store), ctx, taking, made),
    });
    return !declared.ok && declared.code === "table_unknown" ? refuse("input_unknown") : declared;
  }
  let act: (tx: Transaction) => CalculationId | null;
  if ("recipe" in content) {
    const p = content.recipe;
    const fence = hypothesisFence(state, [p.inputs]);
    if (fence !== null) return fence;
    const created = await judgeCalculation(state, ctx, {
      question: p.question,
      terms: p.terms,
      period: p.period,
      kind: p.kind,
      inputs: p.inputs,
      recipe: p.recipe,
      threshold: null,
      methodNote: reason,
      evidenceOf: [],
      focus: null,
    });
    if (!created.ok) return created;
    act = created.value;
  } else {
    // The finding is known by the sheet's name as it is held.
    const p = "lint" in held ? held.lint : content.lint;
    const noted = judgeLintNote(state, ctx, {
      calculation: p.calculation,
      kind: p.kind,
      sheet: p.sheet,
      cell: p.cell,
      note: p.words,
    });
    if (!noted.ok) return noted;
    act = (tx) => {
      noted.value.write(tx);
      return null;
    };
  }
  // Refused where the proposal was decided, its file gave way or the member's suggestions were switched off, while this
  // one was judged.
  if (openRow(state, ctx, id) === null) return refuse("proposal_unknown");
  return state.transact(ctx, (tx) => {
    const made = act(tx);
    const taken = takeUp(state, tx, ctx, taking, made);
    return taken.ok ? accept({ made }) : taken;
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
