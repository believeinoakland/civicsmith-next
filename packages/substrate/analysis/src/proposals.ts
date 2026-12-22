// What the assistant proposes in analysis, held apart and labeled as the machine's until a member takes it up: a recipe
// for a member's question, a table's types or structure, an explanation of lint; the member's act that takes one up,
// performing what it proposes as the member's own, the uptake kept; and each member's switch of the suggestions.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { judgeUptake } from "@civicsmith/kernel-work";
import type { AnalysisProposal, CalculationId, Column, SourceExtent, TableKey } from "../contract.ts";
import { hypothesisFence } from "./acts.ts";
import { createFrom } from "./calculations.ts";
import { declareFrom, sourceExtent, tableRow } from "./datasets.ts";
import { ANALYSIS_WORK_KINDS, parseAcceptance, parseProposed, parseSwitchSuggestions } from "./declare.ts";
import { calculationRow, inputsOf, refSeen } from "./inputs.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, keysAre, shaKey, text } from "./shapes.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { PROPOSAL, SUGGESTIONS } from "./tables.ts";
import { noteLintRun } from "./workbooks.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Whether a member has switched the suggestions on: the latest switch, and off with none. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
function suggestionsOn(state: AnalysisState, member: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${SUGGESTIONS} WHERE member = ${member} ORDER BY seq DESC LIMIT 1`,
  );
  return row !== undefined && Number(row.switched_on) === 1;
}

type Judged = AnalysisProposal | "arguments_malformed" | "table_unknown" | "capture_unknown" | "workbook_unknown";

/** A proposal from outside, judged against what the call may see: its inputs, its table, its capture or its workbook
 *  must be material the member brought or chose, which the call sees. Words the machine wrote (`machine`) carry no
 *  figure: a recipe's input written as a figure is refused, since its value would be the model's. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
async function judged(state: AnalysisState, ctx: CallContext, value: unknown, machine: boolean): Promise<Judged> {
  if (!isObject(value) || Object.keys(value).length !== 1) return "arguments_malformed";
  if (isObject(value.recipe)) {
    const p = value.recipe;
    if (!keysAre(p, ["question", "kind", "terms", "period", "inputs", "recipe"])) return "arguments_malformed";
    if (typeof p.question !== "string" || typeof p.kind !== "string" || !Array.isArray(p.inputs) || !isObject(p.recipe))
      return "arguments_malformed";
    const inputs = inputsOf(p.inputs);
    if (inputs === null || (machine && inputs.some((input) => "figure" in input.ref))) return "arguments_malformed";
    if (!inputs.every((input) => refSeen(state, ctx, input.ref))) return "table_unknown";
    return { recipe: p as unknown as Extract<AnalysisProposal, { recipe: unknown }>["recipe"] };
  }
  if (isObject(value.types)) {
    const p = value.types;
    if (!keysAre(p, ["table", "columns"]) || !Array.isArray(p.columns)) return "arguments_malformed";
    const key = shaKey(p.table);
    if (key === null || tableRow(state, ctx, key) === null) return "table_unknown";
    return { types: { table: key as TableKey, columns: p.columns as readonly Column[] } };
  }
  if (isObject(value.structure)) {
    const p = value.structure;
    if (!keysAre(p, ["capture", "extent", "header"]) || !Array.isArray(p.header)) return "arguments_malformed";
    const capture = shaKey(p.capture);
    const extent = sourceExtent(p.extent);
    if (capture === null || extent === null || !p.header.every((name) => typeof name === "string"))
      return "arguments_malformed";
    const seen = await state.captures(ctx, capture as never, 1);
    if (!seen.ok) return "capture_unknown";
    return { structure: { capture: capture as never, extent, header: p.header as readonly string[] } };
  }
  if (isObject(value.lint)) {
    const p = value.lint;
    if (!keysAre(p, ["calculation", "kind", "sheet", "cell", "words"])) return "arguments_malformed";
    if (![p.calculation, p.kind, p.sheet, p.cell, p.words].every((one) => typeof one === "string"))
      return "arguments_malformed";
    const row = calculationRow(state, ctx, String(p.calculation));
    if (row === null || row.workbook === null) return "workbook_unknown";
    return { lint: p as unknown as Extract<AnalysisProposal, { lint: unknown }>["lint"] };
  }
  return "arguments_malformed";
}

/** Receives a proposal from the route that did the work, and holds it apart under its request, labeled as the
 *  proposer's, until a member takes it up; refused for a member who has not switched suggestions on. A request already
 *  taken up is not replaced. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:mm1ddk — The assistant produces no figure from its own knowledge
export async function proposeRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly held: true },
  "arguments_malformed" | "suggestions_off" | "table_unknown" | "capture_unknown" | "workbook_unknown"
> {
  const args = parseProposed(given);
  if (!args.ok) return args;
  // A member's own call names the member; an assistant's names its credential, and its member is judged at uptake.
  const member = ctx.class === "interface" ? ctx.caller : null;
  if (member !== null && !suggestionsOn(state, member)) return refuse("suggestions_off");
  const proposal = await judged(state, ctx, args.value.proposal, true);
  if (typeof proposal === "string") return refuse(proposal);
  const request = args.value.request;
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PROPOSAL} (request, proposal, proposer, member, made_at) VALUES (${request}, ${canonicalJson(proposal as unknown as JsonValue)}, ${ctx.caller}, ${member}, ${state.now()}) ON CONFLICT (request) DO UPDATE SET proposal = excluded.proposal, proposer = excluded.proposer, member = excluded.member, made_at = excluded.made_at WHERE uptake IS NULL`,
    ),
  );
  return accept({ held: true as const });
}

/** The work kind a proposal is of. */
const kindOf = (proposal: AnalysisProposal) =>
  "recipe" in proposal ? ANALYSIS_WORK_KINDS[0] : "lint" in proposal ? ANALYSIS_WORK_KINDS[2] : ANALYSIS_WORK_KINDS[1];

/** Takes a proposal up as the member's own act, as proposed, edited, or in the member's own words, performing what it
 *  proposes with that act's checks: a recipe by creating the calculation, a table's types or structure by declaring the
 *  table, an explanation of lint by recording the member's note. A proposal is taken up only by a member whose
 *  suggestions are on, and only one made for them. The assistant never accepts. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export async function acceptProposalRun(state: AnalysisState, ctx: CallContext, given: unknown) {
  const args = parseAcceptance(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE request = ${args.value.request}`);
  if (row === undefined || row.uptake !== null) return refuse("proposal_unknown");
  if ((row.member !== null && text(row.member) !== ctx.caller) || !suggestionsOn(state, ctx.caller))
    return refuse("proposal_unknown");
  const held = json<AnalysisProposal>(row.proposal);
  const uptake = judgeUptake(kindOf(held), args.value.taken);
  if (!uptake.ok) return refuse("own_words_required");
  const asProposed = uptake.value.uptake === "as_proposed";
  const content = await judged(state, ctx, asProposed ? held : uptake.value.content, asProposed);
  if (typeof content === "string") {
    if (content === "arguments_malformed") return refuse("arguments_malformed");
    return refuse(content === "table_unknown" ? "input_unknown" : content);
  }
  let made: CalculationId | TableKey | null = null;
  if ("recipe" in content) {
    const p = content.recipe;
    const fence = hypothesisFence(state, [p.inputs]);
    if (fence !== null) return fence;
    const created = await createFrom(state, ctx, {
      question: p.question,
      terms: p.terms,
      period: p.period,
      kind: p.kind,
      inputs: p.inputs,
      recipe: p.recipe,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
    });
    if (!created.ok) return created;
    made = created.value.id;
  } else if ("types" in content || "structure" in content) {
    if (state.hypothesis === null) return refuse("hypotheses_unreadable");
    const declared = await declareFrom(state, ctx, declaration(state, ctx, content));
    if (!declared.ok) return declared;
    made = declared.value.key;
  } else {
    const p = content.lint;
    const noted = await noteLintRun(state, ctx, {
      calculation: p.calculation,
      kind: p.kind,
      sheet: p.sheet,
      cell: p.cell,
      note: p.words,
    });
    if (!noted.ok) return noted;
  }
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PROPOSAL} SET uptake = ${canonicalJson(uptake.value as unknown as JsonValue)}, taken_by = ${ctx.caller}, taken_at = ${state.now()}, made = ${made} WHERE request = ${args.value.request}`,
    ),
  );
  return accept({ made });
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

/** Switches the suggestions for the member's own account; with no act they are off. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export async function switchSuggestionsRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly on: boolean }, "arguments_malformed" | "not_a_member"> {
  const args = parseSwitchSuggestions(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTIONS} (member, switched_on, made_at) VALUES (${ctx.caller}, ${args.value.on ? 1 : 0}, ${state.now()})`,
    ),
  );
  return accept({ on: args.value.on });
}
