// A calculation's inputs: read from outside, bound for the evaluator as `found/calc` takes them (a table, money facts as
// a table, a cited figure, another calculation's figure, a frozen set's ids, a draw's items), each with the fingerprint
// of the bytes it was computed over and its grade; and whether the call may see every input a calculation names.
import { type Figure, figureReading, type TableField, type TableInput } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import { type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Instant, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type Column,
  type CountedRef,
  countedLost,
  countedOf,
  type DrawKey,
  drawWhole,
  type SetKey,
  setWhole,
  type Table,
  type TableKey,
  type TableWhole,
  tableWhole,
} from "@civicsmith/substrate-datasets";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFact, type MoneyFactId } from "@civicsmith/substrate-money";
import { isMeasure } from "@civicsmith/substrate-norms";
import { policyDetail } from "@civicsmith/substrate-policies";
import type {
  CalculationId,
  FiguresChosen,
  FigureTold,
  GradeFacts,
  Input,
  InputGradeWhy,
  InputRef,
  Results,
  Threshold,
} from "../contract.ts";
import { chosenHeld, saidOfFigure, termsHeld } from "./chosen.ts";
import { type GivenAs, periodSaid, standingIn, standingOver } from "./figures.ts";
import { heldAs, heldOf, heldOrNone } from "./held.ts";
import { isGivenAll, partiesTold } from "./kept.ts";
import { goneBehind, isTableThen } from "./noted.ts";
import type { EvaluationRead } from "./settings.ts";
import { idText, isObject, json, keysAre, passage, shaKey, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { restsSeen } from "./stated.ts";
import { type MoneyCounted, moneyCounted, periodOfFact, wholeOf } from "./states.ts";
import { CALCULATION, WORKBOOK, WORKBOOK_BINDING } from "./tables.ts";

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

/** One reference from outside, or `null`. What was read beside a figure is held only where something was. */
function refOf(value: unknown): InputRef | null {
  if (!isObject(value)) return null;
  if (keysAre(value, ["table"]) && shaKey(value.table) !== null) return { table: value.table as TableKey };
  if (keysAre(value, ["set"]) && shaKey(value.set) !== null) return { set: value.set as SetKey };
  if (keysAre(value, ["draw"]) && shaKey(value.draw) !== null) return { draw: value.draw as DrawKey };
  if (keysAre(value, ["calculation"]) && idText(value.calculation) !== null)
    return { calculation: value.calculation as CalculationId };
  if (keysAre(value, ["moneyFacts"]) && Array.isArray(value.moneyFacts) && value.moneyFacts.length > 0)
    return value.moneyFacts.every((id) => idText(id) !== null)
      ? { moneyFacts: value.moneyFacts as readonly MoneyFactId[] }
      : null;
  if (keysAre(value, ["figure", "cites"], ["says"])) {
    const figure = figureOf(value.figure);
    const cites = passage(value.cites);
    const says = saidOfFigure(value.says);
    if (figure === null || cites === null || says === undefined) return null;
    return { figure: figure as AsJson<Figure>, cites, ...(says !== null && { says }) };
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
  /** For money facts, the accounting period of each that counts in row order, `null` where it is undetermined. */
  readonly periods?: readonly (AsJson<DateTime> | null)[];
  /** Whether its rows may read otherwise later under the same reference: money facts, corrected or withdrawn, a draw
   *  with its visits, and a table where a member said of what periods its rows are. Every other input is named by its own
   *  bytes, or never changes once held. */
  readonly changes?: true;
  /** What it gives figures as, for a result to tell. */
  readonly as: GivenAs;
  /** For money facts, which of them count and what became of the others. */
  readonly money?: MoneyCounted;
};

const fingerprintOf = (value: JsonValue): Sha256Hex => sha256(canonicalJson(value));

const UNDETERMINED_CAPTURE: Grade = { scale: "capture", letter: null };

/** The locale whose marks are the grammar's own (comma groups, a point for decimals): a column that states a locale
 *  holds its figures in that form, so the evaluator reads them in it, never as a number two locales read apart. */
const CANONICAL_LOCALE = "en";

/** A held table's fields as the evaluator takes them, from its columns: a unit of three capitals read as a currency,
 *  a column that states a locale read in the canonical form its cells are held in, and the column that holds each row's
 *  period said by its role, whatever its name. */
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
    ...(column.role === "period" ? { role: "period" as const } : {}),
  }));

/** The name by which a column that nobody gave a role is taken to hold the rows' periods, as `bio-calc/1` takes it. */
const PERIOD = "period";

/** The place of the column that holds each row's own period, by its role, or by its name where no column has one; -1 for
 *  none. */
function periodAt(cols: readonly Column[]): number {
  const at = (role: Column["role"]) => cols.findIndex((one) => one.role === role);
  const byRole = [at("period"), at("roster_period")].find((one) => one >= 0);
  return byRole ?? cols.findIndex(({ name, role }) => name === PERIOD && role === null);
}

/** A held table as the evaluator takes it: its fields, and its rows as objects of their cells as written, an empty
 *  cell empty. */
export function tableInput({ table, rows }: TableWhole): TableInput {
  const cols = table.columns;
  return {
    fields: fieldsOf(cols),
    rows: rows().map(({ cells }) => Object.fromEntries(cols.map((column, k) => [column.name, cells[k] ?? ""]))),
  };
}

/** What is told of a table, a set or a draw the call sees, or `null` for one it doesn't see. */
export function countedSeen(state: AnalysisState, ctx: CallContext, ref: CountedRef) {
  const told = countedOf(state.datasets, ctx, ref);
  return told.ok ? told.value : null;
}

/** The period of a row of a table, by what stands written in the column of its period. */
type PeriodRead = (written: string) => ReturnType<typeof periodSaid>;

/** How the periods of a table's rows are read where a member said of what unit they are; `null` where nobody did, and
 *  each is what is written. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
function periodsSaid(state: AnalysisState, { resolution }: Table): PeriodRead | null {
  if (!("rows" in resolution) || resolution.said === null) return null;
  const unit = resolution.rows;
  const jurisdiction = state.jurisdiction();
  const known = new Map<string, ReturnType<typeof periodSaid>>();
  return (written) => {
    const held = known.get(written);
    if (held !== undefined) return held;
    const read = periodSaid(written, unit, jurisdiction);
    known.set(written, read);
    return read;
  };
}

/** A held table as a recipe is evaluated over it, its figures judged: the column of its rows' periods is known as it is
 *  where these are told, a roster's and one by its name too; and where a member said of what unit these are, and that isn't what is written, a column of its own holds
 *  each row's period by its two days, empty where it can't be told, and what is written stays as it is. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
function datedInput(
  whole: TableWhole,
  said: PeriodRead | null,
): { readonly bound: TableInput; readonly said: boolean } {
  const { columns } = whole.table;
  const { fields, rows } = tableInput(whole);
  const at = periodAt(columns);
  const column = columns[at];
  if (column === undefined) return { bound: { fields, rows }, said: false };
  const own = (rows as readonly { readonly [field: string]: string }[]).map((row) => row[column.name] ?? "");
  const read = said === null ? [] : own.map(said);
  if (read.every((one) => one === "written")) {
    const role = "period" as const;
    return { bound: { fields: fields.map((one, k) => (k === at ? { ...one, role } : one)), rows }, said: false };
  }
  let name = `${column.name} (first and last day)`;
  while (fields.some((one) => one.name === name)) name = `${name} `;
  const days = read.map((one, k) => (one === "written" ? own[k] : one === null ? "" : `${one.start}/${one.end}`));
  return {
    bound: {
      fields: [...fields.map(({ role: _, ...one }) => one), { name, type: "string", role: "period" }],
      rows: (rows as readonly { readonly [field: string]: JsonValue }[]).map((row, k) => ({
        ...row,
        [name]: days[k] ?? "",
      })),
    },
    said: true,
  };
}

/** What a table's rows are told as: each by the number its sheet gave it, its own period and what its source says of how
 *  settled it is, in the columns that hold them, else what is said of the whole table. */
function rowsOfTable({ table, rows }: TableWhole, said: PeriodRead | null): GivenAs {
  const period = periodAt(table.columns);
  const standing = table.columns.findIndex(({ role }) => role === "standing");
  const whole = { of: null, period: wholeOf(table), standing: table.standing.standing } as const;
  let held: ReturnType<typeof rows> | null = null;
  return {
    whole,
    rows: (place) => {
      held ??= rows();
      const row = held[place];
      if (row === undefined) throw new TypeError("analysis: a row taken is none of its table");
      const written = row.cells[period] ?? "";
      const read = said === null || written === "" ? "written" : said(written);
      return {
        of: { row: row.row },
        period: read !== "written" ? read : written === "" ? whole.period : { written },
        standing: standing < 0 ? whole.standing : standingIn(row.cells[standing] ?? ""),
      };
    },
  };
}

/** What a set, a table or a draw is read as, as the evaluator takes it, or `null` where the call doesn't see it; whether
 *  its rows are people, or may read otherwise later; and whether a member's word on its rows' periods is in them. */
function rowsCounted(
  state: AnalysisState,
  ctx: CallContext,
  ref: CountedRef,
  isJudged: boolean,
): {
  readonly bound: TableInput;
  readonly as: GivenAs;
  readonly people?: true;
  readonly changes?: true;
  readonly said?: true;
} | null {
  if ("table" in ref) {
    const whole = tableWhole(state.datasets, ctx, ref.table);
    if (!whole.ok) return null;
    const isOfPeople = whole.value.table.columns.some(({ role }) => role === "person_key" || role === "roster_person");
    const people = isOfPeople ? { people: true as const } : {};
    const read = periodsSaid(state, whole.value.table);
    const as = rowsOfTable(whole.value, read);
    if (!isJudged) return { bound: tableInput(whole.value), as, ...people };
    const { bound, said } = datedInput(whole.value, read);
    return { bound, as, ...people, ...(said && { said, changes: said }) };
  }
  if ("set" in ref) {
    const whole = setWhole(state.datasets, ctx, ref.set);
    if (!whole.ok) return null;
    const rows = whole.value.ids.map((id) => ({ id }));
    return { bound: { fields: [{ name: "id", type: "string" }], rows }, as: "things" };
  }
  const whole = drawWhole(state.datasets, ctx, ref.draw);
  if (!whole.ok) return null;
  const { draw, standings } = whole.value;
  if (standings === null) {
    const rows = draw.sample.map((item) => ({ item }));
    return { bound: { fields: [{ name: "item", type: "string" }], rows }, as: "things" };
  }
  // A draw carrying its question is bound as its visits stand, one row for each thing drawn.
  const fields: readonly TableField[] = [
    { name: "item", type: "string" },
    { name: "standing", type: "string" },
  ];
  const rows = standings.map(({ item, standing }) => ({ item, standing }));
  return { bound: { fields, rows }, as: "things", changes: true };
}

/** Binds one input for the call, or says why it cannot: not held or not seen (`unknown`), or a figure whose passage
 *  the call may not see (`passage`). Of money facts, those that count by what was chosen are bound (`chosen`, `null` for
 *  a calculation made before that was asked, which counts each); of one made already, with `all` (`moneyCounted`). */
// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function bindInput(
  state: AnalysisState,
  ctx: CallContext,
  { name, ref }: InputGiven,
  chosen: FiguresChosen | null,
  words?: "all",
): Bound | "unknown" | "passage" {
  if ("moneyFacts" in ref) return moneyInput(state, ctx, name, ref.moneyFacts, chosen, words);
  if ("figure" in ref) {
    if (!state.sees(ctx, ref.cites.document)) return "passage";
    // A figure a member read from a passage is a single reading, capped at C as every single reading is.
    return {
      bound: ref.figure as unknown as Figure,
      fingerprint: fingerprintOf({ ...ref } as unknown as JsonValue),
      grade: { scale: "capture", letter: "C" },
      why: "derivation_cap",
      people: false,
      withdrawn: 0,
      transfers: false,
      refs: [ref.cites.document],
      parties: null,
      as: {
        figure: {
          of: null,
          period: ref.says?.period ?? null,
          standing: ref.says?.standing.standing ?? "undetermined",
        },
        chosen: null,
      },
    };
  }
  if ("calculation" in ref) {
    const row = calculationRow(state, ctx, ref.calculation);
    if (row === null) return "unknown";
    const { value, apart, transfersBetweenFunds, figures } = heldOf<Results>(state, heldAs.results(text(row.id)));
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
      as: {
        figure: { of: null, period: json<AsJson<DateTime>>(row.period), standing: standingOver(figures ?? null) },
        chosen: termsHeld(row).figures,
      },
    };
  }
  const told = countedSeen(state, ctx, ref);
  const rows = told === null ? null : rowsCounted(state, ctx, ref, chosen !== null);
  if (told === null || rows === null) return "unknown";
  return {
    bound: rows.bound,
    // What a member said of the rows' periods is no part of the table's own bytes.
    fingerprint: rows.said
      ? fingerprintOf({ table: told.fingerprint, rows: rows.bound.rows as JsonValue })
      : told.fingerprint,
    grade: told.grade,
    why: told.why,
    people: rows.people === true,
    withdrawn: 0,
    transfers: false,
    refs: ["table" in ref ? ref.table : "set" in ref ? ref.set : ref.draw],
    parties: null,
    as: rows.as,
    ...(rows.changes === undefined ? {} : { changes: rows.changes }),
  };
}

/** A money fact as a result tells it. */
export const factTold = (fact: MoneyFact): FigureTold => ({
  of: { fact: fact.id },
  period: periodOfFact(fact),
  standing: fact.standing.standing,
});

/** Money facts as a table: one row per fact that counts, a withdrawn one counted apart and never as zero;
 *  its bytes the canonical JSON of the facts as read, so a fact corrected or withdrawn changes them. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
function moneyInput(
  state: AnalysisState,
  ctx: CallContext,
  name: string,
  ids: readonly MoneyFactId[],
  chosen: FiguresChosen | null,
  words?: "all",
): Bound | "unknown" {
  const money = moneyCounted(state, ctx, name, ids, chosen, words);
  if (money === null) return "unknown";
  const { facts, withdrawn } = money;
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
      ...(name === "period" ? { role: "period" as const } : {}),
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
    refs: [...ids, ...money.beside],
    parties: weakestParties(facts.map((fact) => fact.grade.parties?.weaker ?? null)),
    periods: facts.map((fact) => fact.period.period),
    changes: true,
    as: {
      rows: (row) => factTold(facts[row] as MoneyFact),
      whole: { of: null, period: null, standing: "undetermined" },
    },
    money,
  };
}

// ---- calculations ----

/** A calculation held, when it is not fenced from the call and the call may see every input it names, its threshold's
 *  passage or norm, what states whether its target binds the body, and, for a workbook, its capture and every binding's
 *  source; one it may not see is answered as absent, and so to everybody is one that rested on a document deleted
 *  since, or read in a file that gave way. With `lost`, one too that is withheld only since a table that it counts has a
 *  row of an event that the call lost (`countedLost`), which is for `occurrenceEvidence` alone. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
export function calculationRow(
  state: AnalysisState,
  ctx: CallContext,
  id: string,
  seen: Set<string> = new Set(),
  lost = false,
): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${id}`);
  if (row === undefined || row.gone !== null || seen.has(id) || !state.open(ctx, row.focus)) return null;
  const within = new Set([...seen, id]);
  for (const { ref } of inputsHeld(state, id)) if (!refStands(state, ctx, row, ref, within, lost)) return null;
  if (!measureSeen(state, ctx, row)) return null;
  if (chosenHeld(row) !== null && !besideSeen(state, ctx, row)) return null;
  if (row.workbook !== null && !workbookSeen(state, ctx, text(row.id), lost)) return null;
  return row;
}

/** When a held calculation was made, by which it is told what it was read in. */
const madeAt = (row: Row): Instant => text(row.made_at) as Instant;

/** Whether the call may see all that a held calculation was measured against: its threshold, and what puts the norm of its
 *  target in force. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function measureSeen(state: AnalysisState, ctx: CallContext, row: Row): boolean {
  if (row.threshold !== null && !thresholdSeen(state, ctx, json<Threshold>(row.threshold), madeAt(row))) return false;
  if (row.target === null) return true;
  const id = text(row.id);
  const { binding } = heldOrNone<EvaluationRead>(state, heldAs.read(id)) ?? {};
  return restsSeen(state, ctx, binding, madeAt(row), goneBehind(state, id));
}

/** Whether the call may see what a calculation counted or left out beside the money facts its inputs name, and the
 *  documents that say how settled its figures are. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
function besideSeen(state: AnalysisState, ctx: CallContext, row: Row): boolean {
  const judged = heldOrNone<EvaluationRead>(state, heldAs.read(text(row.id)))?.judged;
  return (
    judged === undefined ||
    (Object.values(judged.beside).every((facts) => facts.every((fact) => factOf(state.money, ctx, fact).ok)) &&
      judged.saidIn.every((document) => state.sees(ctx, document) && state.standsIn(document, madeAt(row))))
  );
}

/** The money facts that an input of a held calculation rests on: those it names, and any other state of their figures
 *  that it counted or left out. */
export const factsUnder = (
  state: AnalysisState,
  calculation: string,
  { name, ref }: InputGiven,
): readonly MoneyFactId[] =>
  "moneyFacts" in ref
    ? [...ref.moneyFacts, ...(heldOrNone<EvaluationRead>(state, heldAs.read(calculation))?.judged?.beside[name] ?? [])]
    : [];

/** The inputs a held calculation names, in the order given; none for a workbook. */
export const inputsHeld = (state: AnalysisState, calculation: string): readonly Input[] =>
  heldOf<readonly Input[]>(state, heldAs.inputs(calculation));

/** Whether the call may see what is counted; with `lost`, or could but for an event that it lost (`countedLost`). */
const isCounted = (state: AnalysisState, ctx: CallContext, ref: CountedRef, lost: boolean): boolean =>
  countedSeen(state, ctx, ref) !== null || (lost && countedLost(state.datasets, ctx, ref));

/** Whether the call may see what one input refers to, as it now stands. */
export function refSeen(
  state: AnalysisState,
  ctx: CallContext,
  ref: InputRef,
  seen: Set<string> = new Set(),
  lost = false,
): boolean {
  if ("moneyFacts" in ref) return ref.moneyFacts.every((id) => factOf(state.money, ctx, id).ok);
  if ("figure" in ref) return state.sees(ctx, ref.cites.document);
  if ("calculation" in ref) return calculationRow(state, ctx, ref.calculation, seen, lost) !== null;
  return isCounted(state, ctx, ref, lost);
}

/** The same of what a calculation held refers to, as it was read when that was made: a table that came in again after
 *  it was expunged isn't it, nor is a figure whose passage stood in a file that gave way since. */
const refStands = (
  state: AnalysisState,
  ctx: CallContext,
  row: Row,
  ref: InputRef,
  seen?: Set<string>,
  lost = false,
): boolean =>
  "figure" in ref
    ? state.reads(ctx, ref.cites, madeAt(row))
    : refSeen(state, ctx, ref, seen, lost) && (!("table" in ref) || isTableThen(state, text(row.id), ref.table));

/** Whether the call may see the source of a binding of a workbook, as it was read when that was made. */
export function bindingSeen(state: AnalysisState, ctx: CallContext, binding: Row, lost = false): boolean {
  const source = json<{ readonly table?: TableKey; readonly cites?: CitedPassage }>(binding.source);
  return source.table !== undefined
    ? isCounted(state, ctx, { table: source.table }, lost) &&
        isTableThen(state, text(binding.calculation), source.table)
    : source.cites !== undefined && state.reads(ctx, source.cites, madeAt(binding));
}

/** The name of the first input of a held calculation, or the id of the first binding of a workbook, whose source the
 *  call is shown no more; `undefined` where it is shown each. */
export const refLost = (state: AnalysisState, ctx: CallContext, row: Row): string | undefined =>
  row.workbook === null
    ? inputsHeld(state, text(row.id)).find(({ ref }) => !refStands(state, ctx, row, ref))?.name
    : (state
        .rows(sql`SELECT * FROM ${WORKBOOK_BINDING} WHERE calculation = ${text(row.id)}`)
        .find((binding) => !bindingSeen(state, ctx, binding))?.id as string | undefined);

/** The passages that the target of a norm rests on, beside the norm's own text; `null` where the call may not read a target. */
export function targetCites(state: AnalysisState, ctx: CallContext, norm: string): readonly CitedPassage[] | null {
  const detail = policyDetail(state.policies, ctx, norm as Parameters<typeof policyDetail>[2]);
  const target = detail.ok ? (detail.value?.target ?? null) : null;
  if (target === null) return null;
  const { metric, threshold, period, definition } = target;
  return [metric, threshold, period, definition].flatMap((one) => ("cites" in one ? [one.cites] : []));
}

/** Whether the call may see what a threshold rests on, as it was read at that instant: its passage; or its norm, the
 *  text of it and the passages its target rests on. A declaration is never revised, so a norm answered here without a
 *  target is one whose target the call may not read. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
function thresholdSeen(state: AnalysisState, ctx: CallContext, threshold: Threshold, at: Instant): boolean {
  if ("value" in threshold) return state.reads(ctx, threshold.cites, at);
  const measure = isMeasure(state.norms, ctx, threshold.norm);
  if (!measure.ok || !measure.value.measure) return false;
  return targetCites(state, ctx, threshold.norm)?.every((cites) => state.stands(cites, at)) ?? false;
}

/** Whether the call may see a workbook's capture and every binding's source, a withdrawn one included, since a read
 *  answers every binding. */
export function workbookSeen(state: AnalysisState, ctx: CallContext, calculation: string, lost = false): boolean {
  const [book] = state.rows(
    sql`SELECT w.document, w.capture, c.made_at FROM ${WORKBOOK} w JOIN ${CALCULATION} c ON c.id = w.calculation WHERE w.calculation = ${calculation}`,
  );
  if (book === undefined) return false;
  const document = text(book.document);
  return (
    state.sees(ctx, document) &&
    state.standsIn(document, madeAt(book)) &&
    state.isFile(document, text(book.capture)) &&
    state
      .rows(sql`SELECT * FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation}`)
      .every((binding) => bindingSeen(state, ctx, binding, lost))
  );
}

/** What each input that a calculation's grade facts name refers to, by that name; for a workbook, each binding's source
 *  by the binding's id. */
export const refsHeld = (state: AnalysisState, row: Row): ReadonlyMap<string, InputRef> =>
  new Map(
    row.workbook === null
      ? inputsHeld(state, text(row.id)).map((input) => [input.name, input.ref] as const)
      : state
          .rows(sql`SELECT id, source FROM ${WORKBOOK_BINDING} WHERE calculation = ${text(row.id)}`)
          .map((binding) => [text(binding.id), json<InputRef>(binding.source)] as const),
  );

/** A held calculation's grade facts as the call reads them: as computed, save that a table input is graded by the
 *  declaration of it the call sees, and a calculation input by its own grade read so; so one made from a capture the
 *  call may not see grades nothing for it. The parties' go by no mention that is kept from the call (`partiesTold`). */
// canon:m3nb22 — A count is a disclosure
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function gradeSeen(state: AnalysisState, ctx: CallContext, row: Row): GradeFacts {
  const id = text(row.id);
  const made = heldOf<GradeFacts>(state, heldAs.grade(id));
  const refs = refsHeld(state, row);
  const isWhole = isGivenAll(ctx);
  const inputs = made.inputs.map((one) => {
    const ref = refs.get(one.name);
    if (ref !== undefined && "table" in ref) {
      const table = countedSeen(state, ctx, ref);
      return table === null ? one : { ...one, grade: table.grade, why: table.why };
    }
    if (ref !== undefined && "calculation" in ref) {
      const [input] = state.rows(sql`SELECT * FROM ${CALCULATION} WHERE id = ${ref.calculation}`);
      if (input === undefined) return one;
      const its = gradeSeen(state, ctx, input);
      return { ...one, grade: its.grade, ...(isWhole ? {} : { parties: its.parties }) };
    }
    if (!isWhole && ref !== undefined && "moneyFacts" in ref)
      return { ...one, parties: partiesTold(state, ctx, id, { name: one.name, ref }, one.parties) };
    return one;
  });
  const parties = isWhole ? made.parties : weakestParties(inputs.map((one) => one.parties));
  return { ...made, grade: weakest(inputs.map((one) => one.grade)), parties, inputs };
}

/** The weakest of the grades given; with none, undetermined. */
export const weakest = (grades: readonly Grade[]): Grade =>
  grades.reduce<Grade | null>((a, b) => (a === null ? b : weakerGrade(a, b)), null) ?? UNDETERMINED_CAPTURE;

/** The weakest of the parties' grades given, those that name no party aside; `null` where none names one. */
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
export const weakestParties = (grades: readonly (Grade | null)[]): Grade | null =>
  grades.reduce((a, b) => (a === null ? b : b === null ? a : weakerGrade(a, b)), null);
