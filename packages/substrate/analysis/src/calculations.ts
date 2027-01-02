// Calculations: created by a member's act and evaluated at once, tried without writing, accepted by a member where a
// recompute agrees, read with their stored results, listed, exported as a spreadsheet; and what the packages above and
// below read of them: grade facts, stalings, and measured evidence of an occurrence.

import {
  type Condition,
  compareDecimals,
  type Decimal,
  decimalText,
  divide,
  type Figure,
  parseDecimal,
  parseFigure,
  type Ratio,
  type Recipe,
  type Rounding,
  ratioDefault,
  type TableField,
  type TraceStep,
} from "@civicsmith/found-calc";
import { type DateTime, isCalendarDate } from "@civicsmith/found-civil-time";
import { type WriteCell, type WriteTable, type WriteValue, writeSpreadsheet } from "@civicsmith/found-formats";
import { boundOf } from "@civicsmith/found-runtime-limits";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  parseId,
} from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type SupersessionId, supersessionSeen, supersessionsOf, type TableKey } from "@civicsmith/substrate-datasets";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
import type {
  EvidenceAsk,
  EvidenceRead,
  MeasuredEvidence,
  OccurrenceEvidence,
  PassageUndetermined,
} from "@civicsmith/substrate-obligations";
import { type EventId, keptAt, knownBy } from "@civicsmith/substrate-time";
import type {
  Calculation,
  CalculationId,
  CalculationPage,
  EvidenceOf,
  GradeFacts,
  InputDocuments,
  Recompute,
  RecomputeStatus,
  RefusedPart,
  Results,
  Staled,
  StalePosition,
  TargetReading,
  Terms,
  Threshold,
  Trial,
} from "../contract.ts";
import { focusAllowed, focusSeen, hypothesisFence } from "./acts.ts";
import { couldSee, goneNow, keepBehind, keepGone, wentBy } from "./behind.ts";
import { choiceSheet } from "./choice-sheet.ts";
import { chosenHeld, NOTHING_CHOSEN, termsHeld } from "./chosen.ts";
import { asFilesStand } from "./citations.ts";
import {
  type Asked,
  askedOf,
  type ComputeRefusal,
  compute,
  isLimitOpen,
  passagesOf,
  targetInText,
  targetRemoved,
} from "./compute.ts";
import { figuresRefused } from "./contacts.ts";
import {
  CALCULATION_ID,
  parseAcceptCalculation,
  parseCalculation,
  parseCalculationsOf,
  parseCreate,
  parseTrial,
  STALING_ID,
} from "./declare.ts";
import { documentsBehind } from "./documents.ts";
import { evidenceOf, keepEvidence, keyKnown, keysOf, type Started, startedSeen } from "./evidence.ts";
import { heldAs, heldOf, heldOrNone, hold } from "./held.ts";
import {
  bindInput,
  bindingSeen,
  calculationRow,
  countedSeen,
  gradeSeen,
  inputsHeld,
  refSeen,
  THRESHOLD_NAME,
} from "./inputs.ts";
import { judgedHeld, judgedOtherwise, toldNow } from "./judged.ts";
import { calculationTold, isRowsKept } from "./kept.ts";
import { within } from "./limits.ts";
import { notedBy } from "./noted.ts";
import { readOtherwise, withdrawnBy } from "./otherwise.ts";
import { accept, must, refuse } from "./outcome.ts";
import { base64 } from "./platform.ts";
import { areAllConcerned, type Concerned, figuresMarked, isConcerned, seesMark } from "./read-apart.ts";
import { about, CODES_OF, inputNamed, part, passedOn, sized, textRefused } from "./refusals.ts";
import { calculationsRemoved, figuresRemoved, oneEach, wentRemoved } from "./removed.ts";
import { type EvaluationRead, keepRows } from "./settings.ts";
import { idText, isObject, json, memberReason, memberText, text, textOrNull, wholeIn } from "./shapes.ts";
import { type AnalysisState, isMember, runIn, seesProject } from "./state.ts";
import { bindingRests } from "./stated.ts";
import { CALC_EVIDENCE, CALC_INPUT, CALCULATION, STALED, STALENESS_CURSOR, WORKBOOK_BINDING } from "./tables.ts";
import { foundOf, typedOf } from "./typed.ts";
import { countsUnfound, withUnfound } from "./unfound.ts";
import { countsByWithdrawn, restsOnWithdrawn } from "./withdrawn.ts";
import { keepRecompute, workedOut } from "./workbooks.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

const PAGE_MAX = 500;

/** A refusal of the computation, as an op answers it. */
const refused = ({ ok: _, code, ...said }: ComputeRefusal) => refuse(code, said);

/** A calculation held, as the call reads it: its focus only to who may see that project, and its grade and where it
 *  stands from what the call may see. */
export function calculationOf(state: AnalysisState, ctx: CallContext, row: Row): Calculation {
  const id = text(row.id);
  const inputs = inputsHeld(state, id);
  const period = json<AsJson<DateTime>>(row.period);
  const threshold = row.threshold === null ? null : json<Threshold>(row.threshold);
  const target = row.target === null ? null : json<TargetReading>(row.target);
  return {
    id: id as CalculationId,
    engine: text(row.engine) as Calculation["engine"],
    kind: textOrNull(row.kind) as Calculation["kind"],
    question: text(row.question),
    terms: termsHeld(row),
    period,
    inputs,
    recipe: heldOrNone<AsJson<Recipe>>(state, heldAs.recipe(id)),
    workbook: textOrNull(row.workbook) as Calculation["workbook"],
    threshold,
    method: text(row.method) as Calculation["method"],
    methodNote: textOrNull(row.method_note),
    evidenceOf: evidenceSeen(state, ctx, row),
    resultKey: text(row.result_key) as Calculation["resultKey"],
    results: { ...heldOf<Results>(state, heldAs.results(id)), figures: figuresHeld(state, id) },
    computedAt: text(row.computed_at) as Instant,
    target,
    ...targetInText(state, ctx, threshold),
    ...targetRemoved(state, ctx, { target, threshold, period }),
    ...figuresRemoved(state, ctx, inputs),
    grade: gradeSeen(state, ctx, row),
    passagesUndetermined: heldOf<readonly PassageUndetermined[]>(state, heldAs.passages(id)),
    status: statusSeen(state, ctx, row),
    accepted:
      row.accepted_by === null
        ? null
        : { by: text(row.accepted_by) as Calculation["by"], at: text(row.accepted_at) as Instant },
    focus: focusSeen(ctx, row.focus),
    by: text(row.author) as Calculation["by"],
    at: text(row.made_at) as Instant,
    ...typedOf(state, row, inputs, threshold),
  };
}

/** The figures a held calculation was made from, or `null` for one made before they were told. */
const figuresHeld = (state: AnalysisState, id: string): Results["figures"] =>
  heldOf<Partial<Results>>(state, heldAs.results(id)).figures ?? null;

/** What a held calculation is evidence of, in the order named: each occurrence whose obligation the call may see, and
 *  what set it running. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:p80hn5 — A fact from a public document follows that document's visibility
const evidenceSeen = (state: AnalysisState, ctx: CallContext, row: Row): readonly EvidenceOf[] =>
  state
    .rows(
      sql`SELECT obligation, occurrence, started FROM ${CALC_EVIDENCE} WHERE calculation = ${text(row.id)} ORDER BY write_order`,
    )
    .flatMap((one) => {
      const obligation = text(one.obligation) as EvidenceOf["obligation"];
      const started = one.started === null ? null : json<Started>(one.started);
      if (!state.sees(ctx, obligation) || !startedSeen(state, ctx, started, text(row.made_at) as Instant)) return [];
      const occurrence = text(one.occurrence) as EvidenceOf["occurrence"];
      return [{ obligation, occurrence: keyKnown(state, ctx, obligation, { occurrence, started }) }];
    });

/** Creates a calculation, evaluated at once, its results stored under the result key, as the member's act. */
// canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
export async function createRun(state: AnalysisState, ctx: CallContext, given: unknown) {
  const args = parseCreate(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisFence(state, [args.value.inputs, args.value.threshold]);
  if (fence !== null) return fence;
  return createFrom(state, ctx, args.value);
}

/** Creates a calculation from what is given, already parsed. */
async function createFrom(state: AnalysisState, ctx: CallContext, given: CalculationGiven) {
  const judged = await judgeCalculation(state, ctx, given);
  if (!judged.ok) return judged;
  const id = state.write(ctx, judged.value);
  const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
  if (row === undefined) throw new TypeError("analysis: a created calculation was not held");
  return accept(withUnfound(state, ctx, calculationOf(state, ctx, row)));
}

/** What a calculation is created from, already parsed. */
type CalculationGiven = Parameters<typeof askedOf>[0] & {
  readonly methodNote: string | null;
  readonly evidenceOf: readonly unknown[];
  readonly focus: string | null;
};

/** What `createCalculation` may refuse with, once its arguments are parsed. */
type CalculationRefusal =
  ComputeRefusal["code"] | ContactInText | "focus_refused" | "arguments_malformed" | "evidence_refused";

/** What writes a calculation judged, answering its id, and the documents that what it keeps was read in itself. */
type Made = { readonly write: (tx: Transaction) => CalculationId; readonly readIn: readonly string[] };

/** Judges and computes a calculation from what is given, and returns what writes it in a transaction, answering its id:
 *  the act `createCalculation` and `takeUpInAnalysis` perform. */
export async function judgeCalculation(
  state: AnalysisState,
  ctx: CallContext,
  given: CalculationGiven,
): Promise<Outcome<Made["write"], CalculationRefusal, OffendingItems>> {
  const judged = await asFilesStand(
    state,
    () => judgedOnce(state, ctx, given),
    (one) => (one.ok ? one.value.readIn : []),
  );
  return judged.ok ? accept(judged.value.write) : judged;
}

/** Judges it by the documents as they stand now. */
async function judgedOnce(
  state: AnalysisState,
  ctx: CallContext,
  given: CalculationGiven,
): Promise<Outcome<Made, CalculationRefusal, OffendingItems>> {
  const asked = askedOf(given);
  if ("ok" in asked) return refused(asked);
  const contact = figuresRefused(state, asked.inputs);
  if (contact !== null) return contact;
  const note = given.methodNote === null ? null : given.methodNote.trim();
  if (note !== null && memberText(note) === null) return textRefused("method_note", note);
  if (given.focus !== null && (idText(given.focus) === null || !focusAllowed(state, ctx, given.focus)))
    return refuse("focus_refused");
  const cited = await passagesOf(state, ctx, asked);
  if ("ok" in cited) return refused(cited);
  const gone = goneNow(state, ctx);
  const computed = compute(state, ctx, asked);
  if ("ok" in computed) return refused(computed);
  const evidence = await evidenceOf(state, ctx, given.evidenceOf);
  if (typeof evidence === "string") return refuse(evidence);
  const read: EvaluationRead =
    computed.bound === null
      ? computed.read
      : { ...computed.read, binding: await bindingRests(state, ctx, computed.bound) };
  const inText = await foundOf(state, ctx, asked);
  // While the passages and the evidence were asked for, the caller may have left the project, or lost sight of an input.
  if (!focusAllowed(state, ctx, given.focus)) return refuse("focus_refused");
  const lost = asked.inputs.find(({ ref }) => !refSeen(state, ctx, ref));
  if (lost !== undefined) return refused({ ok: false, code: "input_unknown", facts: [inputNamed(lost.name)] });
  // Nor may something said meanwhile of its figures have changed which of them count.
  const told = computed.read.judged?.told ?? {};
  const toldAgain = toldNow(state, ctx, asked.inputs, asked.terms.figures);
  if (asked.inputs.some(({ name }) => told[name] !== toldAgain[name])) return judgedOnce(state, ctx, given);
  const { cites } = { ...asked.threshold } as { readonly cites?: CitedPassage };
  const readIn = [
    ...asked.inputs.flatMap(({ ref }) => ("figure" in ref ? [ref.cites.document] : [])),
    ...(cites === undefined ? [] : [cites.document]),
    ...[...(read.normText ?? []), ...(read.judged?.saidIn ?? []), ...(read.binding ?? []).flat(2)],
    ...evidence.flatMap(({ started }) => (started !== null && "rests" in started ? started.rests.flat(2) : [])),
  ];
  const startedBy = evidence.flatMap(({ started }) =>
    started !== null && "event" in started ? [started.event as Id<string>] : [],
  );
  const now = keptAt(state.time, ctx, startedBy, state.nowOf(readIn));
  const write = (tx: Transaction): CalculationId => {
    const made = must(allocateId(tx, CALCULATION_ID, state.year(), null), "a calculation's id");
    runIn(
      tx,
      sql`INSERT INTO ${CALCULATION} (id, engine, kind, question, terms, period, threshold, method, method_note, result_key, target, computed_at, status, focus, author, made_at) VALUES (${made}, ${"recipe"}, ${asked.kind}, ${asked.question}, ${JSON.stringify(asked.terms)}, ${JSON.stringify(asked.period)}, ${asked.threshold === null ? null : JSON.stringify(asked.threshold)}, ${computed.grade.method}, ${note}, ${computed.resultKey}, ${computed.target === null ? null : JSON.stringify(computed.target)}, ${now}, ${"unchecked"}, ${given.focus}, ${ctx.caller}, ${now})`,
    );
    hold(tx, heldAs.inputs(made), computed.inputs);
    hold(tx, heldAs.recipe(made), computed.recipe);
    hold(tx, heldAs.results(made), computed.results);
    hold(tx, heldAs.grade(made), computed.grade);
    hold(tx, heldAs.passages(made), cited.undetermined);
    if (Object.keys(inText).length > 0) hold(tx, heldAs.inText(made), inText);
    hold(tx, heldAs.read(made), read);
    keepRows(tx, made, computed.kept);
    for (const ref of computed.refs)
      must(append(tx, CALC_INPUT, { calculation: made, ref: notedBy(state, ref) }), "an input's index");
    keepEvidence(state, tx, ctx, { calculation: made as CalculationId, evidence });
    keepBehind(state, tx, ctx, made);
    keepGone(state, tx, made, gone);
    return made as CalculationId;
  };
  return accept({ write, readIn });
}

/** Answers what creation would store, writing nothing. */
// canon:93c765 — A trial evaluation answers what creation would store, and writes nothing
export async function trialRun(state: AnalysisState, ctx: CallContext, given: unknown) {
  const args = parseTrial(given);
  if (!args.ok) return args;
  const fence = hypothesisFence(state, [args.value.inputs, args.value.threshold]);
  if (fence !== null) return fence;
  const asked = askedOf(args.value);
  if ("ok" in asked) return refused(asked);
  // Before anything is judged by the table's columns or its rows, since a refusal would tell of them too.
  if (asked.inputs.some(({ ref }) => isRowsKept(state, ctx, ref))) return refuse("not_a_session");
  const contact = figuresRefused(state, asked.inputs);
  if (contact !== null) return contact;
  const cited = await passagesOf(state, ctx, asked);
  if ("ok" in cited) return refused(cited);
  const computed = compute(state, ctx, asked);
  if ("ok" in computed) return refused(computed);
  const trial: Trial = {
    results: { ...computed.results, figures: computed.results.figures ?? null },
    target: computed.target,
    ...targetInText(state, ctx, asked.threshold),
    ...targetRemoved(state, ctx, { ...asked, target: computed.target }),
    ...figuresRemoved(state, ctx, asked.inputs),
    grade: computed.grade,
    passagesUndetermined: cited.undetermined,
  };
  return accept(trial);
}

/** The stored arguments of a calculation, as a recompute takes them again. */
const askedAgain = (state: AnalysisState, row: Row): Asked => ({
  question: text(row.question),
  terms: { ...termsHeld(row), figures: chosenHeld(row) ?? NOTHING_CHOSEN },
  period: json<AsJson<DateTime>>(row.period),
  kind: text(row.kind) as Asked["kind"],
  inputs: inputsHeld(state, text(row.id)).map(({ name, ref }) => ({ name, ref })),
  recipe: heldOf<JsonValue>(state, heldAs.recipe(text(row.id))),
  threshold: row.threshold === null ? null : json<Threshold>(row.threshold),
  again: true,
  ...(chosenHeld(row) === null && { before: true }),
});

/** Which result of a recipe worked out again differs from what is stored, or `null` where none does. */
function differing(state: AnalysisState, ctx: CallContext, row: Row): RefusedPart | null {
  const again = compute(state, ctx, askedAgain(state, row));
  if ("ok" in again) return "inputs";
  if (again.resultKey !== text(row.result_key)) return "result_key";
  const results = heldOf<JsonValue>(state, heldAs.results(text(row.id)));
  if (canonicalJson(again.results as unknown as JsonValue) !== canonicalJson(results)) return "results";
  // A table is stored as its count of rows: whether they still read alike, as under a fiscal year since changed, its
  // digest tells.
  const answered = heldOrNone<EvaluationRead>(state, heldAs.read(text(row.id)))?.answered;
  if (answered !== undefined && again.read.answered !== answered) return "results";
  const target = again.target === null ? null : canonicalJson(again.target as unknown as JsonValue);
  return target === (row.target === null ? null : canonicalJson(json<JsonValue>(row.target))) ? null : "target";
}

/** Recomputes a calculation and records the member's acceptance. A recipe that differs from what is stored is refused,
 *  naming the differing result, and nothing is written. A workbook is worked out again by the pinned engine and
 *  accepted whatever that finds, which is kept with the acceptance and answered; while the engine works, the
 *  calculation may be accepted or no longer seen, so both are asked again before anything is written. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
// canon:2r71bh — Nothing about a workbook is a gate
export async function acceptRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  {
    readonly calculation: CalculationId;
    readonly by: Calculation["by"];
    readonly at: Instant;
    readonly recompute: Recompute | null;
  },
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "calculation_unknown"
  | "recompute_differs"
  | "already_accepted"
> {
  const args = parseAcceptCalculation(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason);
  const open = () => {
    const row = calculationRow(state, ctx, args.value.calculation);
    if (row === null) return refuse("calculation_unknown");
    return row.accepted_by === null ? accept(row) : refuse("already_accepted");
  };
  const asked = open();
  if (!asked.ok) return asked;
  const row = asked.value;
  const id = text(row.id) as CalculationId;
  const found = row.workbook === null ? null : await workedOut(state, ctx, id);
  if (found === null) {
    const result = differing(state, ctx, row);
    if (result !== null) return about("recompute_differs", "result", result);
  } else {
    const still = open();
    if (!still.ok) return still;
  }
  const recompute = found === null ? null : found.recompute;
  const at = state.now();
  state.write(ctx, (tx) => {
    const seq = recompute === null ? null : keepRecompute(tx, id, recompute);
    if (recompute === null) runIn(tx, sql`UPDATE ${CALCULATION} SET status = ${"agrees"} WHERE id = ${id}`);
    runIn(
      tx,
      sql`UPDATE ${CALCULATION} SET accepted_by = ${ctx.caller}, accepted_at = ${at}, accepted_reason = ${reason}, accepted_recompute = ${seq} WHERE id = ${id}`,
    );
  });
  return accept({ calculation: id, by: ctx.caller, at, recompute });
}

/** Answers a calculation with its stored results, never recomputed on the read. */
// canon:akrcn1 — A read answers the stored results, with when they were computed and under which method version
export async function readRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<Calculation, "arguments_malformed" | "calculation_unknown"> {
  const args = parseCalculation(given);
  if (!args.ok) return args;
  const row = calculationRow(state, ctx, args.value.calculation);
  return row === null
    ? refuse("calculation_unknown")
    : accept(calculationTold(state, ctx, withUnfound(state, ctx, calculationOf(state, ctx, row))));
}

/** The rows, the newest first, of the calculations made before one (`before`, its number) that name a project as focus,
 *  or any of some inputs, or of every one. Only what a page is made by is read here: each is read whole as it is shown. */
function calculationsBefore(
  state: AnalysisState,
  before: number,
  focus: string | null,
  inputs: readonly string[] | null,
): readonly Row[] {
  if (focus !== null)
    return state.rows(
      sql`SELECT id, seq, made_at FROM ${CALCULATION} WHERE focus = ${focus} AND seq < ${before} ORDER BY seq DESC`,
    );
  if (inputs === null)
    return state.rows(sql`SELECT id, seq, made_at FROM ${CALCULATION} WHERE seq < ${before} ORDER BY seq DESC`);
  const refs = JSON.stringify(inputs.map((one) => notedBy(state, one)));
  return state.rows(
    sql`SELECT id, seq, made_at FROM ${CALCULATION} WHERE id IN (SELECT calculation FROM ${CALC_INPUT} WHERE ref IN (SELECT value FROM json_each(${refs}))) AND seq < ${before} ORDER BY seq DESC`,
  );
}

/** Answers a page of the calculations that the call may see whole, the newest first: those naming a project as focus, or
 *  any of some inputs, or every one. A project the caller has not joined is answered as one naming nothing: an empty
 *  page. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function calculationsOfRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<CalculationPage, "arguments_malformed" | "position_malformed"> {
  const args = parseCalculationsOf(given);
  if (!args.ok) return args;
  const { focus } = args.value;
  const inputs = inputsSought(args.value.input);
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null || inputs === "malformed" || (focus !== null && inputs !== null))
    return refuse("arguments_malformed");
  // A position is the last calculation's own id, never its number, which would tell how many were made before it.
  // canon:m3nb22 — A count is a disclosure
  const last = args.value.after === null ? null : calculationRow(state, ctx, args.value.after);
  if (last === null && args.value.after !== null) return refuse("position_malformed");
  if (focus !== null && !seesProject(ctx, focus)) return accept({ items: [], next: null, removed: [] });
  const rows = calculationsBefore(state, Number(last?.seq ?? Number.MAX_SAFE_INTEGER), focus, inputs);
  // The first page tells it of the whole list.
  // canon:tnxf4b — The removal of cited material is never silent
  const removed = last === null ? calculationsRemoved(state, ctx, rows) : [];
  const items: Calculation[] = [];
  for (const { id } of rows) {
    const row = calculationRow(state, ctx, text(id));
    if (row === null) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null, removed });
    items.push(calculationTold(state, ctx, withUnfound(state, ctx, calculationOf(state, ctx, row))));
  }
  return accept({ items, next: null, removed });
}

/** The inputs that a list of calculations is asked by: one, several, or `null` for none. */
function inputsSought(input: unknown): readonly string[] | null | "malformed" {
  if (input === null) return null;
  const all: readonly unknown[] = Array.isArray(input) ? input : [input];
  return all.length > 0 && all.every((one) => typeof one === "string") ? all : "malformed";
}

/** A figure as a spreadsheet cell: its signed value, or, for a range, both its ends as text, which no formula takes for
 *  a number; anything else as text. */
function cellOf(value: unknown): WriteValue | null {
  if (typeof value === "string") return { text: value };
  if (!isObject(value)) return null;
  if (typeof value.low === "string") return { text: `${value.low} to ${value.high}` };
  if (typeof value.value === "string") return { number: `${value.sign === "-" ? "-" : ""}${value.value}` };
  if ("value" in value && isObject(value.value)) return cellOf(value.value);
  if ("rows" in value && typeof value.rows === "number") return { number: String(value.rows) };
  if (value.undetermined === true) return { text: "#N/A" };
  return null;
}

/** A table's cell as a spreadsheet's: one of a field of numbers that reads as a figure is that number, so that a sum or
 *  a test over the sheet reads what the evaluator read; any other as `cellOf` gives it. */
function tableCell(value: unknown, type: TableField["type"]): WriteValue | null {
  if (typeof value !== "string" || (type !== "number" && type !== "integer")) return cellOf(value);
  const figure = parseFigure(value);
  return cellOf(figure.ok ? figure : value);
}

/** The most characters a sheet's name holds. */
const SHEET_NAME_MAX = 31;

/** A sheet's name for an input, added to those taken (in lower case, as spreadsheets tell them apart): its own, cut to
 *  a sheet's length, and numbered where another sheet has it. */
function sheetName(name: string, taken: Set<string>): string {
  let out = name.slice(0, SHEET_NAME_MAX);
  for (let n = 2; taken.has(out.toLowerCase()); n++) {
    const suffix = `_${n}`;
    out = `${name.slice(0, SHEET_NAME_MAX - suffix.length)}${suffix}`;
  }
  taken.add(out.toLowerCase());
  return out;
}

/** An input table as exported: its sheet, its fields, and its rows as the sheet's cells. */
type Place = {
  readonly sheet: string;
  readonly fields: readonly TableField[];
  readonly cells: readonly (readonly (WriteValue | null)[])[];
};

/** A figure input as exported: the cell it is written in, and what that holds. */
type FigurePlace = { readonly at: string; readonly held: WriteValue | null };

/** A column's letters, from its index counted from zero. */
function columnLetters(index: number): string {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

/** The most characters a text written in a spreadsheet's formula holds. */
const FORMULA_TEXT_MAX = 255;

/** A test of one field against one literal over a sheet's cells: the formula that is 1 for each row it holds for and 0
 *  for any other, and whether it holds for a cell. `null` where none states it exactly: `in`, `between`, an ordering of
 *  text, and a field of any other type. A spreadsheet's own criteria (`COUNTIFS`) are not used, since they ignore case,
 *  read `*` and `?` as wildcards, and take a text date for a number. */
function tested(
  { sheet, fields, cells }: Place,
  { field, test, value: literal }: Condition,
): { readonly formula: string; readonly holds: (cell: WriteValue | null | undefined) => boolean } | null {
  const at = fields.findIndex((one) => one.name === field);
  const type = fields[at]?.type;
  const sign = { eq: "=", ne: "<>", lt: "<", le: "<=", gt: ">", ge: ">=", in: null, between: null }[test];
  if (sign === null || type === undefined) return null;
  const range = `'${sheet}'!${columnLetters(at)}2:${columnLetters(at)}${cells.length + 1}`;
  const stands = (order: number) =>
    ({ "=": order === 0, "<>": order !== 0, "<": order < 0, "<=": order <= 0, ">": order > 0, ">=": order >= 0 })[
      sign
    ] === true;
  if (type === "number" || type === "integer") {
    if (typeof literal !== "string" && typeof literal !== "number") return null;
    const against = numberOf(cellOf(parseFigure(String(literal))));
    if (against === null) return null;
    // A spreadsheet orders every text after every number.
    const holds = (cell: WriteValue | null | undefined) => {
      const number = numberOf(cell ?? null);
      return stands(number === null ? 1 : compareDecimals(number, against));
    };
    return { formula: `--(${range}${sign}${decimalText(against)})`, holds };
  }
  if (typeof literal !== "string" || literal.length > FORMULA_TEXT_MAX) return null;
  const textOf = (cell: WriteValue | null | undefined) => (cell && "text" in cell ? cell.text : "");
  const quoted = `"${literal.replace(/"/g, '""')}"`;
  if (type === "string" && (test === "eq" || test === "ne"))
    return {
      formula: `${test === "eq" ? "--" : "1-"}EXACT(${range},${quoted})`,
      holds: (cell) => (textOf(cell) === literal) === (test === "eq"),
    };
  // Days written alike, year first, stand in their own order as text.
  if (type === "date" && [literal, ...cells.map((row) => textOf(row[at]))].every(isCalendarDate))
    return {
      formula: `--(${range}${sign}${quoted})`,
      holds: (cell) => stands(textOf(cell) < literal ? -1 : textOf(cell) > literal ? 1 : 0),
    };
  return null;
}

/** The number a cell holds, or `null`. */
const numberOf = (cell: WriteValue | null) => (cell !== null && "number" in cell ? parseDecimal(cell.number) : null);

/** Whether a value a step answered, or an input's figure, is a range, or a ratio whose value is one. */
const isRange = (value: unknown): boolean => isObject(value) && ("low" in value || isRange(value.value));

/** The spreadsheet function each rounding mode is written as. A spreadsheet's `ROUND` takes a tie away from zero, as
 *  half-up does; half-even takes it so only where `roundsAlike`. */
const ROUNDING = { half_even: "ROUND", half_up: "ROUND", down: "ROUNDDOWN", up: "ROUNDUP" } as const;

/** Whether a quotient rounds in a mode as the function the mode is written as rounds it: always but for half-even, which
 *  parts from `ROUND` on an exact tie whose even neighbour is the one nearer zero. */
// canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
function roundsAlike(of: WriteValue | null, by: WriteValue | null, { places, mode }: Rounding): boolean {
  if (mode !== "half_even") return true;
  const [a, b] = [numberOf(of), numberOf(by)];
  if (a === null || b === null) return false;
  const exact = (one: Decimal): Figure => {
    const written = decimalText(one);
    return { value: written.replace("-", ""), sign: written.startsWith("-") ? "-" : "+", precision: "exact" };
  };
  const rounded = (how: Rounding["mode"]) => JSON.stringify(divide(exact(a), exact(b), { places, mode: how }));
  return rounded(mode) === rounded("half_up");
}

/** A recipe's steps as spreadsheet formulas over the exported sheets: a count, total, difference, ratio, share,
 *  comparison or rounding of whole inputs, of a selection of one input by tests a formula states, of figure
 *  inputs and of earlier steps. A step the evaluator set rows aside in, or left undetermined or a range, or one no
 *  formula states (a group, span, join, sort, a selection whose tests none states, or that would take other rows of the
 *  sheet than the evaluator took, or a rounding that `ROUND` would take the other way) is written as its stored value,
 *  which is what it is. */
function formulasOf(
  recipe: Recipe,
  trace: readonly TraceStep[],
  tables: ReadonlyMap<string, Place>,
  figures: ReadonlyMap<string, FigurePlace>,
): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  const rowOf = new Map(trace.map((one, i) => [one.step, i + 1]));
  const outputOf = (name: string) => trace.find((one) => one.step === name)?.output;
  const clean = (name: string) => {
    const one = trace.find((t) => t.step === name);
    return (
      one !== undefined &&
      one.setAside.length === 0 &&
      !(isObject(one.output) && (one.output as { undetermined?: unknown }).undetermined === true) &&
      !isRange(one.output)
    );
  };
  // A value's cell: a figure input on the inputs sheet, or an earlier step's on this sheet.
  const value = (name: string): string | null =>
    figures.get(name)?.at ?? (out.has(name) || (rowOf.has(name) && clean(name)) ? `B${rowOf.get(name)}` : null);
  const column = (place: Place, field: string) => {
    const at = place.fields.findIndex((one) => one.name === field);
    return at < 0 ? null : `'${place.sheet}'!${columnLetters(at)}2:${columnLetters(at)}${place.cells.length + 1}`;
  };
  // A table's rows as a counted or summed expression: a whole input, or one selection of it the criteria state.
  const over = (name: string, field: string | null): string | null => {
    const whole = tables.get(name);
    if (whole !== undefined) {
      if (whole.cells.length === 0) return "0";
      if (field === null) return `ROWS('${whole.sheet}'!A2:A${whole.cells.length + 1})`;
      const range = column(whole, field);
      return range === null ? null : `SUM(${range})`;
    }
    const chosen = recipe.steps.find((one) => one.as === name);
    if (chosen === undefined || chosen.op !== "select" || !clean(name)) return null;
    const from = tables.get(chosen.from);
    if (from === undefined || from.cells.length === 0) return null;
    if (chosen.where.length === 0) return over(chosen.from, field);
    const tests: { readonly formula: string; readonly holds: (row: Place["cells"][number]) => boolean }[] = [];
    for (const condition of chosen.where) {
      const at = from.fields.findIndex((one) => one.name === condition.field);
      const stated = tested(from, condition);
      if (stated === null) return null;
      tests.push({ formula: stated.formula, holds: (row) => stated.holds(row[at]) });
    }
    const taken = from.cells.filter((row) => tests.every((one) => one.holds(row))).length;
    const output = trace.find((one) => one.step === name)?.output as { readonly rows?: unknown } | undefined;
    if (output?.rows !== taken) return null;
    const range = field === null ? null : column(from, field);
    if (field !== null && range === null) return null;
    return `SUMPRODUCT(${[...tests.map((one) => one.formula), ...(range === null ? [] : [range])].join(",")})`;
  };
  for (const step of recipe.steps) {
    if (!clean(step.as)) continue;
    let formula: string | null = null;
    if (step.op === "count") formula = over(step.from, null);
    else if (step.op === "sum") formula = over(step.from, step.field);
    else if (step.op === "difference") {
      const [a, b] = [value(step.a), value(step.b)];
      formula = a === null || b === null ? null : `${a}-${b}`;
    } else if (step.op === "ratio" || step.op === "share") {
      const [n, d] =
        step.op === "ratio"
          ? [value(step.numerator), value(step.denominator)]
          : [over(step.part, step.field ?? null), over(step.whole, step.field ?? null)];
      const rounding = { places: step.places ?? ratioDefault.places, mode: step.mode ?? ratioDefault.mode };
      const { numerator, denominator } = outputOf(step.as) as Ratio;
      const isStated = n !== null && d !== null && roundsAlike(cellOf(numerator), cellOf(denominator), rounding);
      formula = isStated ? `${ROUNDING[rounding.mode]}((${n})/(${d}),${rounding.places})` : null;
    } else if (step.op === "compare") {
      const [a, b] = [value(step.a), value(step.b)];
      formula = a === null || b === null ? null : `IF(${a}<${b},"lower",IF(${a}=${b},"equal","higher"))`;
    } else if (step.op === "round") {
      const of = value(step.of);
      const held = figures.get(step.of)?.held ?? cellOf(outputOf(step.of));
      formula =
        of !== null && roundsAlike(held, { number: "1" }, step) ? `${ROUNDING[step.mode]}(${of},${step.places})` : null;
    }
    if (formula !== null) out.set(step.as, formula);
  }
  return out;
}

/** Answers a recipe calculation as a spreadsheet: each table its inputs bind on a sheet of its own, header first, its
 *  figure inputs on a sheet of their own, what was chosen of the figures with those behind the result and those left
 *  out on another, and every step of its trace by name on the last, each written as the
 *  formula a spreadsheet program recomputes where one states it, with the stored value cached beside it. A
 *  calculation whose inputs no longer read as it was computed over (stale) is refused, since its inputs as they are
 *  now would not recompute to the stored results. */
// canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export async function exportRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly file: string; readonly name: string },
  "arguments_malformed" | "calculation_unknown" | "export_refused" | "port_refused" | "not_a_session"
> {
  const args = parseCalculation(given);
  if (!args.ok) return args;
  const row = calculationRow(state, ctx, args.value.calculation);
  if (row === null) return refuse("calculation_unknown");
  // The file holds its inputs' rows, and the words quoted with them.
  if (calculationTold(state, ctx, calculationOf(state, ctx, row)).membersOnly) return refuse("not_a_session");
  if (text(row.engine) !== "recipe") return about("export_refused", "reason", "workbook");
  const recipe = heldOf<Recipe>(state, heldAs.recipe(text(row.id)));
  const tables: WriteTable[] = [];
  const places = new Map<string, Place>();
  const taken = new Set([STEPS_SHEET, INPUTS_SHEET, CHOICE_SHEET]);
  const figures = new Map<string, FigurePlace>();
  const figureRows: WriteCell[][] = [];
  let cells = 0;
  const bound = boundOf("table", "cells");
  if (statusSeen(state, ctx, row) === "stale") return about("export_refused", "reason", "stale");
  const out = judgedHeld(state, row)?.out ?? [];
  for (const input of inputsHeld(state, text(row.id))) {
    if (out.includes(input.name)) continue;
    const one = bindInput(state, ctx, input, chosenHeld(row), "all");
    if (typeof one === "string" || one.fingerprint !== input.fingerprint)
      return about("export_refused", "reason", "stale");
    if (!("fields" in one.bound)) {
      const held = cellOf(one.bound);
      figureRows.push([{ text: input.name }, held]);
      if (!isRange(one.bound)) figures.set(input.name, { at: `'${INPUTS_SHEET}'!B${figureRows.length}`, held });
      continue;
    }
    const { fields } = one.bound;
    const rows = Array.isArray(one.bound.rows)
      ? (one.bound.rows as readonly { readonly [k: string]: JsonValue }[])
      : [];
    cells += (rows.length + 1) * fields.length;
    if (cells > bound) {
      const facts = [part("reason", "too_large"), ...sized(cells, bound)];
      return refuse<"export_refused", OffendingItems>("export_refused", { facts });
    }
    const sheet = sheetName(input.name, taken);
    const written = rows.map((r) => fields.map((field) => tableCell(r[field.name] ?? null, field.type)));
    places.set(input.name, { sheet, fields, cells: written });
    tables.push({ name: sheet, rows: [fields.map((field) => ({ text: field.name })), ...written] });
  }
  const threshold = row.threshold === null ? null : json<Threshold>(row.threshold);
  if (threshold !== null && "value" in threshold && recipe.inputs.some((one) => one.name === THRESHOLD_NAME)) {
    const held = cellOf(threshold.value);
    figureRows.push([{ text: THRESHOLD_NAME }, held]);
    if (!isRange(threshold.value)) figures.set(THRESHOLD_NAME, { at: `'${INPUTS_SHEET}'!B${figureRows.length}`, held });
  }
  if (figureRows.length > 0) tables.push({ name: INPUTS_SHEET, rows: figureRows });
  tables.push({
    name: CHOICE_SHEET,
    rows: choiceSheet(termsHeld(row).figures, figuresHeld(state, text(row.id)) ?? []),
  });
  const trace = heldOf<Results>(state, heldAs.results(text(row.id))).trace as unknown as readonly TraceStep[];
  const formulas = formulasOf(recipe, trace, places, figures);
  const steps = trace.map((one) => {
    const cached = cellOf(one.output);
    const formula = formulas.get(one.step);
    return { name: one.step, result: formula === undefined ? cached : { formula, cached } };
  });
  const written = writeSpreadsheet(tables, { sheet: STEPS_SHEET, steps });
  if (!written.ok) return passedOn("port_refused", written.code, CODES_OF.formats);
  return accept({ file: base64(written.bytes), name: `${text(row.id)}.xlsx` });
}

/** The sheet an export writes its figure inputs on. */
const INPUTS_SHEET = "figures";
/** The sheet an export writes on what was chosen of the figures, which counted and which were left out. */
const CHOICE_SHEET = "chosen";
/** The sheet an export writes its steps on. */
const STEPS_SHEET = "steps";

// ---- for the packages above ----

/** A calculation's grade facts, status and acceptance, and the documents behind its inputs, for a call that may see it
 *  whole. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function gradeFactsOfRun(
  state: AnalysisState,
  ctx: CallContext,
  id: unknown,
): Outcome<
  {
    readonly grade: GradeFacts;
    readonly accepted: boolean;
    readonly status: RecomputeStatus;
    readonly restsOn: () => readonly InputDocuments[];
  },
  "calculation_unknown"
> {
  const parsed = parseId(CALCULATION_ID, id);
  if (!parsed.ok) return refuse("calculation_unknown");
  const row = calculationRow(state, ctx, parsed.value);
  if (row === null) return refuse("calculation_unknown");
  return accept({
    grade: gradeSeen(state, ctx, row),
    accepted: row.accepted_by !== null,
    status: statusSeen(state, ctx, row),
    restsOn: () => documentsBehind(state, ctx, row),
  });
}

/** The calculations the call may see whole that became stale to it after a position and still are, each once however
 *  many causes came or went since; and the position of the last answered, or the one given where none is. What is
 *  withheld moves nothing. One that went with an expunged document, or with a file that gave way, is told to whoever
 *  could see what it rested on. */
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export function staleSinceRun(
  state: AnalysisState,
  ctx: CallContext,
  after: StalePosition | null,
  limit: number,
  of?: CalculationId,
): Outcome<
  { readonly items: readonly Staled[]; readonly next: StalePosition | null },
  "arguments_malformed" | "position_malformed"
> {
  if (wholeIn(limit, 1, PAGE_MAX) === null) return refuse("arguments_malformed");
  const [position] = after === null ? [] : state.rows(sql`SELECT seq FROM ${STALED} WHERE id = ${String(after)}`);
  if (after !== null && position === undefined) return refuse("position_malformed");
  const items: Staled[] = [];
  const readNow = marksRead(state, ctx);
  const only = of ?? null;
  let next = after;
  for (const row of state.rows(
    sql`SELECT * FROM ${STALED} WHERE seq > ${Number(position?.seq ?? 0)} AND (${only} IS NULL OR calculation = ${only}) ORDER BY seq`,
  )) {
    if (items.length === limit) break;
    const { seq, id, calculation, input, at } = stalingOf(row);
    const isGone = wentBy(state, calculation) === id;
    if (isGone ? !couldSee(state, ctx, calculation) : calculationRow(state, ctx, calculation) === null) continue;
    const stale = isGone ? { input, since: seq } : stalingSeen(state, ctx, calculation, readNow);
    if (stale?.since !== seq) continue;
    const removed = isGone ? wentRemoved(state, ctx, { calculation, staling: id }) : [];
    items.push({ calculation: calculation as CalculationId, input: stale.input, at: at as Instant, removed });
    next = id as string as StalePosition;
  }
  return accept({ items, next });
}

/** When a calculation was marked stale, each instant once, the marks that lapsed among them: of the marks by what the call
 *  sees, and to the scheduler's own call with every project in sight of all. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function markedStaleRun(state: AnalysisState, ctx: CallContext, id: string): readonly Instant[] {
  const isWhole = isOfAll(ctx);
  if (!isWhole && calculationRow(state, ctx, id) === null && !couldSee(state, ctx, id)) return [];
  const sees = (by: string): boolean => {
    const concerned = concernedBy(state, by);
    return concerned === null ? causeSeen(state, ctx, by) : seesMark(state, ctx, concerned);
  };
  const marks = stalingsOf(state, id).filter(({ by }) => isWhole || by === null || sees(by));
  return [...new Set(marks.map(({ at }) => at as Instant))];
}

/** What the call is told went of a calculation: of what a held one rests on, or of the letter that one went with. */
// canon:tnxf4b — The removal of cited material is never silent
export function calculationRemovedRun(state: AnalysisState, ctx: CallContext, id: string): readonly RemovedNote[] {
  // Where no file ever gave way, there is nothing to tell.
  if (!parseId(CALCULATION_ID, id).ok || bundlesGaveWay(state.record, ctx).size === 0) return [];
  const row = calculationRow(state, ctx, id);
  if (row === null)
    return calculationsRemoved(state, ctx, state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`));
  const rests = {
    target: row.target === null ? null : json<TargetReading>(row.target),
    threshold: row.threshold === null ? null : json<Threshold>(row.threshold),
    period: json<AsJson<DateTime>>(row.period),
  };
  const { targetRemoved: ofTarget = [] } = targetRemoved(state, ctx, rests);
  const { figuresRemoved: ofFigures = [] } = figuresRemoved(state, ctx, inputsHeld(state, id));
  return oneEach([...ofTarget, ...ofFigures]);
}

/** The source obligations' `registerOccurrenceEvidence` is filled with: the accepted calculations naming the
 *  occurrence as what they measure, by its key, or by that of an event joined since into the one that sets it off, for
 *  whoever knew that; that the call may see whole, each with the date its terms state it measures; and what
 *  the call is told went of the others, which is all that is asked for of every occurrence of an obligation. One that is
 *  withheld only since the call lost an event that a table of it has as a row (`countedLost`) is told as `withheld`, and
 *  says no more whether the duty was met: nobody is late for that. Asked about one alone (`only`), it reads no other
 *  and tells nothing of what went: `couldSee` asks that of one, by a key, and would be asked again by it. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:tnxf4b — The removal of cited material is never silent
export function occurrenceEvidence(state: AnalysisState): OccurrenceEvidence {
  return (ctx, ask): Outcome<EvidenceRead, ForeignCode> => {
    state.serve();
    const keys = ask.occurrence === null ? null : keysOf(state, ctx, ask);
    const event = ask.occurrence === null ? undefined : (ask.trigger.ref as Id<string>);
    const named = (key: string | null, by: Id<string> | null): readonly Row[] =>
      state
        .rows(
          sql`SELECT DISTINCT c.* FROM ${CALC_EVIDENCE} e JOIN ${CALCULATION} c ON c.id = e.calculation WHERE (${key} IS NULL OR e.occurrence = ${key}) AND e.obligation = ${ask.obligation} AND c.accepted_by IS NOT NULL ORDER BY c.seq`,
        )
        // By the event that the duty waits on for the call: what measured another before the two were joined is none of it.
        .filter((row) => by === null || knownBy(state.time, ctx, by, text(row.made_at) as Instant, event).length > 0);
    // One may be named under two of the keys.
    const rows = [
      ...new Map(
        (keys === null ? named(null, null) : [...keys].flatMap(([key, by]) => named(key, by))).map((row) => [
          text(row.id),
          row,
        ]),
      ).values(),
    ]
      .filter(({ id }) => ask.occurrence === null || ask.only === undefined || ask.only === id)
      .sort((a, b) => Number(a.seq) - Number(b.seq));
    const evidence: MeasuredEvidence[] = [];
    for (const { id } of ask.occurrence === null ? [] : rows) {
      const whole = calculationRow(state, ctx, text(id));
      const row = whole ?? calculationRow(state, ctx, text(id), undefined, true);
      if (row === null || ask.occurrence === null) continue;
      const isWithheld = whole === null;
      const judged = meetsRule(row, ask.rule);
      // By a figure that its source doesn't have, or a limit that the rule's own words don't, or of which that can't be told
      // and no member read it there, nobody is told to have met the duty, nor to be overdue beside it. Whoever sees the
      // calculation sees the words cited for the limit (`thresholdSeen`), so each of them is told alike.
      // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
      const isUnfound = () =>
        isLimitOpen(targetInText(state, ctx, json<Threshold | null>(row.threshold))) ||
        countsUnfound(state, ctx, text(row.id));
      const meets = judged !== null && isUnfound() ? null : judged;
      // One by which the rule wasn't met leaves the duty as without it, and a doubt about the rule takes nothing from that.
      const stale = staleBy(state, ctx, text(row.id), isWithheld);
      // That its figures read otherwise since an event was withdrawn is such a doubt: nobody is late for that.
      const isDoubted =
        meets !== false && stale.length > 0 && stale.every(({ by }) => by === "limit" || by === "withdrawn");
      const isCurrent = isDoubted || stale.length === 0;
      // Nor does the pass have to come first where the portion that it was measured against was withdrawn, or an event that
      // it rests on.
      const mayMeet = meets === true || (isWithheld && meets === null);
      const restsOn = mayMeet ? restsOnWithdrawn(state, ctx, text(row.id)) : [];
      const isBehind =
        meets === true &&
        (isWithheld || restsOn.length > 0 || withdrawnBy(state, ctx, json<Threshold>(row.threshold)).length > 0);
      const withdrawn =
        mayMeet && isCurrent ? [...new Set([...restsOn, ...stale.flatMap(({ events }) => events)])].sort() : [];
      evidence.push({
        calculation: text(row.id) as Id<string>,
        when: json<Terms>(row.terms).measuresOn,
        grade: gradeSeen(state, ctx, row).grade,
        current: isCurrent,
        // Also of one that is stale: whom that isn't told goes by this, as duties' changes are recorded (`stalings`).
        meets: isDoubted || isBehind ? null : meets,
        ...(withdrawn.length === 0 ? {} : { withdrawn }),
        ...(isWithheld ? { withheld: true } : {}),
        ...stalingsTold(state, ctx, text(row.id), isBehind ? null : meets),
      });
    }
    const isAlone = ask.occurrence !== null && ask.only !== undefined;
    return accept({ evidence, removed: isAlone ? [] : calculationsRemoved(state, ctx, rows) });
  };
}

/** Whether what a calculation was judged by was met, where that is the rule asked about, for the body asked about, and
 *  binds it; `null` for any other, which says nothing of that rule. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
// canon:8ghvb1 — Undetermined is a first-class answer
function meetsRule(row: Row, rule: EvidenceAsk["rule"]): boolean | null {
  if (rule === null || row.target === null || row.threshold === null) return null;
  const { norm, body, reading } = json<TargetReading>(row.target);
  const threshold = json<Threshold>(row.threshold);
  const isOwn = norm === rule.norm && body === rule.body && "norm" in threshold && threshold.path === rule.path;
  if (!isOwn || reading.binds !== true || reading.met === "undetermined") return null;
  return reading.met === "met";
}

// ---- staleness ----

/** How many calculations one firing re-reads, each counted as often as its figures are read for another reading, and
 *  the last one begun gone through to its end. */
const STALENESS_BATCH = 100;
/** How long after a pass began the next begins, in milliseconds. */
const STALENESS_EVERY = 60 * 60 * 1000;
const STALENESS_PHASE = 40;

/** What made a calculation stale: the input, and the supersession where a table whose source is later by its own date,
 *  or a new reading of the same one, superseded what it was computed over; or that its figures would now be judged
 *  otherwise (`JUDGED`); or `null` for any other change, which stales it for every call. */
type Cause = { readonly input: string; readonly by: string | null };

/** What stands, where a supersession's own id would, before the id of the staling itself that marks that figures are read
 *  otherwise, and in a mark of before whom it concerns was kept, before the calculation's. As a supersession, it stales a
 *  calculation only for a call that it holds for. */
const JUDGED = "judged:";

/** Whom a mark that figures are read otherwise concerns, `null` for any other cause and for one of before that was kept.
 *  A calculation that takes the marked one as an input has the mark by the same name. */
function concernedBy(state: AnalysisState, by: string): Concerned | null {
  if (!by.startsWith(JUDGED)) return null;
  const [mark] = state.rows(sql`SELECT reading FROM ${STALED} WHERE id = ${by.slice(JUDGED.length)}`);
  return mark === undefined || mark.reading === null ? null : json<Concerned>(mark.reading);
}

/** Whether a cause other than `null` holds for the call: for good, whether it stands or has lapsed, and only of a mark
 *  of before as its figures read now. */
// canon:m3nb22 — A count is a disclosure
function causeSeen(state: AnalysisState, ctx: CallContext, by: string): boolean {
  if (!by.startsWith(JUDGED)) return supersessionSeen(state.datasets, ctx, by as SupersessionId);
  const concerned = concernedBy(state, by);
  if (concerned !== null) return isConcerned(state, ctx, concerned);
  const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${by.slice(JUDGED.length)}`);
  return row !== undefined && judgedOtherwise(state, ctx, row) !== null;
}

/** Whether a cause is the mark that it reads otherwise whether a target's norm stands for the body, and no figure does. */
const isOfLimit = (state: AnalysisState, by: Cause["by"]): boolean =>
  by?.startsWith(JUDGED) === true &&
  state
    .rows(sql`SELECT input FROM ${STALED} WHERE id = ${by.slice(JUDGED.length)}`)
    .some(({ input }) => input === THRESHOLD_NAME);

/** Whether the call is the scheduler's own with every project in sight, which speaks for all readings at once and so goes by
 *  the marks as the pass left them, and by no reading. */
const isOfAll = (ctx: CallContext): boolean => ctx.class === "scheduler" && ctx.sight.projects === "all";

/** By what a cause that concerns a call makes a calculation stale to it now: its figures; whether its target's norm stands,
 *  and no figure; or anything else, as a supersession. */
type MarkedBy = "figures" | "limit" | "other";
/** The same, with its figures told apart where they may read otherwise since events were withdrawn, and these. */
type StaleBy = { readonly by: MarkedBy | "withdrawn"; readonly events: readonly EventId[] };

/** Of a cause that is a mark that figures read otherwise, the events since whose withdrawal they may, as whoever it
 *  concerns saw those; none of any other cause. So a mark of who never saw one stays what it was, and nothing tells them of the withdrawal. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:8ghvb1 — Undetermined is a first-class answer
function byWithdrawn(state: AnalysisState, ctx: CallContext, calculation: string, by: Cause["by"]): readonly EventId[] {
  if (by === null || !by.startsWith(JUDGED)) return [];
  const [mark] = state.rows(sql`SELECT calculation FROM ${STALED} WHERE id = ${by.slice(JUDGED.length)}`);
  const concerned = isOfAll(ctx) ? concernedBy(state, by) : null;
  const reader = concerned === null ? ctx : within(ctx, concerned.set);
  return countsByWithdrawn(state, reader, mark === undefined ? calculation : text(mark.calculation));
}

/** What the causes that concern the call come to for it now, each marked calculation read once: `null` of a mark that a
 *  calculation reads otherwise where it reads as made again, though the pass hasn't lifted it yet. A calculation that takes
 *  the marked one as an input is asked by the marked one. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
function marksRead(state: AnalysisState, ctx: CallContext, isWithheld = false): (by: Cause["by"]) => MarkedBy | null {
  const known = new Map<string, MarkedBy | null>();
  const kind = (input: string): MarkedBy => (input === THRESHOLD_NAME ? "limit" : "figures");
  return (by) => {
    if (by === null || !by.startsWith(JUDGED)) return "other";
    const [mark] = state.rows(sql`SELECT calculation, input FROM ${STALED} WHERE id = ${by.slice(JUDGED.length)}`);
    // One of before whom it concerns was kept: `causeSeen` has just read the figures for it.
    if (mark === undefined) return "figures";
    const [marked, asMarked] = [text(mark.calculation), kind(text(mark.input))];
    // Nor can whoever a table of it is withheld from read its figures.
    if (isOfAll(ctx) || isWithheld) return asMarked;
    const held = known.get(marked);
    if (held !== undefined) return held;
    const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${marked} AND gone IS NULL`);
    // Of one that went nothing is held that could be read again.
    if (row === undefined) return asMarked;
    const otherwise = readOtherwise(state, ctx, row);
    const found = otherwise === null ? null : kind(otherwise.input);
    known.set(marked, found);
    return found;
  };
}

/** By what a calculation is stale to the call now, its own marks and those of a calculation that it takes as an input; none
 *  where it isn't. By `limit` alone, what it measured stands, so it isn't left out for a duty, and says no more that its
 *  rule was met. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:8ghvb1 — Undetermined is a first-class answer
function staleBy(state: AnalysisState, ctx: CallContext, calculation: string, isWithheld: boolean): readonly StaleBy[] {
  const readNow = marksRead(state, ctx, isWithheld);
  return stalingsOf(state, calculation).flatMap(({ by, lapsed }): StaleBy | readonly [] => {
    const is = lapsed === null && (by === null || causeSeen(state, ctx, by)) ? readNow(by) : null;
    if (is === null) return [];
    const events = is === "figures" ? byWithdrawn(state, ctx, calculation, by) : [];
    return { by: events.length > 0 ? "withdrawn" : is, events };
  });
}

/** What asking a calculation anew comes to: the marks to make, the numbers of the stalings that stand no more, and how
 *  many readings it took. */
type Anew = {
  readonly marks: readonly (Cause & { readonly id: string; readonly reading?: Concerned })[];
  readonly lapses: readonly number[];
  readonly read: number;
};

/** Asks anew by what a calculation held is stale, writing nothing. */
function askedAnew(state: AnalysisState, ctx: CallContext, row: Row): Anew {
  const id = text(row.id);
  const nothing: Anew = { marks: [], lapses: [], read: 1 };
  // Of one that went with an expunged document nothing is held that could be read again.
  if (row.gone !== null) return nothing;
  const standing = stalingsOf(state, id).filter((one) => one.lapsed === null);
  const marked = new Set(standing.map((one) => one.by));
  if (marked.has(null)) return nothing;
  const causes = text(row.engine) === "workbook" ? bindingCauses(state, ctx, id) : inputCauses(state, ctx, row);
  // Its own marks that its figures are read otherwise, those of before whom they concern was kept among them.
  const isOwn = (one: Staling) => one.by === `${JUDGED}${one.id}` || one.by === `${JUDGED}${id}`;
  const own = standing.filter(isOwn);
  const figures =
    judgedHeld(state, row) === null && row.target === null
      ? { stay: [], made: [], read: 0 }
      : figuresMarked(
          state,
          ctx,
          row,
          own.flatMap(({ seq, input, reading }) => (reading === null ? [] : [{ seq, input, reading }])),
        );
  const stay = new Set(figures.stay.map(({ seq }) => seq));
  const stands = new Set(causes.map((cause) => cause.by));
  const fresh = new Map<Cause["by"], Cause>();
  for (const cause of causes) if (!marked.has(cause.by) && !fresh.has(cause.by)) fresh.set(cause.by, cause);
  return {
    marks: [
      ...[...fresh.values()].map((cause) => ({ id, ...cause })),
      ...figures.made.map((one) => ({ id, by: null, ...one })),
    ],
    lapses: standing.filter((one) => (isOwn(one) ? !stay.has(one.seq) : !stands.has(one.by))).map((one) => one.seq),
    read: Math.max(figures.read, 1),
  };
}

function keepMarks(state: AnalysisState, tx: Transaction, { marks, lapses }: Pick<Anew, "marks" | "lapses">): void {
  for (const { id, input, by, reading } of marks) {
    const staling = must(allocateId(tx, STALING_ID, state.year(), null), "a staling's id");
    runIn(
      tx,
      sql`INSERT INTO ${STALED} (id, calculation, input, supersession, made_at, reading) VALUES (${staling}, ${id}, ${input}, ${reading === undefined ? by : `${JUDGED}${staling}`}, ${state.now()}, ${reading === undefined ? null : JSON.stringify(reading)})`,
    );
  }
  // After the marks, so that a calculation stale by one cause and then by another is stale all along.
  for (const seq of lapses)
    runIn(tx, sql`UPDATE ${STALED} SET lapsed = (SELECT max(seq) FROM ${STALED}) WHERE seq = ${seq}`);
}

/** Does at once what the pass would for one calculation, and for those beneath it, that is stale to anybody, so that a duty
 *  is judged by the marks of now. The lowest input comes first, each kept before the one above it is asked, which reads
 *  the marks of its inputs. It needs the scheduler's call with every project in sight, and leaves the pass its place. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export function staleAgainRun(state: AnalysisState, ctx: CallContext, calculation: string): void {
  const reached = new Set<string>();
  const ask = (id: string): void => {
    if (reached.has(id)) return;
    reached.add(id);
    for (const { ref } of inputsHeld(state, id)) if ("calculation" in ref) ask(ref.calculation);
    if (!stalingsOf(state, id).some((one) => one.lapsed === null)) return;
    const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
    if (row === undefined) return;
    const { marks, lapses } = askedAnew(state, ctx, row);
    if (marks.length + lapses.length > 0) state.write(ctx, (tx) => keepMarks(state, tx, { marks, lapses }));
  };
  ask(calculation);
}

/** The consumer that marks a calculation stale, once for each cause, where an input's fingerprint is no longer what it
 *  was computed over (a money fact corrected or withdrawn, a table superseded, a new visit recorded, an input
 *  calculation stale) or the input can no longer be read, and a workbook where a standing binding's source is
 *  superseded or no longer read. A supersession is marked as itself, so it stales the calculation only for a call
 *  it holds for, as is that its figures are read otherwise, for each reading by itself (`figuresMarked`); and a
 *  calculation so marked is still watched: the pass after a date is drawn, corrected or marked stale marks what stands
 *  since, and that what stands no more has lapsed. It re-reads the held calculations in passes,
 *  a batch a firing, a pass an hour; nothing recomputes, and stored results do not change. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function stalenessConsumer(state: AnalysisState): ConsumerSpec {
  const due = (now: Instant): Instant | null => {
    const [cursor] = state.rows(sql`SELECT after, began FROM ${STALENESS_CURSOR}`);
    const [any] = state.rows(
      sql`SELECT c.seq FROM ${CALCULATION} c WHERE c.gone IS NULL AND NOT EXISTS (SELECT 1 FROM ${STALED} s WHERE s.calculation = c.id AND s.supersession IS NULL) LIMIT 1`,
    );
    if (any === undefined) return null;
    if (cursor === undefined || Number(cursor.after) > 0) return now;
    const next = Date.parse(text(cursor.began)) + STALENESS_EVERY;
    return new Date(Math.max(next, Date.parse(now))).toISOString() as Instant;
  };
  return {
    name: "analysis-staleness",
    phase: must(parsePhase(STALENESS_PHASE), "the staleness phase"),
    wake: due,
    due,
    run: async (ctx, began) => {
      const [cursor] = state.rows(sql`SELECT after FROM ${STALENESS_CURSOR}`);
      const after = Number(cursor?.after ?? 0);
      const rows = state.rows(
        sql`SELECT * FROM ${CALCULATION} WHERE seq > ${after} ORDER BY seq LIMIT ${STALENESS_BATCH}`,
      );
      const asked: Anew[] = [];
      let [read, last] = [0, 0];
      for (const row of rows) {
        if (read >= STALENESS_BATCH) break;
        last = Number(row.seq);
        const one = askedAnew(state, ctx, row);
        read += one.read;
        asked.push(one);
      }
      const marks = asked.flatMap((one) => one.marks);
      const lapses = asked.flatMap((one) => one.lapses);
      const isWhole = rows.length < STALENESS_BATCH && last === Number(rows.at(-1)?.seq ?? 0);
      const end = isWhole ? 0 : last;
      state.write(ctx, (tx) => {
        keepMarks(state, tx, { marks, lapses });
        runIn(
          tx,
          sql`INSERT INTO ${STALENESS_CURSOR} (one, after, began) VALUES (1, ${end}, ${began}) ON CONFLICT (one) DO UPDATE SET after = excluded.after, began = CASE WHEN ${after} = 0 THEN excluded.began ELSE began END`,
        );
      });
      return { endedRows: marks.length + lapses.length > 0 };
    },
    holdsItself: false,
  };
}

/** What stales a table's reader: the table no longer read, or each supersession of it by the dates the call may see. */
const tableCauses = (state: AnalysisState, ctx: CallContext, input: string, table: TableKey): readonly Cause[] =>
  countedSeen(state, ctx, { table }) === null
    ? [{ input, by: null }]
    : supersessionsOf(state.datasets, ctx, table).map((by) => ({ input, by }));

/** Why a calculation's inputs no longer read as they were computed over: one unreadable, its fingerprint changed, a
 *  table superseded, or a calculation stale, whose causes it takes on. Whether its figures or its target are
 *  read otherwise is asked beside this (`readOtherwise`), by which a table that another input is a state of is told as superseded too.
 *  How a table, a set or a draw stands is told without its rows, which are never loaded for it. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function inputCauses(state: AnalysisState, ctx: CallContext, row: Row): readonly Cause[] {
  const judged = judgedHeld(state, row);
  return inputsHeld(state, text(row.id)).flatMap((input): readonly Cause[] => {
    const { name, ref, fingerprint } = input;
    if ("table" in ref) {
      const all = tableCauses(state, ctx, name, ref.table);
      return judged?.states.includes(name) ? all.filter(({ by }) => by === null) : all;
    }
    // Whether money facts read otherwise is told with how they are judged.
    if ("moneyFacts" in ref && judged !== null) return [];
    const now =
      "set" in ref || "draw" in ref
        ? countedSeen(state, ctx, ref)
        : bindInput(state, ctx, input, chosenHeld(row), "all");
    if (now === null || typeof now === "string" || now.fingerprint !== fingerprint) return [{ input: name, by: null }];
    if (!("calculation" in ref)) return [];
    const standing = stalingsOf(state, ref.calculation).filter((one) => one.lapsed === null);
    return standing.map(({ by }) => ({ input: name, by }));
  });
}

/** Whether a calculation's inputs, or a workbook's standing bindings, no longer read as they were computed over, by a
 *  cause the call may see, marked stale already or not, nor do those of a calculation taken as an input. */
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export function movedFor(state: AnalysisState, ctx: CallContext, row: Row, asked: Set<string> = new Set()): boolean {
  if (statusSeen(state, ctx, row) === "stale") return true;
  const causes = row.workbook === null ? inputCauses(state, ctx, row) : bindingCauses(state, ctx, text(row.id));
  if (causes.some(({ by }) => by === null || causeSeen(state, ctx, by))) return true;
  if (readOtherwise(state, ctx, row) !== null) return true;
  // A calculation keeps its result when its own input moves, so each one taken as an input is asked in its turn, once.
  return inputsHeld(state, text(row.id)).some(({ ref }) => {
    if (!("calculation" in ref) || asked.has(ref.calculation)) return false;
    asked.add(ref.calculation);
    const input = calculationRow(state, ctx, ref.calculation);
    return input === null || movedFor(state, ctx, input, asked);
  });
}

/** Why a workbook's standing bindings no longer read as they were bound: a table superseded or no longer read, or a
 *  figure's passage no longer seen, or read in a file that gave way. */
const bindingCauses = (state: AnalysisState, ctx: CallContext, calculation: string): readonly Cause[] =>
  state
    .rows(sql`SELECT * FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation} AND withdrawn IS NULL ORDER BY seq`)
    .flatMap((binding) => {
      const input = text(binding.id);
      const { table } = json<{ readonly table?: TableKey }>(binding.source);
      if (table !== undefined) return tableCauses(state, ctx, input, table);
      return bindingSeen(state, ctx, binding) ? [] : [{ input, by: null }];
    });

/** A staling held: its number, its id, its calculation, its cause, whom it concerns where that is kept, when it was marked
 *  and where in the feed it lapsed, `null` while its cause stands. */
type Staling = Cause & {
  readonly seq: number;
  readonly id: string;
  readonly calculation: string;
  readonly at: string;
  readonly reading: Concerned | null;
  readonly lapsed: number | null;
};

const stalingOf = (row: Row): Staling => ({
  seq: Number(row.seq),
  id: text(row.id),
  calculation: text(row.calculation),
  input: text(row.input),
  by: textOrNull(row.supersession),
  at: text(row.made_at),
  reading: row.reading === null ? null : json<Concerned>(row.reading),
  lapsed: row.lapsed === null ? null : Number(row.lapsed),
});

/** A calculation's stalings, in the order marked, whoever may see their causes, those lapsed among them. */
const stalingsOf = (state: AnalysisState, calculation: string): readonly Staling[] =>
  state.rows(sql`SELECT * FROM ${STALED} WHERE calculation = ${calculation} ORDER BY seq`).map(stalingOf);

/** By what a calculation is, or was, stale to the call, each cause once and as it stands now: one that doesn't hold for the
 *  call is left out, so that nothing says that it is stale to somebody else. The scheduler's own call with every project in
 *  sight alone is told each, held to anybody or not, since a paper that only some see may undo one for these; and as `null`
 *  one that holds for everybody: with every project in sight and with none. Where that its figures are read otherwise is
 *  marked for several readings, each by itself, and these are all, one more `null` says so; and so apart from these where it
 *  is whether its target's norm stands (`isOfLimit`), or that its figures read otherwise where an event was withdrawn that
 *  they may be counted by for those whom the mark concerns (`isByWithdrawn`), which goes with what the calculation said of the duty (`meets`), but
 *  for one by which the duty's rule wasn't met: this counts for nothing, stale by whatever. */
// canon:m3nb22 — A count is a disclosure
function stalingsTold(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
  meets: boolean | null,
): Pick<MeasuredEvidence, "stalings"> {
  const told = new Map<Cause["by"], boolean>();
  const isWhole = isOfAll(ctx);
  const outside: CallContext = { ...ctx, sight: { ...ctx.sight, projects: [] } };
  const holds = (by: string, one = ctx) => causeSeen(state, one, by);
  for (const { by, lapsed } of stalingsOf(state, calculation))
    if (by === null || isWhole || holds(by)) told.set(by, lapsed === null);
  const isForAll = (by: string | null) => isWhole && by !== null && holds(by) && holds(by, outside);
  const said = meets === false ? undefined : { meets };
  const isDoubt = (by: Cause["by"]) => isOfLimit(state, by) || byWithdrawn(state, ctx, calculation, by).length > 0;
  const limits = new Set(said === undefined ? [] : [...told.keys()].filter(isDoubt));
  const stalings: NonNullable<MeasuredEvidence["stalings"]>[number][] = [...told].map(([by, stands]) => ({
    ...{ by: isForAll(by) ? null : by, stands },
    ...(limits.has(by) ? said : {}),
  }));
  for (const isLimit of isWhole ? [false, true] : []) {
    if (stalings.some((one) => one.by === null && one.stands && "meets" in one === isLimit)) continue;
    const marks = [...told].flatMap(([by, stands]) =>
      stands && by !== null && limits.has(by) === isLimit ? (concernedBy(state, by) ?? []) : [],
    );
    if (marks.length > 0 && areAllConcerned(state, ctx, calculation, marks))
      stalings.push({ by: null, stands: true, ...(isLimit ? said : {}) });
  }
  return stalings.length === 0 ? {} : { stalings };
}

/** How a calculation is stale to the call: the input of the first cause that stands and holds for it now, and the number of
 *  the staling since which it has been stale to it without a break, by whatever causes; `undefined` where it isn't. What
 *  the feed told of it at that number is so never told again while it stays stale, and is told anew once it was not. */
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
function stalingSeen(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
  readNow = marksRead(state, ctx),
): { readonly input: string; readonly since: number } | undefined {
  const all = stalingsOf(state, calculation);
  if (all.every((one) => one.lapsed !== null)) return undefined;
  const holding = all.filter((one) => one.by === null || causeSeen(state, ctx, one.by));
  const standing = holding.find((one) => one.lapsed === null && readNow(one.by) !== null);
  if (standing === undefined) return undefined;
  // Every staling that held to a call where the next was marked, and through it to the one that stands, is of one run; one
  // that the call reads as made again, and that the pass hasn't lifted yet, lapses now.
  let since = standing.seq;
  for (const one of holding.toReversed())
    if (one.seq < since && (one.lapsed ?? Number.POSITIVE_INFINITY) >= since) since = one.seq;
  return { input: standing.input, since };
}

/** Where a held calculation stands to the call: stale by a cause it may see and by which it is so now, or as last
 *  recomputed. */
export const statusSeen = (state: AnalysisState, ctx: CallContext, row: Row): RecomputeStatus =>
  stalingSeen(state, ctx, text(row.id)) === undefined ? (text(row.status) as RecomputeStatus) : "stale";
