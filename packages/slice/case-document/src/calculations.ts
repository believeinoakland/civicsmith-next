// What a calculation needs to be made again from a case alone: the bytes its inputs are carried as, its results as a
// case states them, the key they are stated under, and what the engine is given beside the inputs. Whoever prepares a
// case and whoever checks it use these, so both compute over the same bytes and compare one form.

import {
  type EvaluateOptions,
  type Evaluation,
  type Figure,
  type Hashing,
  type MethodVersion,
  type Recipe,
  resultKey,
  type SetAside,
  type TableField,
  type TableInput,
  type Undetermined,
} from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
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
  RecipeCalculation,
  WorkingCalendar,
} from "../contract.ts";
import { figure, table } from "./calculation-shape.ts";
import { CASE_LIMITS, parseJson, pastNesting } from "./format.ts";
import { accept, refuse } from "./outcome.ts";

const HASHING: Hashing = { sha256, startSha256, canonicalJson: (value) => canonicalJson(value as JsonValue) };

const isTable = (input: TableInput | Figure): input is TableInput => "fields" in input;

// Only the fields a figure or a table's field has, and only those stated: the engine may hand one with more, and what it
// does not read is no part of what is fingerprinted.
const FIGURE = [
  ...["value", "low", "high", "sign", "precision", "lowPrecision", "highPrecision", "approximate"],
  ...["unit", "currency", "asRead"],
];
const FIELD = ["name", "type", "composed", "unit", "currency", "locale", "zone"];
const only = <T extends object>(value: T, names: readonly string[]): T =>
  Object.fromEntries(
    names.flatMap((name) => {
      const held = (value as Readonly<Record<string, unknown>>)[name];
      return held === undefined ? [] : [[name, held]];
    }),
  ) as T;

type StatedTable = { readonly fields: readonly TableField[]; readonly rows: readonly (readonly JsonValue[])[] };

/** A table's rows as cells in the order of its fields, `null` for an empty one, whichever way they were given. */
function stated({ fields, rows }: TableInput): StatedTable {
  const cells: (readonly JsonValue[])[] = [];
  if (typeof rows === "function") {
    const pass = rows();
    for (let next = pass.next(); next.done !== true; next = pass.next()) {
      if (next.value.length !== fields.length)
        throw new TypeError("a row has not as many cells as the table has fields");
      cells.push(next.value.map((cell) => cell ?? null));
    }
  } else
    for (const row of rows)
      cells.push(fields.map(({ name }) => (Object.hasOwn(row, name) ? ((row[name] as JsonValue) ?? null) : null)));
  return { fields: fields.map((field) => only(field, FIELD)), rows: cells };
}

// canon:fp4kz9 — What the case file holds
export const writeCalculationInput = (input: TableInput | Figure): string =>
  canonicalJson((isTable(input) ? stated(input) : { figure: only(input, FIGURE) }) as unknown as JsonValue);

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export function readCalculationInput(text: string): Outcome<TableInput | Figure, CalculationInputMalformed> {
  const malformed = refuse("calculation_input_malformed", {});
  if (pastNesting(text, CASE_LIMITS.nesting)) return malformed;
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

// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
export function calculationResults({ result, undeterminedRows, trace }: Evaluation): CalculationResults {
  return {
    output: typeof result === "object" && "fields" in result ? { is: "table", ...stated(result) } : outputOf(result),
    undeterminedRows,
    steps: trace.map(({ step, op, inputRows, output, setAside }) => ({
      step,
      op,
      inputRows,
      output: typeof output === "object" && "rows" in output ? { is: "rows", rows: output.rows } : outputOf(output),
      apart: apartOf(setAside),
    })),
  };
}

// canon:jfn9af — A result is keyed by recipe, inputs and method version together
export const calculationKey = (
  recipe: Recipe,
  inputs: readonly Pick<CalculationInput, "name" | "sha256">[],
  method: MethodVersion,
): Sha256Hex =>
  resultKey(recipe, Object.fromEntries(inputs.map(({ name, sha256 }) => [name, sha256])), HASHING, method) as Sha256Hex;

/** A jurisdiction that knows nothing but which days are closed. Its weekend is empty, since the weekends are among the
 *  days listed, and a year it does not list is one the engine finds uncovered. */
const counting = ({ years }: WorkingCalendar): Jurisdiction =>
  ({
    view: {
      id: "case",
      name: "case",
      covers: [],
      test: false,
      profiles: [],
      weekend: { days: [] },
      holidays: years.map(({ year, closed }) => ({ year, days: closed.map((date) => ({ date })) })),
    },
    conflicts: [],
  }) as unknown as Jurisdiction;

/** The one form each identifier of a readings table stands for, or none for a table of another form. */
function normalsOf(readings: TableInput | Figure | null): ReadonlyMap<string, string> {
  const normals = new Map<string, string>();
  if (readings === null || !isTable(readings)) return normals;
  const { fields, rows } = stated(readings);
  const [written, normal] = ["written", "normal"].map((name) => fields.findIndex((field) => field.name === name));
  for (const row of rows) {
    const [as, one] = [row[written ?? -1], row[normal ?? -1]];
    if (typeof as === "string" && typeof one === "string") normals.set(as, one);
  }
  return normals;
}

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
export function evaluationOptions(
  { inputs, settings: { calendar, identifiers } }: RecipeCalculation,
  readings: (sha256: Sha256Hex) => TableInput | Figure | null,
): EvaluateOptions {
  const spaces = new Map(identifiers.map(({ space, sha256 }) => [space, normalsOf(readings(sha256))]));
  return {
    peopleInputs: inputs.filter(({ people }) => people).map(({ name }) => name),
    ...(calendar === null ? {} : { jurisdiction: counting(calendar) }),
    ...(calendar === null || calendar.office === null ? {} : { office: calendar.office }),
    ...(identifiers.length === 0
      ? {}
      : { resolveId: (space: string, value: string) => spaces.get(space)?.get(value) ?? null }),
  };
}
