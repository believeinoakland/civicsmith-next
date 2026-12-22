// One calculation made again from what the case file carries: a recipe evaluated over its inputs, or a workbook's cells
// read and compared with what they are tied to.

import { evaluate, type Figure, type TableInput } from "@civicsmith/found-calc";
import { type CellsRead, readCells } from "@civicsmith/found-formats";
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type CaseCalculation,
  type CaseFileEntry,
  calculationKey,
  calculationResults,
  evaluationOptions,
  type RecipeCalculation,
  readCalculationInput,
  type WorkbookBinding,
  type WorkbookCalculation,
} from "@civicsmith/slice-case-document";
import type { CalculationParts } from "../contract.ts";
import { addressOf, cellText, figureText, type Rect, rectOf, sameCell } from "./cells.ts";
import { fromUtf8 } from "./platform.ts";
import type { CalculationFound } from "./progress.ts";

/** Reads a listed file whole, `null` where the file held is not the one listed, or is not held at all. What is wrong
 *  with it is said of the file, once, by the step that reads it. */
export type Hold = (entry: CaseFileEntry) => Promise<Uint8Array | null>;

type Read = TableInput | Figure | "malformed";
const isTable = (input: TableInput | Figure): input is TableInput => "fields" in input;

async function inputOf(hold: Hold, sha256: Sha256Hex): Promise<Read | null> {
  const bytes = await hold({ is: "calculation_input", sha256 });
  if (bytes === null) return null;
  const text = fromUtf8(bytes);
  const read = text === null ? null : readCalculationInput(text);
  return read?.ok ? read.value : "malformed";
}

type Row = Readonly<Record<string, JsonValue>>;
const isRow = (value: JsonValue): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);

/** The path of the first place two values part, or `null` where they are one. */
function firstApart(stated: JsonValue | undefined, made: JsonValue | undefined, at: string): string | null {
  if (Array.isArray(stated) && Array.isArray(made)) {
    for (let i = 0; i < Math.max(stated.length, made.length); i++) {
      const apart = firstApart(stated[i], made[i], `${at}[${i}]`);
      if (apart !== null) return apart;
    }
    return null;
  }
  if (stated !== undefined && made !== undefined && isRow(stated) && isRow(made)) {
    for (const name of [...new Set([...Object.keys(stated), ...Object.keys(made)])].sort()) {
      const apart = firstApart(stated[name], made[name], at === "" ? name : `${at}.${name}`);
      if (apart !== null) return apart;
    }
    return null;
  }
  return stated === made ? null : at;
}

// ---- by recipe ----

const NOTHING: CalculationFound = { parts: [], asStated: [], notMade: null, uncompared: [] };

/** Sorts where a recipe parts into what the case itself states and what it does not. */
// canon:v9cwcd — Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such
function againstStated(stated: RecipeCalculation["recomputed"], part: CalculationParts | null): CalculationFound {
  if (part === null) return stated === "agrees" ? NOTHING : { ...NOTHING, parts: [{ on: "stated_otherwise" }] };
  const unbound = part.on === "engine" && part.refused === "input_unbound";
  const said =
    (stated === "differs" && (part.on === "results" || (part.on === "engine" && !unbound))) ||
    (stated === "unbound" && unbound);
  return said && (part.on === "results" || part.on === "engine")
    ? { ...NOTHING, asStated: [part] }
    : { ...NOTHING, parts: [part] };
}

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
async function byRecipe(calculation: RecipeCalculation, hold: Hold): Promise<CalculationFound> {
  const { recipe, inputs, method, resultKey, recomputed, settings } = calculation;
  const keyed = calculationKey(recipe, inputs, method) === resultKey;
  if (inputs.some(({ carried }) => carried !== true))
    return { ...NOTHING, parts: keyed ? [] : [{ on: "result_key" }], notMade: "input_not_carried" };

  const named: readonly { readonly name: string; readonly sha256: Sha256Hex | null }[] = [
    ...inputs,
    ...settings.identifiers.map(({ space, sha256 }) => ({ name: space, sha256 })),
  ];
  const read = new Map<Sha256Hex, TableInput | Figure>();
  for (const { name, sha256 } of named) {
    if (sha256 === null || read.has(sha256)) continue;
    const input = await inputOf(hold, sha256);
    if (input === null) return NOTHING;
    if (input === "malformed") return { ...NOTHING, parts: [{ on: "input", input: name }] };
    read.set(sha256, input);
  }
  if (!keyed) return { ...NOTHING, parts: [{ on: "result_key" }] };

  const bindings = Object.fromEntries(
    inputs.flatMap(({ name, sha256 }) => {
      const input = sha256 === null ? undefined : read.get(sha256);
      return input === undefined ? [] : [[name, input]];
    }),
  );
  const evaluation = evaluate(
    recipe,
    bindings,
    evaluationOptions(calculation, (sha256) => read.get(sha256) ?? null),
  );
  if (!evaluation.ok) return againstStated(recomputed, { on: "engine", refused: evaluation.code });
  const made = JSON.parse(canonicalJson(calculationResults(evaluation) as unknown as JsonValue)) as JsonValue;
  const at = firstApart(calculation.results as unknown as JsonValue, made, "");
  return againstStated(recomputed, at === null ? null : { on: "results", at });
}

// ---- by workbook ----

/** The texts of a rectangle of a sheet by address, an empty cell as none; what a cell holds that cannot be told is
 *  `null`. */
function heldIn({
  rows,
  rowNumbers,
  firstColumn,
  undetermined,
}: CellsRead): (row: number, column: number) => string | null {
  const byRow = new Map(rowNumbers.map((row, place) => [row, rows[place]]));
  const untold = new Set(undetermined.map(({ row, column }) => addressOf(row, column)));
  return (row, column) => (untold.has(addressOf(row, column)) ? null : (byRow.get(row)?.[column - firstColumn] ?? ""));
}

/** What the cells of a binding are tied to, by its place in the rectangle. */
function sourceOf(
  input: TableInput | Figure,
  range: string | null,
): { readonly rect: Rect; readonly at: (row: number, column: number) => string } | null {
  if (!isTable(input)) {
    const text = figureText(input);
    return range === null ? { rect: { top: 1, left: 1, bottom: 1, right: 1 }, at: () => text } : null;
  }
  const rect = range === null ? null : rectOf(range);
  if (rect === null) return null;
  // The names of the fields are its first row.
  const rows: (readonly JsonValue[])[] = [input.fields.map(({ name }) => name)];
  if (typeof input.rows === "function") {
    const pass = input.rows();
    for (let next = pass.next(); next.done !== true && rows.length < rect.bottom; next = pass.next())
      rows.push(next.value);
  }
  return { rect, at: (row, column) => cellText(rows[row - 1]?.[column - 1] ?? null) };
}

type Compared = "agrees" | { readonly cell: string } | "not_read";

async function compare(workbook: Uint8Array, binding: WorkbookBinding, input: TableInput | Figure): Promise<Compared> {
  const { sheet, range, inputRange } = binding;
  const rect = rectOf(range);
  const source = sourceOf(input, inputRange);
  const first = rect === null ? range : addressOf(rect.top, rect.left);
  if (rect === null || source === null) return { cell: first };
  const [height, width] = [rect.bottom - rect.top, rect.right - rect.left];
  if (source.rect.bottom - source.rect.top !== height || source.rect.right - source.rect.left !== width)
    return { cell: first };
  const cells = await readCells(workbook, { sheet, range });
  if (!cells.ok)
    // A sheet or a range the workbook lacks is what the case says of it; anything else is what this reader cannot do.
    return cells.code === "sheet-absent" || cells.code === "range-invalid" ? { cell: first } : "not_read";
  const held = heldIn(cells);
  for (let row = 0; row <= height; row++)
    for (let column = 0; column <= width; column++) {
      const [at, across] = [rect.top + row, rect.left + column];
      const cell = held(at, across);
      if (cell === null) return "not_read";
      if (!sameCell(cell, source.at(source.rect.top + row, source.rect.left + column)))
        return { cell: addressOf(at, across) };
    }
  return "agrees";
}

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
async function byWorkbook(calculation: WorkbookCalculation, hold: Hold): Promise<CalculationFound> {
  const { workbook, inputs, recomputed } = calculation;
  const found = {
    parts: [] as CalculationFound["parts"][number][],
    asStated: [] as CalculationFound["asStated"][number][],
    notMade: "workbook" as const,
    uncompared: [] as CalculationFound["uncompared"][number][],
  };
  const bytes = await hold({ is: "workbook", sha256: workbook.copy });
  if (bytes === null) return found;

  const read = new Map<string, Read | null>();
  for (const { name, sha256 } of inputs) {
    const input = sha256 === null ? null : await inputOf(hold, sha256);
    read.set(name, input);
    if (input === "malformed") found.parts.push({ on: "input", input: name });
  }
  let differing = 0;
  for (const binding of workbook.bindings) {
    const { sheet, range, agreed } = binding;
    const input = read.get(binding.input) ?? null;
    // An input the case does not list is a publication check's to say.
    const compared = input === null || input === "malformed" ? "not_read" : await compare(bytes, binding, input);
    if (compared === "not_read") found.uncompared.push({ sheet, range });
    else if (compared === "agrees") {
      if (!agreed) found.parts.push({ on: "stated_otherwise" });
    } else {
      differing++;
      const part = { on: "binding", sheet, range, cell: compared.cell } as const;
      if (!agreed && recomputed === "differs") found.asStated.push(part);
      else found.parts.push(part);
    }
  }
  if (recomputed === "differs" && differing === 0 && found.uncompared.length === 0 && found.parts.length === 0)
    found.parts.push({ on: "stated_otherwise" });

  for (const { sheet, cell, value } of workbook.results) {
    const cells = await readCells(bytes, { sheet, range: cell });
    const at = rectOf(cell);
    const absent = !cells.ok && (cells.code === "sheet-absent" || cells.code === "range-invalid");
    const held = cells.ok && at !== null ? heldIn(cells)(at.top, at.left) : null;
    // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
    if (absent || (held !== null && !sameCell(held, value)))
      found.parts.push({ on: "results", at: `${sheet}!${cell}` });
  }
  return found;
}

/** Makes one calculation again. */
export const makeAgain = (calculation: CaseCalculation, hold: Hold): Promise<CalculationFound> =>
  calculation.recipe === null ? byWorkbook(calculation, hold) : byRecipe(calculation, hold);
