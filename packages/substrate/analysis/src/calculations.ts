// Calculations: created by a member's act and evaluated at once, tried without writing, accepted by a member where a
// recompute agrees, read with their stored results, listed, exported as a spreadsheet; and what the packages above and
// below read of them: grade facts, stalings, and measured evidence of an occurrence.
import type { Recipe, TraceStep } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import { type WriteTable, type WriteValue, writeSpreadsheet } from "@civicsmith/found-formats";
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
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, Page } from "@civicsmith/substrate-entities";
import { type MeasuredEvidence, type OccurrenceEvidence, obligationOf } from "@civicsmith/substrate-obligations";
import type {
  Calculation,
  CalculationId,
  EvidenceOf,
  GradeFacts,
  Input,
  RecomputeStatus,
  Results,
  Staled,
  StalePosition,
  TargetReading,
  Terms,
  Threshold,
  Trial,
} from "../contract.ts";
import { focusAllowed, focusSeen, hypothesisFence } from "./acts.ts";
import { type Asked, askedOf, type ComputeRefusal, compute, lastDay } from "./compute.ts";
import { CALCULATION_ID, parseCalculation, parseCalculationsOf, parseCreate, parseTrial } from "./declare.ts";
import { bindInput, calculationRow } from "./inputs.ts";
import { accept, must, refuse } from "./outcome.ts";
import { base64 } from "./platform.ts";
import { idText, isObject, json, keysAre, seqAfter, text, textOrNull, wholeIn } from "./shapes.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { CALC_EVIDENCE, CALC_INPUT, CALCULATION, DATA_TABLE, STALED, STALENESS_CURSOR } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

const PAGE_MAX = 500;

/** A refusal of the computation, as an op answers it. */
const refused = (one: ComputeRefusal) =>
  one.detail === undefined ? refuse(one.code) : refuse(one.code, { detail: one.detail });

/** A calculation held, as the call reads it: its focus only to who may see that project. */
export function calculationOf(ctx: CallContext, row: Row): Calculation {
  return {
    id: text(row.id) as CalculationId,
    engine: text(row.engine) as Calculation["engine"],
    kind: textOrNull(row.kind) as Calculation["kind"],
    question: text(row.question),
    terms: json<Terms>(row.terms),
    period: json<AsJson<DateTime>>(row.period),
    inputs: json<readonly Input[]>(row.inputs),
    recipe: row.recipe === null ? null : json<AsJson<Recipe>>(row.recipe),
    workbook: textOrNull(row.workbook) as Calculation["workbook"],
    threshold: row.threshold === null ? null : json<Threshold>(row.threshold),
    method: text(row.method) as Calculation["method"],
    methodNote: textOrNull(row.method_note),
    evidenceOf: json<readonly EvidenceOf[]>(row.evidence ?? "[]"),
    resultKey: text(row.result_key) as Calculation["resultKey"],
    results: json<Results>(row.results),
    computedAt: text(row.computed_at) as Instant,
    target: row.target === null ? null : json<TargetReading>(row.target),
    grade: json<GradeFacts>(row.grade),
    status: text(row.status) as RecomputeStatus,
    accepted:
      row.accepted_by === null
        ? null
        : { by: text(row.accepted_by) as Calculation["by"], at: text(row.accepted_at) as Instant },
    focus: focusSeen(ctx, row.focus),
    by: text(row.author) as Calculation["by"],
    at: text(row.made_at) as Instant,
  };
}

/** What a calculation names as evidence, from outside, or `null`: an obligation the call may see on the period's last
 *  day, and an occurrence's key in the form obligations makes. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
function evidenceOf(
  state: AnalysisState,
  ctx: CallContext,
  given: readonly unknown[],
  period: AsJson<DateTime>,
): readonly EvidenceOf[] | "arguments_malformed" | "evidence_refused" {
  const out: EvidenceOf[] = [];
  const day = lastDay(period) ?? state.now().slice(0, 10);
  for (const one of given) {
    if (!isObject(one) || !keysAre(one, ["obligation", "occurrence"])) return "arguments_malformed";
    if (idText(one.obligation) === null || typeof one.occurrence !== "string") return "arguments_malformed";
    if (!/^OCC-[0-9a-f]{32}$/.test(one.occurrence)) return "evidence_refused";
    if (!obligationOf(state.obligations, ctx, one.obligation, day).ok) return "evidence_refused";
    out.push({
      obligation: one.obligation as EvidenceOf["obligation"],
      occurrence: one.occurrence as EvidenceOf["occurrence"],
    });
  }
  return out;
}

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

/** Creates a calculation from what is given, already parsed: the act `createCalculation` and an adopted proposal
 *  perform. */
export function createFrom(
  state: AnalysisState,
  ctx: CallContext,
  given: Parameters<typeof askedOf>[0] & {
    readonly methodNote: string | null;
    readonly evidenceOf: readonly unknown[];
    readonly focus: string | null;
  },
) {
  const asked = askedOf(given);
  if ("ok" in asked) return refused(asked);
  const note = given.methodNote === null ? null : given.methodNote.trim();
  if (note !== null && (note.length === 0 || note.length > 2000))
    return refuse("text_malformed", { detail: "methodNote" });
  if (given.focus !== null && (idText(given.focus) === null || !focusAllowed(ctx, given.focus)))
    return refuse("focus_refused");
  const computed = compute(state, ctx, asked);
  if ("ok" in computed) return refused(computed);
  const evidence = evidenceOf(state, ctx, given.evidenceOf, asked.period);
  if (typeof evidence === "string") return refuse(evidence);
  const now = state.now();
  const id = state.write(ctx, (tx) => {
    const made = must(allocateId(tx, CALCULATION_ID, state.year(), null), "a calculation's id");
    runIn(
      tx,
      sql`INSERT INTO ${CALCULATION} (id, engine, kind, question, terms, period, inputs, recipe, workbook, threshold, method, method_note, result_key, results, target, grade, computed_at, status, accepted_by, accepted_at, focus, author, made_at) VALUES (${made}, ${"recipe"}, ${asked.kind}, ${asked.question}, ${JSON.stringify(asked.terms)}, ${JSON.stringify(asked.period)}, ${JSON.stringify(computed.inputs)}, ${JSON.stringify(computed.recipe)}, ${null}, ${asked.threshold === null ? null : JSON.stringify(asked.threshold)}, ${computed.grade.method}, ${note}, ${computed.resultKey}, ${JSON.stringify(computed.results)}, ${computed.target === null ? null : JSON.stringify(computed.target)}, ${JSON.stringify(computed.grade)}, ${now}, ${"unchecked"}, ${null}, ${null}, ${given.focus}, ${ctx.caller}, ${now})`,
    );
    for (const ref of computed.refs) must(append(tx, CALC_INPUT, { calculation: made, ref }), "an input's index");
    for (const one of evidence)
      must(
        append(tx, CALC_EVIDENCE, { calculation: made, obligation: one.obligation, occurrence: one.occurrence }),
        "a calculation's evidence",
      );
    return made;
  });
  const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
  if (row === undefined) throw new TypeError("analysis: a created calculation was not held");
  return accept(calculationOf(ctx, row));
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
  const computed = compute(state, ctx, asked);
  if ("ok" in computed) return refused(computed);
  const trial: Trial = { results: computed.results, target: computed.target, grade: computed.grade };
  return accept(trial);
}

/** The stored arguments of a calculation, as a recompute takes them again. */
const askedAgain = (row: Row): Asked => ({
  question: text(row.question),
  terms: json<Terms>(row.terms),
  period: json<AsJson<DateTime>>(row.period),
  kind: text(row.kind) as Asked["kind"],
  inputs: json<readonly Input[]>(row.inputs).map(({ name, ref }) => ({ name, ref })),
  recipe: json<JsonValue>(row.recipe),
  threshold: row.threshold === null ? null : json<Threshold>(row.threshold),
});

/** Recomputes a calculation and records the member's acceptance where the recompute agrees with what is stored; one
 *  that differs is refused, naming the differing result, and nothing is written. A workbook's results are a
 *  third-party engine's, never recomputed here, so its acceptance records the member's act alone. */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
export async function acceptRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly calculation: CalculationId; readonly by: Calculation["by"]; readonly at: Instant },
  "arguments_malformed" | "not_a_member" | "calculation_unknown" | "recompute_differs" | "already_accepted"
> {
  const args = parseCalculation(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const row = calculationRow(state, ctx, args.value.calculation);
  if (row === null) return refuse("calculation_unknown");
  if (row.accepted_by !== null) return refuse("already_accepted");
  if (text(row.engine) === "recipe") {
    const again = compute(state, ctx, askedAgain(row));
    if ("ok" in again) return refuse("recompute_differs", { differing: "inputs" });
    if (again.resultKey !== text(row.result_key)) return refuse("recompute_differs", { differing: "result_key" });
    if (canonicalJson(again.results as unknown as JsonValue) !== canonicalJson(json<JsonValue>(row.results)))
      return refuse("recompute_differs", { differing: "results" });
    const target = again.target === null ? null : canonicalJson(again.target as unknown as JsonValue);
    if (target !== (row.target === null ? null : canonicalJson(json<JsonValue>(row.target))))
      return refuse("recompute_differs", { differing: "target" });
  }
  const at = state.now();
  const id = text(row.id);
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${CALCULATION} SET accepted_by = ${ctx.caller}, accepted_at = ${at}, status = CASE WHEN status = 'stale' THEN status WHEN engine = 'recipe' THEN 'agrees' ELSE status END WHERE id = ${id}`,
    ),
  );
  return accept({ calculation: id as CalculationId, by: ctx.caller, at });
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
  return row === null ? refuse("calculation_unknown") : accept(calculationOf(ctx, row));
}

/** Answers a page of the calculations naming a project as focus, or an input, that the call may see whole, in the
 *  order made. */
export async function calculationsOfRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Calculation>, "arguments_malformed" | "position_malformed"> {
  const args = parseCalculationsOf(given);
  if (!args.ok) return args;
  const { focus, input } = args.value;
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null || (focus === null) === (input === null)) return refuse("arguments_malformed");
  const after = seqAfter(args.value.after);
  if (after === null) return refuse("position_malformed");
  const rows =
    focus !== null
      ? state.rows(sql`SELECT * FROM ${CALCULATION} WHERE focus = ${focus} AND seq > ${after} ORDER BY seq`)
      : state.rows(
          sql`SELECT c.* FROM ${CALCULATION} c JOIN ${CALC_INPUT} i ON i.calculation = c.id WHERE i.ref = ${input} AND c.seq > ${after} ORDER BY c.seq`,
        );
  const items: Calculation[] = [];
  let next: string | null = null;
  let more = false;
  for (const row of rows) {
    if (calculationRow(state, ctx, text(row.id)) === null) continue;
    if (items.length === limit) {
      more = true;
      break;
    }
    items.push(calculationOf(ctx, row));
    next = String(row.seq);
  }
  if (!more) next = null;
  return accept({ items, next });
}

/** A figure as a spreadsheet cell: its signed value, or its low bound's for a range; anything else as text. */
function cellOf(value: unknown): WriteValue | null {
  if (typeof value === "string") return { text: value };
  if (!isObject(value)) return null;
  if (typeof value.value === "string") return { number: `${value.sign === "-" ? "-" : ""}${value.value}` };
  if ("value" in value && isObject(value.value)) return cellOf(value.value);
  if ("rows" in value && typeof value.rows === "number") return { number: String(value.rows) };
  if (value.undetermined === true) return { text: "#N/A" };
  return null;
}

/** A sheet's name for an input: its name, within a spreadsheet's limits. */
const sheetName = (name: string) => name.replace(/[[\]:*?/\\']/g, "_").slice(0, 31);

/** Answers a recipe calculation as a spreadsheet: each table its inputs bind on a sheet of its own, header first, and
 *  every step of its trace by name on the last, a count or a total of a whole input written as the formula a
 *  spreadsheet program recomputes, with the stored value cached beside it. */
// canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
export async function exportRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly file: string; readonly name: string },
  "arguments_malformed" | "calculation_unknown" | "export_refused" | "port_refused"
> {
  const args = parseCalculation(given);
  if (!args.ok) return args;
  const row = calculationRow(state, ctx, args.value.calculation);
  if (row === null) return refuse("calculation_unknown");
  if (text(row.engine) !== "recipe") return refuse("export_refused", { detail: "workbook" });
  const recipe = json<Recipe>(row.recipe);
  const tables: WriteTable[] = [];
  const places = new Map<
    string,
    { readonly sheet: string; readonly rows: number; readonly fields: readonly string[] }
  >();
  let cells = 0;
  const bound = boundOf("table", "cells");
  for (const input of json<readonly Input[]>(row.inputs)) {
    const one = bindInput(state, ctx, input.ref);
    if (typeof one === "string" || !("fields" in one.bound)) continue;
    const fields = one.bound.fields.map((field) => field.name);
    const rows = Array.isArray(one.bound.rows)
      ? (one.bound.rows as readonly { readonly [k: string]: JsonValue }[])
      : [];
    cells += (rows.length + 1) * fields.length;
    if (cells > bound) return refuse("export_refused", { detail: "too_large", size: cells, bound });
    const sheet = sheetName(input.name);
    places.set(input.name, { sheet, rows: rows.length, fields });
    tables.push({
      name: sheet,
      rows: [
        fields.map((field) => ({ text: field })),
        ...rows.map((r) => fields.map((field) => cellOf(r[field] ?? null))),
      ],
    });
  }
  const column = (index: number) => {
    let n = index + 1;
    let out = "";
    while (n > 0) {
      out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  };
  const steps = json<Results>(row.results).trace.map((traced) => {
    const one = traced as unknown as TraceStep;
    const stepped = recipe.steps.find((s) => s.as === one.step);
    const cached = cellOf(one.output);
    const place = stepped !== undefined && "from" in stepped ? places.get(stepped.from) : undefined;
    if (place !== undefined && place.rows > 0 && stepped?.op === "count")
      return { name: one.step, result: { formula: `ROWS('${place.sheet}'!A2:A${place.rows + 1})`, cached } };
    if (place !== undefined && place.rows > 0 && stepped?.op === "sum") {
      const at = place.fields.indexOf(stepped.field);
      if (at >= 0)
        return {
          name: one.step,
          result: { formula: `SUM('${place.sheet}'!${column(at)}2:${column(at)}${place.rows + 1})`, cached },
        };
    }
    return { name: one.step, result: cached };
  });
  const written = writeSpreadsheet(tables, { sheet: "steps", steps });
  if (!written.ok) return refuse("port_refused", { portCode: written.code });
  return accept({ file: base64(written.bytes), name: `${text(row.id)}.xlsx` });
}

// ---- for the packages above ----

/** A calculation's grade facts, status and acceptance, for a call that may see it whole. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function gradeFactsOfRun(
  state: AnalysisState,
  ctx: CallContext,
  id: unknown,
): Outcome<
  { readonly grade: GradeFacts; readonly accepted: boolean; readonly status: RecomputeStatus },
  "calculation_unknown"
> {
  const parsed = parseId(CALCULATION_ID, id);
  if (!parsed.ok) return refuse("calculation_unknown");
  const row = calculationRow(state, ctx, parsed.value);
  if (row === null) return refuse("calculation_unknown");
  return accept({
    grade: json<GradeFacts>(row.grade),
    accepted: row.accepted_by !== null,
    status: text(row.status) as RecomputeStatus,
  });
}

/** The stalings after a position, of calculations the call may see whole, each once. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export function staleSinceRun(
  state: AnalysisState,
  ctx: CallContext,
  after: StalePosition | null,
  limit: number,
): Outcome<
  { readonly items: readonly Staled[]; readonly next: StalePosition | null },
  "arguments_malformed" | "position_malformed"
> {
  if (wholeIn(limit, 1, PAGE_MAX) === null) return refuse("arguments_malformed");
  const from = after === null ? 0 : after;
  const [last] = state.rows(sql`SELECT COALESCE(MAX(seq), 0) AS n FROM ${STALED}`);
  if (!Number.isInteger(from) || from < 0 || from > Number(last?.n ?? 0)) return refuse("position_malformed");
  const rows = state.rows(sql`SELECT * FROM ${STALED} WHERE seq > ${from} ORDER BY seq LIMIT ${limit}`);
  const items = rows
    .filter((row) => calculationRow(state, ctx, text(row.calculation)) !== null)
    .map((row) => ({
      calculation: text(row.calculation) as CalculationId,
      input: text(row.input),
      at: text(row.made_at) as Instant,
    }));
  const end = rows[rows.length - 1];
  return accept({ items, next: end === undefined ? after : (Number(end.seq) as StalePosition) });
}

/** The source obligations' `registerOccurrenceEvidence` is filled with: the accepted calculations naming the
 *  occurrence as what they measure, that the call may see whole, each with the date its terms state it measures. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export function occurrenceEvidence(state: AnalysisState): OccurrenceEvidence {
  return (ctx, ask): Outcome<readonly MeasuredEvidence[], ForeignCode> => {
    const rows = state
      .serve()
      .rows(
        sql`SELECT calculation FROM ${CALC_EVIDENCE} WHERE occurrence = ${ask.occurrence} AND obligation = ${ask.obligation} ORDER BY calculation`,
      );
    const out: MeasuredEvidence[] = [];
    for (const one of rows) {
      const row = calculationRow(state, ctx, text(one.calculation));
      if (row === null || row.accepted_by === null) continue;
      out.push({
        calculation: text(row.id) as Id<string>,
        when: json<Terms>(row.terms).measuresOn,
        grade: json<GradeFacts>(row.grade).grade,
        current: text(row.status) !== "stale",
      });
    }
    return accept(out);
  };
}

// ---- staleness ----

/** How many calculations one firing re-reads. */
const STALENESS_BATCH = 100;
/** How long after a pass began the next begins, in milliseconds. */
const STALENESS_EVERY = 60 * 60 * 1000;
const STALENESS_PHASE = 40;

/** The consumer that marks a calculation stale, once, where an input's fingerprint is no longer what it was computed
 *  over (a money fact corrected or withdrawn, a table superseded, a new visit recorded, an input calculation stale) or
 *  the input can no longer be read. It re-reads the held calculations in passes, a batch a firing, a pass an hour;
 *  nothing recomputes, and stored results do not change. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function stalenessConsumer(state: AnalysisState): ConsumerSpec {
  const due = (now: Instant): Instant | null => {
    const [cursor] = state.rows(sql`SELECT after, began FROM ${STALENESS_CURSOR}`);
    const [any] = state.rows(sql`SELECT seq FROM ${CALCULATION} WHERE status != 'stale' LIMIT 1`);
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
        sql`SELECT * FROM ${CALCULATION} WHERE seq > ${after} AND engine = 'recipe' ORDER BY seq LIMIT ${STALENESS_BATCH}`,
      );
      const marks: { readonly id: string; readonly input: string }[] = [];
      for (const row of rows) {
        if (text(row.status) === "stale") continue;
        for (const input of json<readonly Input[]>(row.inputs)) {
          const now = bindInput(state, ctx, input.ref);
          const stale =
            typeof now === "string" ||
            now.fingerprint !== input.fingerprint ||
            ("table" in input.ref && tableSuperseded(state, input.ref.table)) ||
            ("calculation" in input.ref && calculationStale(state, input.ref.calculation));
          if (stale) {
            marks.push({ id: text(row.id), input: input.name });
            break;
          }
        }
      }
      const end = rows.length < STALENESS_BATCH ? 0 : Number(rows[rows.length - 1]?.seq ?? 0);
      state.write(ctx, (tx) => {
        for (const mark of marks) {
          runIn(tx, sql`UPDATE ${CALCULATION} SET status = 'stale' WHERE id = ${mark.id}`);
          runIn(
            tx,
            sql`INSERT INTO ${STALED} (calculation, input, made_at) VALUES (${mark.id}, ${mark.input}, ${state.now()}) ON CONFLICT (calculation) DO NOTHING`,
          );
        }
        runIn(
          tx,
          sql`INSERT INTO ${STALENESS_CURSOR} (one, after, began) VALUES (1, ${end}, ${began}) ON CONFLICT (one) DO UPDATE SET after = excluded.after, began = CASE WHEN ${after} = 0 THEN excluded.began ELSE began END`,
        );
      });
      return { endedRows: marks.length > 0 };
    },
    holdsItself: false,
  };
}

const tableSuperseded = (state: AnalysisState, key: string): boolean =>
  state.rows(sql`SELECT 1 AS superseded FROM ${DATA_TABLE} WHERE key = ${key} AND superseded_by IS NOT NULL`).length >
  0;

const calculationStale = (state: AnalysisState, id: string): boolean =>
  state.rows(sql`SELECT 1 AS stale FROM ${CALCULATION} WHERE id = ${id} AND status = 'stale'`).length > 0;
