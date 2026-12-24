// What the assistant proposes in analysis, held apart and labeled as the machine's until a member takes it up: a recipe
// for a member's question, a table's types or structure, an explanation of lint; the member's act that takes one up,
// performing what it proposes as the member's own, the uptake kept; and the member's act that sets one aside.
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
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
import type { Page } from "@civicsmith/substrate-entities";
import type { AnalysisProposal, CalculationId, Column, SourceExtent, TableKey } from "../contract.ts";
import { hypothesisFence } from "./acts.ts";
import { judgeCalculation } from "./calculations.ts";
import { readCapture } from "./citations.ts";
import { askedOf } from "./compute.ts";
import { isColumn, judgeTable, sourceExtent, tableRow } from "./datasets.ts";
import { ANALYSIS_WORK_KINDS, LINT_KINDS, oneOf, parseAcceptAnalysisProposal } from "./declare.ts";
import { calculationRow, inputsOf, refSeen } from "./inputs.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, keysAre, memberText, shaKey, text, textOrNull } from "./shapes.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { PROPOSAL } from "./tables.ts";
import { setAside, type Taking, takeUp } from "./uptake.ts";
import { judgeLintNote } from "./workbooks.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Whether a member has switched the suggestions on, as the reader answers now; off while there is no reader. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
const suggestionsOn = (state: AnalysisState, member: Actor): boolean => state.suggestions?.(member) === true;

type Judged = AnalysisProposal | "arguments_malformed" | "table_unknown" | "workbook_unknown";

/** A proposal from outside, judged against what the call may see: its inputs, its table (and any crosswalk's table a
 *  column names) or its workbook must be material the member brought or chose, which the call sees; its capture is asked
 *  for apart (`captureRefused`). One sent to be held (`proposed`) has every part of its type, and carries no figure: a
 *  recipe's input written as a figure is refused, since its value would be the model's. A member's own edit is judged
 *  by the act it performs, with that act's codes. */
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
    if (!inputs.every((input) => refSeen(state, ctx, input.ref))) return "table_unknown";
    const { question, kind, terms, period, recipe } = p;
    if (proposed && "ok" in askedOf({ question, kind, terms, period, inputs, recipe, threshold: null }))
      return "arguments_malformed";
    return { recipe: p as unknown as Extract<AnalysisProposal, { recipe: unknown }>["recipe"] };
  }
  if (isObject(value.types)) {
    const p = value.types;
    if (!keysAre(p, ["table", "columns"]) || !Array.isArray(p.columns)) return "arguments_malformed";
    const key = shaKey(p.table);
    if (key === null || tableRow(state, ctx, key) === null) return "table_unknown";
    if (proposed) {
      const crosswalks = p.columns.flatMap((one) =>
        isObject(one) && isObject(one.resolves) && "crosswalk" in one.resolves ? [shaKey(one.resolves.crosswalk)] : [],
      );
      if (crosswalks.some((one) => one === null || tableRow(state, ctx, one) === null)) return "table_unknown";
      if (!p.columns.every(isColumn)) return "arguments_malformed";
    }
    return { types: { table: key as TableKey, columns: p.columns as readonly Column[] } };
  }
  if (isObject(value.structure)) {
    const p = value.structure;
    if (!keysAre(p, ["capture", "extent", "header"]) || !Array.isArray(p.header)) return "arguments_malformed";
    const capture = shaKey(p.capture);
    const extent = sourceExtent(p.extent);
    if (capture === null || extent === null || !p.header.every((name) => typeof name === "string"))
      return "arguments_malformed";
    return { structure: { capture: capture as never, extent, header: p.header as readonly string[] } };
  }
  if (isObject(value.lint)) {
    const p = value.lint;
    if (!keysAre(p, ["calculation", "kind", "sheet", "cell", "words"])) return "arguments_malformed";
    if (![p.calculation, p.kind, p.sheet, p.cell, p.words].every((one) => typeof one === "string"))
      return "arguments_malformed";
    const row = calculationRow(state, ctx, String(p.calculation));
    if (row === null || row.workbook === null) return "workbook_unknown";
    if (proposed && !oneOf(LINT_KINDS, p.kind)) return "arguments_malformed";
    return { lint: p as unknown as Extract<AnalysisProposal, { lint: unknown }>["lint"] };
  }
  return "arguments_malformed";
}

/** What judging a proposal answers where it names something not held, or that the call may not see. */
const UNSEEN: readonly string[] = ["table_unknown", "workbook_unknown"];

/** Why the capture a proposed structure is read from may not be cited: unknown to the call, or not released for use;
 *  `null` where it may, or the proposal names none. Its bytes are not asked for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function captureRefused(state: AnalysisState, ctx: CallContext, proposal: AnalysisProposal) {
  if (!("structure" in proposal)) return null;
  const read = await readCapture(state, ctx, proposal.structure.capture, 0, "table_over");
  if (read.ok) return null;
  const { ok: _, code, ...said } = read;
  return code === "document_not_in_use" ? refuse(code, said) : refuse("capture_unknown");
}

/** Whether the call may see everything a held proposal names, a capture held out of use since included. To a caller who may not, the proposal is as one not held:
 *  neither read nor decided. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function seen(state: AnalysisState, ctx: CallContext, held: AnalysisProposal): Promise<boolean> {
  const read = judged(state, ctx, held, true);
  if (typeof read === "string") return !UNSEEN.includes(read);
  return (await captureRefused(state, ctx, read))?.code !== "capture_unknown";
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
  | "suggestions_off"
  | "table_unknown"
  | "capture_unknown"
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
  const refused = await captureRefused(state, ctx, proposal);
  if (refused !== null) return refused;
  const id = newProposalId(state.work);
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (id, request, proposal, proposer, machine, member, made_at) VALUES (${id}, ${args.value.request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${ctx.caller}, ${isMachine(ctx)}, ${member}, ${state.now()})`,
    ),
  );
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
      sql`SELECT seq, proposal FROM ${PROPOSAL} WHERE id = ${after} AND (member IS NULL OR member = ${ctx.caller})`,
    );
    if (row === undefined || !(await seen(state, ctx, json<AnalysisProposal>(row.proposal))))
      return refuse("position_malformed");
    position = Number(row.seq);
  }
  const rows = state.rows(
    sql`SELECT * FROM ${PROPOSAL} WHERE uptake IS NULL AND set_aside IS NULL AND seq > ${position} AND (${request} IS NULL OR request = ${request}) AND (member IS NULL OR member = ${ctx.caller}) ORDER BY seq`,
  );
  const items: OpenProposal<AnalysisProposal>[] = [];
  for (const row of rows) {
    const held = json<AnalysisProposal>(row.proposal);
    if (!(await seen(state, ctx, held))) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.id) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: held,
      by: text(row.proposer) as OpenProposal<AnalysisProposal>["by"],
      machine: Number(row.machine) === 1,
      at: text(row.made_at) as Instant,
    });
  }
  return accept({ items, next: null });
}

/** The proposal of that id where the caller may decide it, or `null`: held and undecided, naming nothing they may not see,
 *  sent by no other member, and their own suggestions on. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:p80hn5 — A fact from a public document follows that document's visibility
async function decidable(state: AnalysisState, ctx: CallContext, id: string): Promise<AnalysisProposal | null> {
  const [row] = state.rows(
    sql`SELECT proposal, member FROM ${PROPOSAL} WHERE id = ${id} AND uptake IS NULL AND set_aside IS NULL`,
  );
  if (row === undefined || !suggestionsOn(state, ctx.caller)) return null;
  if (row.member !== null && text(row.member) !== ctx.caller) return null;
  const held = json<AnalysisProposal>(row.proposal);
  return (await seen(state, ctx, held)) ? held : null;
}

/** Sets a proposal aside as the member's own act, writing nothing it proposes: it is no longer open and is never taken
 *  up, and is kept with who set it aside, when and why. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export async function setAsideProposalRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<ProposalSetAside, "arguments_malformed" | "not_a_member" | "proposal_unknown"> {
  const args = parseSettingAside(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { proposal, reason } = args.value;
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
  const reason = memberText(args.value.reason);
  if (reason === null) return refuse("text_malformed", { detail: "reason" });
  const held = await decidable(state, ctx, args.value.proposal);
  if (held === null) return refuse("proposal_unknown");
  const uptake = judgeUptake(kindOf(held), args.value.taken);
  if (!uptake.ok) return refuse("own_words_required");
  const asProposed = uptake.value.uptake === "as_proposed";
  const content = judged(state, ctx, asProposed ? held : uptake.value.content, asProposed);
  if (typeof content === "string") {
    if (content === "arguments_malformed") return refuse("arguments_malformed");
    return refuse(content === "table_unknown" ? "input_unknown" : content);
  }
  let act: (tx: Transaction) => CalculationId | TableKey | null;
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
  } else if ("types" in content || "structure" in content) {
    if (state.hypothesis === null) return refuse("hypotheses_unreadable");
    const declared = await judgeTable(state, ctx, declaration(state, ctx, content));
    if (!declared.ok) return declared;
    const { key, write } = declared.value;
    act = (tx) => {
      write(tx);
      return key as string as TableKey;
    };
  } else {
    const p = content.lint;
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
  const taking: Taking = { id: args.value.proposal, uptake: uptake.value as unknown as Taking["uptake"], reason };
  // Refused where another acceptance took the proposal up while this one was judged, the act undone with it.
  return state.transact(ctx, (tx) => {
    const made = act(tx);
    const taken = takeUp(state, tx, ctx, taking, made);
    return taken.ok ? accept({ made }) : taken;
  });
}

/** What a table's types or structure declare: a held table's capture, extent, header, vintage and focus with the types
 *  proposed; or a capture's extent and header, every column text with no role. */
function declaration(
  state: AnalysisState,
  ctx: CallContext,
  content: Extract<AnalysisProposal, { types: unknown }> | Extract<AnalysisProposal, { structure: unknown }>,
) {
  if ("structure" in content) {
    const { capture, extent, header } = content.structure;
    return {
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
    };
  }
  const row = tableRow(state, ctx, content.types.table);
  if (row === null) throw new TypeError("analysis: a judged table was not seen");
  return {
    capture: text(row.capture),
    extent: json<SourceExtent>(row.extent),
    columns: content.types.columns as readonly unknown[],
    header: json<readonly string[]>(row.header),
    vintage: row.vintage === null ? null : json<JsonValue>(row.vintage),
    focus: row.focus === null ? null : text(row.focus),
  };
}
