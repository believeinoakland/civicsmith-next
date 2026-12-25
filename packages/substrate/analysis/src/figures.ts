// The figures behind a result: which rows of each input the steps took and which a period asked for left out, found by
// the evaluator itself over rows that carry their number; their periods and standings, counted, with the days they reach
// and a first page; and what is suggested for figures of several resolutions.
import {
  type Bindings,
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
const LISTED = 100;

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

// ---- which rows the steps took ----

/** The rows of one input that the steps took, by their place in it, and those that a period asked for left out. */
type Taken = { readonly taken: Set<number>; readonly out: Map<number, FigureLeftOutWhy> };

/** The steps and inputs that a step reads: the rows it takes one by one (`rows`), a table it counts, adds up or groups
 *  (`measured`), and single values. */
function readsOf(step: Step): {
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
      return { measured: [step.part, step.whole] };
    case "difference":
    case "compare":
      return { values: [step.a, step.b] };
    case "ratio":
      return { values: [step.numerator, step.denominator] };
    case "round":
      return { values: [step.of] };
  }
}

/** The name under which a row carries its own place, which no field of any table ends in. */
function markFor(tables: ReadonlyMap<string, TableInput>): string {
  let mark = "row number of ";
  const names = [...tables.values()].flatMap(({ fields }) => fields.map(({ name }) => name));
  while (names.some((name) => name.includes(mark))) mark = `${mark} `;
  return mark;
}

type Rows = readonly { readonly [field: string]: JsonValue }[];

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

/** The rows of each input that the steps behind the output took, and those left out of a period asked for. Which rows a
 *  condition, a join or a period takes is asked of the evaluator again, over the same rows with their places; it was
 *  within the bound on its work already, so none is set here. Beside them, the names of the values the output rests on. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:rwz6hm — A coarser figure is never turned into finer ones
export function rowsTaken({ recipe, tables, trace, options }: Evaluated): {
  readonly rows: ReadonlyMap<string, Taken>;
  readonly values: ReadonlySet<string>;
} {
  const steps = new Map(recipe.steps.map((step) => [step.as, step]));
  const mark = markFor(tables);
  const rows = new Map<string, Taken>([...tables.keys()].map((name) => [name, { taken: new Set(), out: new Map() }]));
  const values = new Set<string>();

  /** The inputs whose rows a step's still are, one for one. */
  const under = (name: string): readonly string[] => {
    const step = steps.get(name);
    if (step === undefined) return tables.has(name) ? [name] : [];
    return [...new Set((readsOf(step).rows ?? []).flatMap(under))];
  };
  const answer = (asked: Recipe, bound: Bindings): TableInput => {
    const read = evaluate(asked, bound, options);
    if (!read.ok || typeof read.result === "string" || !("fields" in read.result))
      throw new TypeError("analysis: the rows of a step that was evaluated were not read again");
    return read.result;
  };
  /** A step's table, or an input, whose rows carry the places of the inputs' rows they are. */
  const marked = new Map<string, TableInput>();
  const tableAt = (name: string): TableInput => {
    const held = marked.get(name);
    if (held !== undefined) return held;
    const input = tables.get(name);
    let table: TableInput;
    if (!steps.has(name) && input !== undefined) table = numbered(input, `${mark}${name}`);
    else {
      const needed = new Set([name]);
      for (const one of recipe.steps.toReversed())
        if (needed.has(one.as)) {
          const { rows: from = [], measured = [], values: of = [] } = readsOf(one);
          for (const each of [...from, ...measured, ...of]) needed.add(each);
          if (one.op === "join" && one.crosswalk !== undefined) needed.add(one.crosswalk.input);
        }
      const inputs = recipe.inputs.filter((one) => needed.has(one.name));
      table = answer(
        { ...recipe, inputs, steps: recipe.steps.filter((one) => needed.has(one.as)), output: name },
        Object.fromEntries(inputs.flatMap((one) => (tables.has(one.name) ? [[one.name, tableAt(one.name)]] : []))),
      );
    }
    marked.set(name, table);
    return table;
  };
  /** The places of a table's rows that a grouping sets in a period asked for: each row is made a group by itself. */
  const placedBy = (step: Extract<Step, { op: "group" }>, table: TableInput): ReadonlySet<number> => {
    const own = `${mark}itself`;
    const each: Step = { ...step, as: "each", from: "rows", by: [own], measure: { op: "count" } };
    const placed = answer(
      { method: recipe.method, inputs: [{ name: "rows", kind: "table" }], steps: [each], output: "each" },
      { rows: numbered(table, own) },
    );
    return new Set((placed.rows as Rows).map((row) => Number(row[own])));
  };
  const measure = (step: Step | null, name: string): void => {
    if (under(name).length === 0) return;
    const table = tableAt(name);
    const told = step === null ? undefined : trace.find((one) => one.step === step.as);
    const aside = new Set(told?.setAside.map(({ row }) => row));
    const out = new Map(told?.leftOut?.map(({ row, why }) => [row, why]));
    const placed = step?.op === "group" && step.over !== undefined ? placedBy(step, table) : null;
    const marks = table.fields.flatMap(({ name: field }) => {
      const at = field.indexOf(mark);
      const of = at < 0 ? undefined : rows.get(field.slice(at + mark.length));
      return of === undefined ? [] : [{ field, of }];
    });
    for (const [nth, row] of (table.rows as Rows).entries()) {
      if (aside.has(nth)) continue;
      const why = out.get(nth) ?? (placed === null || placed.has(nth) ? null : ("period_outside" as const));
      for (const { field, of } of marks) {
        const place = Number(row[field]);
        if (why === null) of.taken.add(place);
        else of.out.set(place, why);
      }
    }
  };

  const walked = new Set<string>();
  const walk = (name: string): void => {
    if (walked.has(name)) return;
    walked.add(name);
    const step = steps.get(name);
    if (step === undefined) {
      if (!tables.has(name)) values.add(name);
      return;
    }
    const { rows: from = [], measured = [], values: of = [] } = readsOf(step);
    for (const one of measured) measure(step, one);
    for (const one of [...from, ...measured, ...of]) walk(one);
  };
  walk(recipe.output);
  // The output's own rows, where it is a table no step measured.
  if ((readsOf(steps.get(recipe.output) as Step).rows ?? []).length > 0) measure(null, recipe.output);
  for (const { taken, out } of rows.values()) for (const place of taken) out.delete(place);
  return { rows, values };
}

// ---- what a result says ----

/** An input, what it gives figures as, and what was left out of it before anything was evaluated. */
export type FiguresGiven = {
  readonly name: string;
  readonly as: GivenAs;
  readonly leftOut: readonly LeftOutTold[];
  /** Whether another state of the same counts in place of the whole input, and why. */
  readonly out: FigureLeftOutWhy | null;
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
