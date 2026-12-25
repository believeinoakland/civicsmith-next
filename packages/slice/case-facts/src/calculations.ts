// What a calculation needs to be made again from a case alone: the bytes its inputs are carried as, its results as a
// case states them, the key they are stated under, and what the engine is given beside the inputs. Whoever prepares a
// case and whoever checks it use these, so both compute over the same bytes and compare one form.

import {
  type EvaluateOptions,
  type Evaluation,
  type Figure,
  type Hashing,
  type LeftOut,
  type MethodVersion,
  type Recipe,
  resultKey,
  type SetAside,
  type TableField,
  type TableInput,
  type Undetermined,
} from "@civicsmith/found-calc";
import type { Jurisdiction, Weekday } from "@civicsmith/found-civil-time";
import {
  canonicalJson,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type {
  CalculationInput,
  CalculationInputMalformed,
  CalculationOutput,
  CalculationResults,
  CalculationStep,
  FiscalYearRead,
  RecipeCalculation,
  WorkingCalendar,
} from "../contract.ts";
import { figure, table } from "./calculation-shape.ts";
import { DATA_NESTING, parseJson, pastNesting } from "./json.ts";
import { accept, refuse } from "./outcome.ts";

const HASHING: Hashing = { sha256, startSha256, canonicalJson: (value) => canonicalJson(value as JsonValue) };

const isTable = (input: TableInput | Figure): input is TableInput => "fields" in input;

// Only the fields a figure or a table's field has, and only those stated: the engine may hand one with more, and what it
// does not read is no part of what is fingerprinted.
const FIGURE = [
  ...["value", "low", "high", "sign", "precision", "lowPrecision", "highPrecision", "approximate"],
  ...["unit", "currency", "asRead"],
];
const FIELD = ["name", "type", "composed", "unit", "currency", "locale", "zone", "role"];
const only = <T extends object>(value: T, names: readonly string[]): T =>
  Object.fromEntries(
    names.flatMap((name) => {
      const held = (value as Readonly<Record<string, unknown>>)[name];
      return held === undefined ? [] : [[name, held]];
    }),
  ) as T;

type Cells = readonly JsonValue[];
/** A table's rows, each its cells in the order of its fields, whichever way they were given. */
function* cellsOf({ fields, rows }: TableInput): Generator<Cells> {
  if (typeof rows === "function") {
    const pass = rows();
    for (let next = pass.next(); next.done !== true; next = pass.next()) yield next.value;
  } else
    for (const row of rows)
      yield fields.map(({ name }) => (Object.hasOwn(row, name) ? ((row[name] as JsonValue) ?? null) : null));
}

type StatedTable = { readonly fields: readonly TableField[]; readonly rows: readonly (readonly JsonValue[])[] };

/** A table as it is written, an empty cell `null`. */
function stated(input: TableInput): StatedTable {
  const { fields } = input;
  const rows: Cells[] = [];
  for (const row of cellsOf(input)) {
    if (row.length !== fields.length) throw new TypeError("a row has not as many cells as the table has fields");
    rows.push(row.map((cell) => cell ?? null));
  }
  return { fields: fields.map((field) => only(field, FIELD)), rows };
}

// canon:fp4kz9 — What the case file holds
export function writeCalculationInput(input: TableInput | Figure): string {
  const text = canonicalJson(
    (isTable(input) ? stated(input) : { figure: only(input, FIGURE) }) as unknown as JsonValue,
  );
  // `readCalculationInput` would refuse it, so a case that carried it could never be recomputed.
  if (pastNesting(text, DATA_NESTING)) throw new TypeError("a cell nests deeper than a carried input may");
  return text;
}

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export function readCalculationInput(text: string): Outcome<TableInput | Figure, CalculationInputMalformed> {
  const malformed = refuse("calculation_input_malformed", {});
  if (pastNesting(text, DATA_NESTING)) return malformed;
  const read = parseJson(text);
  if (read === undefined || canonicalJson(read as JsonValue) !== text) return malformed;
  if (table(read, "") === null) {
    const { fields, rows } = read as StatedTable;
    return accept({ fields, rows: () => rows[Symbol.iterator]() });
  }
  const value = (read as { readonly figure?: unknown } | null)?.figure;
  return value !== undefined && Object.keys(read as object).length === 1 && figure(value, "") === null
    ? accept(value as Figure)
    : malformed;
}

const isUndetermined = (value: object): value is Undetermined => "undetermined" in value;
const amount = (value: Figure | Undetermined): Figure | Undetermined =>
  isUndetermined(value) ? { undetermined: true, why: value.why } : only(value, FIGURE);

function outputOf(result: Exclude<Evaluation["result"], TableInput>): Exclude<CalculationOutput, { is: "table" }> {
  if (typeof result === "string") return { is: "comparison", stands: result };
  if (isUndetermined(result)) return { is: "undetermined", why: result.why };
  if ("numerator" in result)
    return {
      is: "ratio",
      value: amount(result.value),
      numerator: amount(result.numerator),
      denominator: amount(result.denominator),
    };
  return { is: "figure", figure: only(result, FIGURE) };
}

/** The rows a step set aside, counted by why and by side, in the order each is first met. */
function apartOf(setAside: readonly SetAside[]): CalculationStep["apart"] {
  const counts = new Map<string, { why: SetAside["why"]; side: "left" | "right" | null; rows: number }>();
  for (const { why, side = null } of setAside) {
    const key = `${why} ${side}`;
    const held = counts.get(key);
    if (held === undefined) counts.set(key, { why, side, rows: 1 });
    else held.rows++;
  }
  return [...counts.values()];
}

/** The rows a grouping left out of the periods asked for, counted by why, in the order each is first met. */
function leftOutOf(leftOut: readonly LeftOut[]): NonNullable<CalculationStep["leftOut"]> {
  const counts = new Map<LeftOut["why"], number>();
  for (const { why } of leftOut) counts.set(why, (counts.get(why) ?? 0) + 1);
  return [...counts].map(([why, rows]) => ({ why, rows }));
}

// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
export function calculationResults({ result, undeterminedRows, trace }: Evaluation): CalculationResults {
  return {
    output: typeof result === "object" && "fields" in result ? { is: "table", ...stated(result) } : outputOf(result),
    undeterminedRows,
    steps: trace.map(({ step, op, inputRows, output, setAside, leftOut }) => ({
      step,
      op,
      inputRows,
      output: typeof output === "object" && "rows" in output ? { is: "rows", rows: output.rows } : outputOf(output),
      apart: apartOf(setAside),
      ...(leftOut === undefined ? {} : { leftOut: leftOutOf(leftOut) }),
    })),
  };
}

// canon:jfn9af — A result is keyed by recipe, inputs and method version together
export const calculationKey = (
  recipe: Recipe,
  inputs: readonly Pick<CalculationInput, "name" | "sha256">[],
  method: MethodVersion,
): Sha256Hex =>
  resultKey(
    recipe,
    // A key over the digest of an input not carried would tell the input as its digest does.
    Object.fromEntries(inputs.map(({ name, sha256 }) => [name, sha256 ?? "not_carried"])),
    HASHING,
    method,
  ) as Sha256Hex;

/** A jurisdiction that knows nothing but which days are closed, on which day a week begins and on which day each body's
 *  fiscal year does. A year whose closed days it does not list is one the engine finds uncovered, once it is asked of a
 *  day that is not closed every week. A body whose year could not be told is withheld by name, as profiles that differ
 *  on it withhold it, and stands with no day its year begins on: one that doesn't stand there at all is given every
 *  body's year. */
const knowing = (
  calendar: WorkingCalendar | null,
  weekBegins: Weekday | null,
  fiscalYears: readonly FiscalYearRead[],
): Jurisdiction =>
  ({
    view: {
      id: "case",
      name: "case",
      covers: [],
      test: false,
      profiles: [],
      ...(calendar === null
        ? {}
        : {
            weekend: { days: calendar.weekend },
            holidays: calendar.years.map(({ year, closed }) => ({ year, days: closed.map((date) => ({ date })) })),
          }),
      ...(weekBegins === null ? {} : { week_start: { day: weekBegins } }),
      // By which of its two calendar years it is named is in no result, so a case doesn't state it.
      fiscal_year: fiscalYears.map(({ body, start }) => ({ body, start: start ?? "", named_by: "start" })),
    },
    conflicts: fiscalYears.flatMap(({ body, start }) =>
      start === null ? [{ code: "fiscal_year", at: `fiscal_year[${body}]`, values: [] }] : [],
    ),
  }) as unknown as Jurisdiction;

/** The one form each identifier of a readings table stands for, or none for a table of another form. */
function normalsOf(readings: TableInput | Figure | null): ReadonlyMap<string, string> {
  const normals = new Map<string, string>();
  if (readings === null || !isTable(readings)) return normals;
  const [written, normal] = ["written", "normal"].map((name) =>
    readings.fields.findIndex((field) => field.name === name),
  );
  for (const row of cellsOf(readings)) {
    const [as, one] = [row[written ?? -1], row[normal ?? -1]];
    if (typeof as === "string" && typeof one === "string") normals.set(as, one);
  }
  return normals;
}

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export function evaluationOptions(
  { inputs, settings: { calendar, identifiers, weekBegins, fiscalYears } }: RecipeCalculation,
  readings: (sha256: Sha256Hex) => TableInput | Figure | null,
): EvaluateOptions {
  // Several spaces may be read from one table, which is read once.
  const read = new Map(
    [...new Set(identifiers.map(({ sha256 }) => sha256))].map((one) => [
      one,
      normalsOf(one === null ? null : readings(one)),
    ]),
  );
  const spaces = new Map(identifiers.map(({ space, sha256 }) => [space, read.get(sha256)]));
  return {
    peopleInputs: inputs.filter(({ people }) => people).map(({ name }) => name),
    ...(calendar === null && weekBegins === undefined && fiscalYears === undefined
      ? {}
      : { jurisdiction: knowing(calendar, weekBegins ?? null, fiscalYears ?? []) }),
    ...(calendar === null || calendar.office === null ? {} : { office: calendar.office }),
    ...(identifiers.length === 0
      ? {}
      : { resolveId: (space: string, value: string) => spaces.get(space)?.get(value) ?? null }),
  };
}
