// A calculation's inputs: read from outside, bound for the evaluator as `found/calc` takes them (a table, money facts as
// a table, a cited figure, another calculation's figure, a frozen set's ids, a draw's items), each with the fingerprint
// of the bytes it was computed over and its grade; and whether the call may see every input a calculation names.
import { type Figure, figureReading, type TableField, type TableInput } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import { type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFact, type MoneyFactId } from "@civicsmith/substrate-money";
import { isMeasure } from "@civicsmith/substrate-norms";
import { policyDetail } from "@civicsmith/substrate-policies";
import type {
  CalculationId,
  Column,
  GradeFacts,
  Input,
  InputGradeWhy,
  InputRef,
  Results,
  SetKey,
  TableKey,
  Threshold,
} from "../contract.ts";
import { rowsOf, tableGrade, tableRow } from "./datasets.ts";
import type { EvaluationRead } from "./settings.ts";
import { idText, isObject, json, keysAre, passage, shaKey, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { restsSeen } from "./stated.ts";
import { CALCULATION, DRAW, FROZEN_SET, VISIT, WORKBOOK, WORKBOOK_BINDING } from "./tables.ts";

/** An input as given: its name in the recipe and what it refers to. */
export type InputGiven = { readonly name: string; readonly ref: InputRef };

/** The name a recipe binds the threshold's figure under, which no input may take. */
export const THRESHOLD_NAME = "threshold";

/** The inputs from outside, or `null`: each a distinct name a recipe can bind, not the threshold's, and one reference
 *  of its forms. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
export function inputsOf(given: readonly unknown[]): readonly InputGiven[] | null {
  const out: InputGiven[] = [];
  const names = new Set<string>();
  for (const one of given) {
    if (!isObject(one) || !keysAre(one, ["name", "ref"]) || typeof one.name !== "string") return null;
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(one.name) || names.has(one.name) || one.name === THRESHOLD_NAME)
      return null;
    const ref = refOf(one.ref);
    if (ref === null) return null;
    names.add(one.name);
    out.push({ name: one.name, ref });
  }
  return out;
}

/** One reference from outside, or `null`. */
function refOf(value: unknown): InputRef | null {
  if (!isObject(value)) return null;
  if (keysAre(value, ["table"]) && shaKey(value.table) !== null) return { table: value.table as TableKey };
  if (keysAre(value, ["set"]) && shaKey(value.set) !== null) return { set: value.set as SetKey };
  if (keysAre(value, ["draw"]) && shaKey(value.draw) !== null) return { draw: value.draw as SetKey };
  if (keysAre(value, ["calculation"]) && idText(value.calculation) !== null)
    return { calculation: value.calculation as CalculationId };
  if (keysAre(value, ["moneyFacts"]) && Array.isArray(value.moneyFacts) && value.moneyFacts.length > 0)
    return value.moneyFacts.every((id) => idText(id) !== null)
      ? { moneyFacts: value.moneyFacts as readonly MoneyFactId[] }
      : null;
  if (keysAre(value, ["figure", "cites"])) {
    const figure = figureOf(value.figure);
    const cites = passage(value.cites);
    return figure === null || cites === null ? null : { figure: figure as AsJson<Figure>, cites };
  }
  return null;
}

/** A figure from outside as `found/calc` reads one, or `null`. */
export function figureOf(value: unknown): Figure | null {
  if (!isObject(value)) return null;
  const read = figureReading(value as unknown as Figure);
  return read.ok ? (value as unknown as Figure) : null;
}

/** One input bound: what the evaluator is given, the fingerprint of its bytes, its grade and why, whether its rows are
 *  people, the money facts counted apart as withdrawn, whether it holds a transfer between funds, the ids it is found
 *  under, and the weakest grade of the parties its money facts name (`null` where none names one). */
export type Bound = {
  readonly bound: TableInput | Figure;
  readonly fingerprint: Sha256Hex;
  readonly grade: Grade;
  readonly why: InputGradeWhy;
  readonly people: boolean;
  readonly withdrawn: number;
  readonly transfers: boolean;
  readonly refs: readonly string[];
  readonly parties: Grade | null;
  /** For money facts, each standing fact's accounting period in row order, `null` where it is undetermined. */
  readonly periods?: readonly (AsJson<DateTime> | null)[];
  /** Whether its rows may read otherwise later under the same reference: money facts, corrected or withdrawn, and a draw
   *  with its visits. Every other input is named by its own bytes, or never changes once held. */
  readonly changes?: true;
};

const fingerprintOf = (value: JsonValue): Sha256Hex => sha256(canonicalJson(value));

const UNDETERMINED_CAPTURE: Grade = { scale: "capture", letter: null };

/** The locale whose marks are the grammar's own (comma groups, a point for decimals): a column that states a locale
 *  holds its figures in that form, so the evaluator reads them in it, never as a number two locales read apart. */
const CANONICAL_LOCALE = "en";

/** A held table's fields as the evaluator takes them, from its columns: a unit of three capitals read as a currency,
 *  and a column that states a locale read in the canonical form its cells are held in. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export const fieldsOf = (cols: readonly Column[]): readonly TableField[] =>
  cols.map((column) => ({
    name: column.name,
    type: column.type,
    ...(column.combinedMeasure ? { composed: "combined_measure" as const } : {}),
    ...(column.unit === null ? {} : /^[A-Z]{3}$/.test(column.unit) ? { currency: column.unit } : { unit: column.unit }),
    ...((column.locale ?? null) !== null && (column.type === "number" || column.type === "integer")
      ? { locale: CANONICAL_LOCALE }
      : {}),
  }));

/** A held table as the evaluator takes it: its fields, and its rows as objects of their cells as written, an empty
 *  cell empty. */
export function tableInput(state: AnalysisState, row: Row): TableInput {
  const cols = json<readonly Column[]>(row.columns);
  const rows = rowsOf(state, text(row.key)).map((one) =>
    Object.fromEntries(cols.map((column, k) => [column.name, one.cells[k] ?? ""])),
  );
  return { fields: fieldsOf(cols), rows };
}

/** Binds one input for the call, or says why it cannot: not held or not seen (`unknown`), or a figure whose passage
 *  the call may not see (`passage`). */
// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function bindInput(
  state: AnalysisState,
  ctx: CallContext,
  ref: InputRef,
  seen: Set<string> = new Set(),
): Bound | "unknown" | "passage" {
  if ("table" in ref) {
    const row = tableRow(state, ctx, ref.table);
    if (row === null) return "unknown";
    const cols = json<readonly Column[]>(row.columns);
    return {
      bound: tableInput(state, row),
      fingerprint: text(row.key) as Sha256Hex,
      ...tableGrade(row),
      people: cols.some((column) => column.role === "person_key" || column.role === "roster_person"),
      withdrawn: 0,
      transfers: false,
      refs: [text(row.key)],
      parties: null,
    };
  }
  if ("moneyFacts" in ref) return moneyInput(state, ctx, ref.moneyFacts);
  if ("figure" in ref) {
    if (!state.sees(ctx, ref.cites.document)) return "passage";
    // A figure a member read from a passage is a single reading, capped at C as every single reading is.
    return {
      bound: ref.figure as unknown as Figure,
      fingerprint: fingerprintOf({ figure: ref.figure as JsonValue, cites: ref.cites as unknown as JsonValue }),
      grade: { scale: "capture", letter: "C" },
      why: "derivation_cap",
      people: false,
      withdrawn: 0,
      transfers: false,
      refs: [ref.cites.document],
      parties: null,
    };
  }
  if ("calculation" in ref) {
    const row = calculationRow(state, ctx, ref.calculation, seen);
    if (row === null) return "unknown";
    const { value, apart, transfersBetweenFunds } = json<Pick<Results, "value" | "apart" | "transfersBetweenFunds">>(
      row.results,
    );
    if (!("figure" in value)) return "unknown";
    const graded = gradeSeen(state, ctx, row);
    return {
      bound: value.figure as Figure,
      fingerprint: text(row.result_key) as Sha256Hex,
      grade: graded.grade,
      why: "capture",
      people: false,
      // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
      withdrawn: apart.withdrawn,
      transfers: transfersBetweenFunds,
      refs: [text(row.id)],
      parties: graded.parties,
    };
  }
  if ("set" in ref) {
    const row = setRow(state, ctx, ref.set);
    if (row === null) return "unknown";
    return {
      bound: { fields: [{ name: "id", type: "string" }], rows: json<readonly string[]>(row.ids).map((id) => ({ id })) },
      fingerprint: text(row.key) as Sha256Hex,
      grade: UNDETERMINED_CAPTURE,
      why: "capture",
      people: false,
      withdrawn: 0,
      transfers: false,
      refs: [text(row.key)],
      parties: null,
    };
  }
  const row = drawRow(state, ctx, ref.draw);
  if (row === null) return "unknown";
  const sample = json<readonly string[]>(row.sample);
  if (row.question === null)
    return {
      bound: { fields: [{ name: "item", type: "string" }], rows: sample.map((item) => ({ item })) },
      fingerprint: text(row.key) as Sha256Hex,
      grade: UNDETERMINED_CAPTURE,
      why: "capture",
      people: false,
      withdrawn: 0,
      transfers: false,
      refs: [text(row.key)],
      parties: null,
    };
  // A draw carrying its question is bound as its visits stand, one row per drawn item, and each is testimony.
  if (!visitsSeen(state, ctx, text(row.key))) return "unknown";
  const standings = standingsOf(state, text(row.key), sample);
  const account = accountOf(state, text(row.key), () => true);
  return {
    bound: {
      fields: [
        { name: "item", type: "string" },
        { name: "standing", type: "string" },
      ],
      rows: sample.map((item) => ({ item, standing: standings.get(item) ?? "not_visited" })),
    },
    fingerprint: fingerprintOf(sample.map((item) => [item, standings.get(item) ?? "not_visited"])),
    grade: account ?? UNDETERMINED_CAPTURE,
    why: account === null ? "capture" : "testimony",
    people: false,
    withdrawn: 0,
    transfers: false,
    refs: [text(row.key)],
    parties: null,
    changes: true,
  };
}

/** Money facts as a table: one row per standing fact the call may see, a withdrawn one counted apart and never as zero;
 *  its bytes the canonical JSON of the facts as read, so a fact corrected or withdrawn changes them. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
function moneyInput(state: AnalysisState, ctx: CallContext, ids: readonly MoneyFactId[]): Bound | "unknown" {
  const facts: MoneyFact[] = [];
  const withdrawn: string[] = [];
  for (const id of ids) {
    const read = factOf(state.money, ctx, id);
    if (!read.ok) return "unknown";
    if (read.value.withdrawn !== null) withdrawn.push(id);
    else facts.push(read.value);
  }
  const side = (party: MoneyFact["payer"], what: "entity" | "fund") => (party.stated ? (party[what] ?? "") : "");
  // A period undetermined is empty, never placed by its label.
  const period = (fact: MoneyFact) => fact.period.period?.value ?? "";
  const rows = facts.map((fact) => ({
    fact: fact.id,
    amount: fact.figure as unknown as JsonValue,
    kind: fact.kind,
    phase: fact.phase,
    // A fact before the actual phase has no stage: its phase stands on that axis, so a total over it is not blank.
    stage: fact.stage ?? fact.phase,
    basis: fact.basis,
    period: period(fact),
    payer: side(fact.payer, "entity"),
    payee: side(fact.payee, "entity"),
    payer_fund: side(fact.payer, "fund"),
    payee_fund: side(fact.payee, "fund"),
  }));
  const grade = facts
    .map((fact) => fact.grade.reading)
    .reduce<Grade | null>((a, b) => (a === null ? b : weakerGrade(a, b)), null);
  const fields: TableField[] = [
    { name: "fact", type: "string" },
    { name: "amount", type: "number" },
    ...["kind", "phase", "stage", "basis", "period", "payer", "payee", "payer_fund", "payee_fund"].map((name) => ({
      name,
      type: "string" as const,
    })),
  ];
  return {
    bound: { fields, rows },
    fingerprint: fingerprintOf({ facts: rows as unknown as JsonValue, withdrawn }),
    grade: grade ?? UNDETERMINED_CAPTURE,
    why: "capture",
    people: false,
    withdrawn: withdrawn.length,
    transfers: facts.some(
      (fact) =>
        fact.kind === "transfer" &&
        fact.payer.stated &&
        fact.payee.stated &&
        fact.payer.fund !== null &&
        fact.payee.fund !== null,
    ),
    refs: [...ids],
    parties: weakestParties(facts.map((fact) => fact.grade.parties?.weaker ?? null)),
    periods: facts.map((fact) => fact.period.period),
    changes: true,
  };
}

// ---- sets and draws ----

/** A frozen set held, by its first freezing not fenced from the call, when the call may see every id it holds. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export function setRow(state: AnalysisState, ctx: CallContext, key: string): Row | null {
  const row = state
    .rows(sql`SELECT * FROM ${FROZEN_SET} WHERE key = ${key} ORDER BY seq`)
    .find((one) => state.open(ctx, one.focus));
  if (row === undefined) return null;
  return json<readonly string[]>(row.ids).every((id) => state.sees(ctx, id)) ? row : null;
}

/** A draw held, when it is not fenced from the call and the call may see what it was drawn from. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export function drawRow(state: AnalysisState, ctx: CallContext, key: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${key}`);
  if (row === undefined || !state.open(ctx, row.focus)) return null;
  const frame = text(row.frame);
  return setRow(state, ctx, frame) !== null || tableRow(state, ctx, frame) !== null ? row : null;
}

/** Whether the call may see every visit's testimony and exhibits. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export function visitsSeen(state: AnalysisState, ctx: CallContext, draw: string): boolean {
  return state
    .rows(sql`SELECT testimony, exhibits FROM ${VISIT} WHERE draw = ${draw}`)
    .every(
      (visit) =>
        state.sees(ctx, text(visit.testimony)) &&
        json<readonly string[]>(visit.exhibits).every((exhibit) => state.sees(ctx, exhibit)),
    );
}

/** The grade of what rests on a draw's visits to the items that `counts` says count: testimony's, naming who made the
 *  first of them recorded, since a grade names one member and every visit names its own; `null` where there is none. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
export function accountOf(state: AnalysisState, draw: string, counts: (item: string) => boolean): Grade | null {
  const first = state
    .rows(sql`SELECT item, author FROM ${VISIT} WHERE draw = ${draw} ORDER BY seq`)
    .find((visit) => counts(text(visit.item)));
  return first === undefined ? null : { scale: "testimony", letter: "D", author: text(first.author) as Actor };
}

/** Each visited item's standing: yes or no where its visits agree, disagree where they find both, could not tell where
 *  none finds either. */
// canon:1ptkjv — Where visits to one item disagree, both are kept and shown in tension, and neither is picked
export function standingsOf(state: AnalysisState, draw: string, sample: readonly string[]): Map<string, string> {
  const found = new Map<string, Set<string>>();
  for (const visit of state.rows(sql`SELECT item, finding FROM ${VISIT} WHERE draw = ${draw}`)) {
    const item = text(visit.item);
    const set = found.get(item) ?? new Set<string>();
    set.add(text(visit.finding));
    found.set(item, set);
  }
  const out = new Map<string, string>();
  for (const item of sample) {
    const findings = found.get(item);
    if (findings === undefined) continue;
    const yes = findings.has("yes");
    const no = findings.has("no");
    out.set(item, yes && no ? "disagree" : yes ? "yes" : no ? "no" : "could_not_tell");
  }
  return out;
}

// ---- calculations ----

/** A calculation held, when it is not fenced from the call and the call may see every input it names, its threshold's
 *  passage or norm, what states whether its target binds the body, and, for a workbook, its capture and every binding's
 *  source; one it may not see is answered as absent. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
export function calculationRow(
  state: AnalysisState,
  ctx: CallContext,
  id: string,
  seen: Set<string> = new Set(),
): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
  if (row === undefined || seen.has(id) || !state.open(ctx, row.focus)) return null;
  const within = new Set([...seen, id]);
  for (const input of json<readonly Input[]>(row.inputs)) if (!refSeen(state, ctx, input.ref, within)) return null;
  if (row.threshold !== null && !thresholdSeen(state, ctx, json<Threshold>(row.threshold))) return null;
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  if (row.target !== null) {
    const read = row.read === null ? null : json<EvaluationRead>(row.read);
    if (!restsSeen(state, ctx, read?.binding)) return null;
  }
  if (row.workbook !== null && !workbookSeen(state, ctx, text(row.id))) return null;
  return row;
}

/** Whether the call may see what one input refers to. */
export function refSeen(state: AnalysisState, ctx: CallContext, ref: InputRef, seen: Set<string> = new Set()): boolean {
  if ("table" in ref) return tableRow(state, ctx, ref.table) !== null;
  if ("moneyFacts" in ref) return ref.moneyFacts.every((id) => factOf(state.money, ctx, id).ok);
  if ("figure" in ref) return state.sees(ctx, ref.cites.document);
  if ("calculation" in ref) return calculationRow(state, ctx, ref.calculation, seen) !== null;
  if ("set" in ref) return setRow(state, ctx, ref.set) !== null;
  const draw = drawRow(state, ctx, ref.draw);
  return draw !== null && (draw.question === null || visitsSeen(state, ctx, ref.draw));
}

/** Whether the call may see what a threshold rests on: its passage; or its norm, the text of it and the passages its
 *  target rests on. A declaration is never revised, so a norm answered here without a target is one whose target the
 *  call may not read. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function thresholdSeen(state: AnalysisState, ctx: CallContext, threshold: Threshold): boolean {
  if ("value" in threshold) return state.sees(ctx, (threshold.cites as CitedPassage).document);
  const measure = isMeasure(state.norms, ctx, threshold.norm);
  if (!measure.ok || !measure.value.measure) return false;
  const detail = policyDetail(state.policies, ctx, threshold.norm);
  return detail.ok && (detail.value?.target ?? null) !== null;
}

/** Whether the call may see a workbook's capture and every binding's source, a withdrawn one included, since a read
 *  answers every binding. */
export function workbookSeen(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const [held] = state.rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${calculation}`);
  if (held === undefined || !state.sees(ctx, text(held.document))) return false;
  return state.rows(sql`SELECT source FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation}`).every((binding) => {
    const source = json<{ readonly table?: string; readonly cites?: CitedPassage }>(binding.source);
    return source.table !== undefined
      ? tableRow(state, ctx, source.table) !== null
      : source.cites !== undefined && state.sees(ctx, source.cites.document);
  });
}

/** A held calculation's grade facts as the call reads them: as computed, save that a table input is graded by the
 *  declaration of it the call sees, and a calculation input by its own grade read so; so one made from a capture the
 *  call may not see grades nothing for it. */
// canon:m3nb22 — A count is a disclosure
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
export function gradeSeen(state: AnalysisState, ctx: CallContext, row: Row): GradeFacts {
  const held = json<GradeFacts>(row.grade);
  const refs = new Map(
    row.workbook === null
      ? json<readonly Input[]>(row.inputs).map((input) => [input.name, input.ref] as const)
      : state
          .rows(sql`SELECT id, source FROM ${WORKBOOK_BINDING} WHERE calculation = ${text(row.id)}`)
          .map((binding) => [text(binding.id), json<InputRef>(binding.source)] as const),
  );
  const inputs = held.inputs.map((one) => {
    const ref = refs.get(one.name);
    if (ref !== undefined && "table" in ref) {
      const table = tableRow(state, ctx, ref.table);
      return table === null ? one : { ...one, ...tableGrade(table) };
    }
    if (ref !== undefined && "calculation" in ref) {
      const [input] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${ref.calculation}`);
      return input === undefined ? one : { ...one, grade: gradeSeen(state, ctx, input).grade };
    }
    return one;
  });
  return { ...held, grade: weakest(inputs.map((one) => one.grade)), inputs };
}

/** The weakest of the grades given; with none, undetermined. */
export const weakest = (grades: readonly Grade[]): Grade =>
  grades.reduce<Grade | null>((a, b) => (a === null ? b : weakerGrade(a, b)), null) ?? UNDETERMINED_CAPTURE;

/** The weakest of the parties' grades given, those that name no party aside; `null` where none names one. */
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
export const weakestParties = (grades: readonly (Grade | null)[]): Grade | null =>
  grades.reduce((a, b) => (a === null ? b : b === null ? a : weakerGrade(a, b)), null);
