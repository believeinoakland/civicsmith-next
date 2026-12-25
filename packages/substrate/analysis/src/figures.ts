// The figures behind a result: which rows of each input the steps took and which a period asked for left out, found by
// the evaluator itself over rows that carry their number; their periods and standings, counted, with the days they reach
// and a first page; and what is suggested for figures of several resolutions.
import {
  type EvaluateOptions,
  evaluate,
  type FigureStanding,
  figureStandings,
  type PeriodOver,
  type Recipe,
  type Step,
  type TableInput,
  type TraceStep,
} from "@civicsmith/found-calc";
import {
  bounds,
  civilPeriod,
  civilPeriodUnits,
  comparePeriods,
  type DateTime,
  fiscalPeriod,
  isCalendarDate,
  type Jurisdiction,
  localDay,
} from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { RowsPeriod } from "@civicsmith/substrate-datasets";
import type { FigureLeftOutWhy, FigurePeriod, FiguresChosen, FigureTold, InputFigures } from "../contract.ts";

/** A figure left out, with why. */
export type LeftOutTold = InputFigures["leftOut"]["listed"][number];

/** What an input gives figures as: its rows, each told by its place, and the whole of them; one figure, with what was chosen in the terms of
 *  the calculation it is of; or things that are no figures. */
export type GivenAs =
  | { readonly rows: (row: number) => FigureTold; readonly whole: FigureTold }
  | { readonly figure: FigureTold; readonly chosen: FiguresChosen | null }
  | "things";

/** The most figures listed of an input, and of those it left out. */
export const LISTED = 100;

// ---- periods ----

/** A period's first and last day, or `null` where it isn't known by its days: an approximate one, one with an open end,
 *  or what no date reads as. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function daysOf(period: FigurePeriod): readonly [first: string, last: string] | null {
  if ("start" in period) return [period.start, period.end];
  const at: DateTime = "written" in period ? dateWritten(period.written) : (period as DateTime);
  const exact = comparePeriods(at, at);
  const read = bounds(at);
  if ("refused" in exact || "refused" in read || exact.same !== "yes") return null;
  if (read.earliest === null || read.latest === null) return null;
  const last = new Date(Date.parse(read.latest) - 1000).toISOString().replace(/\.\d+Z$/, "Z");
  const days = [localDay(read.earliest, at.zone), localDay(last, at.zone)];
  const [first, end] = days;
  return typeof first === "string" && typeof end === "string" ? [first, end] : null;
}

/** A period as a table's row has it, read as a date: whole days are all that is asked of it, whatever its zone. */
function dateWritten(written: string): DateTime {
  const day = written.trim().slice(0, 10);
  const isAtTime = isCalendarDate(day) && /^[T ]/.test(written.trim().slice(10));
  return { value: isAtTime ? day : written.trim(), precision: "edtf", zone: "UTC" };
}

/** The period a table's row is of, where a member said the unit of its rows' periods: a year written alone is the fiscal
 *  year it names; else it is the one of those periods that holds what is written whole; `written` where that is it, or
 *  none holds it; and `null` where nothing says when such a period begins. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
export function periodSaid(
  written: string,
  unit: RowsPeriod,
  jurisdiction: Jurisdiction,
): Extract<FigurePeriod, { readonly start: string }> | "written" | null {
  const days = daysOf({ written });
  if (days === null) return "written";
  const [first, last] = days;
  const isYear = unit.unit === "fiscal_year" && /^\d{4}$/.test(written.trim());
  const holding = (date: string): object =>
    unit.unit === "fiscal_year"
      ? fiscalPeriod({ date, body: unit.body, jurisdiction })
      : civilPeriod({ date, unit: unit.unit, jurisdiction });
  let found = holding(first);
  // A year named by its start holds the last day of the calendar year of that name, and one by its end the first.
  if (isYear && "trace" in found && (found.trace as { readonly namedBy?: string }).namedBy === "start")
    found = holding(last);
  if (!("start" in found && "end" in found)) return null;
  const { start, end } = found as { readonly start: string; readonly end: string };
  if (start === first && end === last) return "written";
  return isYear || last <= end ? { start, end } : "written";
}

// ---- which rows the steps took ----

/** What became of the rows of one table, by their place in it: those the steps took, and those that a period asked for
 *  left out. */
type Taken = { readonly taken: Set<number>; readonly out: Map<number, FigureLeftOutWhy> };

/** The steps and inputs that a step reads: the rows it takes one by one (`rows`), a table it counts, adds up or groups
 *  (`measured`), and single values. A share's part is a selection of its whole, so its rows are among the whole's. */
export function readsOf(step: Step): {
  readonly rows?: readonly string[];
  readonly measured?: readonly string[];
  readonly values?: readonly string[];
} {
  switch (step.op) {
    case "select":
    case "span":
    case "sort":
      return { rows: [step.from] };
    case "join":
      return { rows: [step.left, step.right] };
    case "count":
    case "sum":
    case "group":
      return { measured: [step.from] };
    case "share":
      return { measured: [step.whole] };
    case "difference":
    case "compare":
      return { values: [step.a, step.b] };
    case "ratio":
      return { values: [step.numerator, step.denominator] };
    case "round":
      return { values: [step.of] };
  }
}

/** All that a step reads, by name. */
export const allOf = (step: Step): readonly string[] => Object.values(readsOf(step)).flat();

/** The name under which a row carries its own place, which no field of any table ends in. */
function markFor(tables: ReadonlyMap<string, TableInput>): string {
  let mark = "row number of ";
  const names = [...tables.values()].flatMap(({ fields }) => fields.map(({ name }) => name));
  while (names.some((name) => name.includes(mark))) mark = `${mark} `;
  return mark;
}

type Cells = { readonly [field: string]: JsonValue };
type Rows = readonly Cells[];

/** A table whose every row carries its place under a field of its own. */
const numbered = (table: TableInput, field: string): TableInput => ({
  fields: [...table.fields, { name: field, type: "integer" }],
  rows: (table.rows as Rows).map((row, nth) => ({ ...row, [field]: String(nth) })),
});

/** What an evaluation was given besides its recipe. */
export type Evaluated = {
  readonly recipe: Recipe;
  readonly tables: ReadonlyMap<string, TableInput>;
  readonly trace: readonly TraceStep[];
  readonly options: Omit<EvaluateOptions, "cells">;
};

type Grouping = Extract<Step, { op: "group" }>;

/** The rows of each input that the output was made from, and those left out of a period asked for. A row that went into
 *  a group shares what became of the group: taken where a later step took it, left out where a period asked for left it
 *  out. Which rows a condition, a join, a group or a period takes is asked of the evaluator again, over the same rows
 *  with their places; it was within the bound on its work already, so none is set here. Beside them, the names of the
 *  values the output rests on. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:rwz6hm — A coarser figure is never turned into finer ones
export function rowsTaken({ recipe, tables, trace, options }: Evaluated): {
  readonly rows: ReadonlyMap<string, Taken>;
  readonly values: ReadonlySet<string>;
} {
  const steps = new Map(recipe.steps.map((step) => [step.as, step]));
  const mark = markFor(tables);
  /** What became of the rows of each input, and of the rows that each grouping answered. */
  const fates = new Map<string, Taken>();
  const fateOf = (name: string): Taken => {
    const held = fates.get(name) ?? { taken: new Set(), out: new Map() };
    fates.set(name, held);
    return held;
  };
  const isNumbered = (name: string): boolean => tables.has(name) || steps.get(name)?.op === "group";

  /** The rows that a step answers, worked out from the nearest inputs and groupings beneath it, whose rows carry their
   *  places. */
  const answered = (step: Step): TableInput => {
    const needed = new Set<string>();
    const bound: Record<string, TableInput> = {};
    const need = (one: Step): void => {
      const { rows = [], measured = [] } = readsOf(one);
      const crosswalk = one.op === "join" && one.crosswalk !== undefined ? [one.crosswalk.input] : [];
      for (const name of [...rows, ...measured, ...crosswalk])
        if (isNumbered(name)) bound[name] = tableAt(name);
        else if (!needed.has(name)) {
          needed.add(name);
          need(steps.get(name) as Step);
        }
    };
    need(step);
    const asked: Recipe = {
      method: recipe.method,
      inputs: Object.keys(bound).map((name) => ({ name, kind: "table" })),
      steps: [...recipe.steps.filter((one) => needed.has(one.as)), step],
      output: step.as,
    };
    const read = evaluate(asked, bound, options);
    if (!read.ok || typeof read.result === "string" || !("fields" in read.result))
      throw new TypeError("analysis: the rows of a step that was evaluated were not read again");
    return read.result;
  };
  const known = new Map<string, TableInput>();
  /** A step's table, or an input, whose rows carry the places of the inputs' and the groupings' rows they are. */
  const tableAt = (name: string): TableInput => {
    const held = known.get(name);
    if (held !== undefined) return held;
    const table = tables.get(name) ?? answered(steps.get(name) as Step);
    const read = isNumbered(name) ? numbered(table, `${mark}${name}`) : table;
    known.set(name, read);
    return read;
  };
  const marksOf = ({ fields }: TableInput) =>
    fields.flatMap(({ name: field }) => {
      const at = field.indexOf(mark);
      return at < 0 ? [] : [{ field, of: fateOf(field.slice(at + mark.length)) }];
    });

  /** The place, among the rows a grouping answered, of the group that each row it took went into: each row is made a
   *  group by itself, which has the group's own values beside its places. */
  const groupsOf = (step: Grouping, marks: readonly string[]): ((row: Cells) => number | undefined) => {
    const { op } = step.measure;
    const measures = new Set<string>(op === "average" ? [op, "count"] : [op]);
    const answers = tableAt(step.as);
    const own = answers.fields.flatMap(({ name }) => (measures.has(name) || name.includes(mark) ? [] : [name]));
    const values = (row: Cells) => JSON.stringify(own.map((field) => row[field]));
    const places = new Map((answers.rows as Rows).map((row, nth) => [values(row), nth]));
    const rowOf = (row: Cells) => JSON.stringify(marks.map((field) => String(row[field])));
    const each = answered({ ...step, by: [...step.by, ...marks] }).rows as Rows;
    const groups = new Map(each.map((row) => [rowOf(row), places.get(values(row))]));
    return (row) => groups.get(rowOf(row));
  };
  /** Tells what became of the rows of a table that a step counts, adds up or groups, or that are the answer. */
  const tell = (step: Step | null, name: string): void => {
    const table = tableAt(name);
    const marks = marksOf(table);
    const told = step === null ? undefined : trace.find((one) => one.step === step.as);
    const aside = new Set(told?.setAside.map(({ row }) => row));
    const left = new Map(told?.leftOut?.map(({ row, why }) => [row, why]));
    const grouping = step?.op === "group" ? step : null;
    const groups =
      grouping === null
        ? null
        : groupsOf(
            grouping,
            marks.map(({ field }) => field),
          );
    const became = (row: Cells, nth: number): FigureLeftOutWhy | "taken" | null => {
      if (aside.has(nth)) return null;
      const why = left.get(nth);
      if (why !== undefined) return why;
      if (grouping === null || groups === null) return "taken";
      const group = groups(row);
      if (group === undefined) return grouping.over === undefined ? null : "period_outside";
      const { taken, out } = fateOf(grouping.as);
      return taken.has(group) ? "taken" : (out.get(group) ?? null);
    };
    for (const [nth, row] of (table.rows as Rows).entries()) {
      const what = became(row, nth);
      if (what === null) continue;
      for (const { field, of } of marks)
        if (what === "taken") of.taken.add(Number(row[field]));
        else of.out.set(Number(row[field]), what);
    }
  };

  const under = new Set<string>();
  const values = new Set<string>();
  const walk = (name: string): void => {
    if (under.has(name)) return;
    under.add(name);
    const step = steps.get(name);
    if (step !== undefined) for (const one of allOf(step)) walk(one);
    else if (!tables.has(name)) values.add(name);
  };
  walk(recipe.output);
  // The output's own rows, where it is a table.
  const output = steps.get(recipe.output) as Step;
  if (output.op === "group" || (readsOf(output).rows ?? []).length > 0) tell(null, output.as);
  // Whatever reads a grouping stands after it, so what became of its groups is known once it is come to.
  for (const step of recipe.steps.toReversed())
    if (under.has(step.as)) for (const one of readsOf(step).measured ?? []) tell(step, one);
  const rows = new Map([...tables.keys()].map((name) => [name, fateOf(name)]));
  for (const { taken, out } of rows.values()) for (const place of taken) out.delete(place);
  return { rows, values };
}

/** The steps that a sum or a share adds figures up from with none among them, though figures were given: money facts
 *  none of which counts, or figures combined over a period in which none counts. Told by the first such step, with the
 *  inputs' figures as they stand to it; `null` where there is none. A count of none is none. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:8ghvb1 — Undetermined is a first-class answer
export function nothingCounted(
  given: readonly FiguresGiven[],
  evaluated: Evaluated,
): { readonly step: string; readonly figures: readonly InputFigures[] } | null {
  const { recipe, tables, trace } = evaluated;
  const steps = new Map(recipe.steps.map((step) => [step.as, step]));
  const traced = new Map(trace.map((one) => [one.step, one]));
  const rowsOf = (name: string): number | undefined => {
    const table = tables.get(name);
    if (table !== undefined) return (table.rows as Rows).length;
    const output = traced.get(name)?.output;
    return typeof output === "object" && "rows" in output ? output.rows : undefined;
  };
  for (const step of recipe.steps) {
    if ((step.op !== "sum" && step.op !== "share") || step.field === undefined) continue;
    const from = step.op === "sum" ? step.from : step.part;
    if (rowsOf(from) !== 0 || !traced.has(step.as)) continue;
    const under = new Set([from]);
    for (const name of under) for (const one of steps.has(name) ? allOf(steps.get(name) as Step) : []) under.add(one);
    const combined = [...under].flatMap((name) => {
      const one = steps.get(name);
      return one?.op === "group" && one.over !== undefined && one.measure.op !== "count" ? [one] : [];
    });
    const money = given.filter(({ name, isMoney }) => isMoney && under.has(name) && rowsOf(name) === 0);
    if (combined.length === 0 && money.length === 0) continue;
    const figures = figuresTold(given, { ...evaluated, recipe: { ...recipe, output: step.as } });
    const isAside = [...under].some((name) => (traced.get(name)?.setAside.length ?? 0) > 0);
    // Nothing added to nothing is none; but nothing has no last, no average and no highest.
    const isNoSum = combined.some(({ measure }) => measure.op !== "sum");
    if (money.length > 0 || isAside || isNoSum || figures.some(({ leftOut }) => leftOut.count > 0))
      return { step: step.as, figures };
  }
  return null;
}

// ---- what a result says ----

/** An input, what it gives figures as, and what was left out of it before anything was evaluated. */
export type FiguresGiven = {
  readonly name: string;
  readonly as: GivenAs;
  readonly leftOut: readonly LeftOutTold[];
  /** Whether another state of the same counts in place of the whole input, and why. */
  readonly out: FigureLeftOutWhy | null;
  /** Whether they are money facts, of which one that doesn't count is no row at all. */
  readonly isMoney: boolean;
};

/** Tells the figures of each input that a result was made from, and apart from them those left out, within the bound of
 *  a read: counted, by standing too, with the days they reach and the first of them. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function figuresTold(given: readonly FiguresGiven[], evaluated: Evaluated): readonly InputFigures[] {
  const read = rowsTaken(evaluated);
  const days = new Map<string, ReturnType<typeof daysOf>>();
  const daysAt = (period: FigurePeriod | null) => {
    if (period === null) return null;
    const key = JSON.stringify(period);
    const held = days.get(key);
    if (held !== undefined) return held;
    const found = daysOf(period);
    days.set(key, found);
    return found;
  };
  return given.map(({ name, as, leftOut, out }): InputFigures => {
    const chosen = typeof as === "object" && "chosen" in as ? as.chosen : null;
    const { taken, out: rowsOut } = read.rows.get(name) ?? { taken: new Set<number>(), out: new Map() };
    let figures: readonly FigureTold[] = [];
    let left: readonly LeftOutTold[] = leftOut;
    if (as === "things") figures = [];
    else if (out !== null) left = [{ ...("figure" in as ? as.figure : as.whole), why: out }];
    else if ("figure" in as) figures = read.values.has(name) ? [as.figure] : [];
    else {
      const rowAt = as.rows;
      const inOrder = (places: Iterable<number>) => [...places].toSorted((a, b) => a - b);
      figures = inOrder(taken).map(rowAt);
      left = [...leftOut, ...inOrder(rowsOut.keys()).map((row) => ({ ...rowAt(row), why: rowsOut.get(row) }))];
    }
    const standings: { [Standing in FigureStanding]?: number } = {};
    let span = null as InputFigures["span"];
    let unplaced = 0;
    for (const { period, standing } of figures) {
      standings[standing] = (standings[standing] ?? 0) + 1;
      const reach = daysAt(period);
      if (reach === null) unplaced++;
      else {
        const [from, to] = reach;
        span = {
          from: span === null || from < span.from ? from : span.from,
          to: span === null || to > span.to ? to : span.to,
        };
      }
    }
    return {
      input: name,
      count: as === "things" ? taken.size : figures.length,
      standings,
      span,
      unplaced,
      listed: figures.slice(0, LISTED),
      leftOut: { count: left.length, listed: left.slice(0, LISTED) },
      chosen,
    };
  });
}

/** The one standing that all the figures behind a result have, else undetermined. */
export function standingOver(figures: readonly InputFigures[] | null): FigureStanding {
  const met = new Set((figures ?? []).flatMap(({ standings }) => Object.keys(standings) as FigureStanding[]));
  const [only] = met;
  return met.size === 1 && only !== undefined ? only : "undetermined";
}

/** What a row's own cell says of how settled it is, or `undetermined` where it names no standing. */
export const standingIn = (cell: string): FigureStanding =>
  figureStandings.find((one) => one === cell.trim().toLowerCase()) ?? "undetermined";

// ---- what is suggested ----

/** The resolution of one period: its calendar unit, a fiscal year that holds for every body, or its two days; `null`
 *  where it isn't known by its days. */
export function resolutionOf(period: FigurePeriod, jurisdiction: Jurisdiction): PeriodOver | null {
  const days = daysOf(period);
  if (days === null) return null;
  const [start, end] = days;
  const isIt = (found: object) => "start" in found && "end" in found && found.start === start && found.end === end;
  for (const unit of civilPeriodUnits)
    if (unit === "fiscal_year") {
      if (isIt(fiscalPeriod({ date: start, body: "*", jurisdiction }))) return { unit, body: "*" };
    } else if (isIt(civilPeriod({ date: start, unit, jurisdiction }))) return { unit };
  return { unit: "named", start, end };
}

/** The most days a period of a unit has. */
const DAYS_IN = { day: 1, week: 7, month: 31, quarter: 92, year: 366, fiscal_year: 366 } as const;
const daysIn = (over: PeriodOver): number =>
  over.unit === "named" ? (Date.parse(over.end) - Date.parse(over.start)) / 86_400_000 + 1 : DAYS_IN[over.unit];

/** The coarsest of several resolutions, or `null` where there are fewer than two, or no one of them is: two periods
 *  named by their days, or two years that begin on different days, hold neither the other. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
export function coarsestOf(resolutions: readonly PeriodOver[]): PeriodOver | null {
  const apart = [...new Map(resolutions.map((one) => [JSON.stringify(one), one])).values()];
  if (apart.length < 2 || apart.filter(({ unit }) => unit === "named").length > 1) return null;
  const [first, second] = apart.toSorted((a, b) => daysIn(b) - daysIn(a));
  if (first === undefined || second === undefined) return null;
  // A year is never told coarser than another year by a day.
  return daysIn(first) - daysIn(second) < 2 ? null : first;
}
