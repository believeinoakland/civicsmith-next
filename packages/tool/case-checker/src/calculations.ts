// One calculation made again from what the case file carries: a recipe evaluated over its inputs, or a workbook's cells
// read and compared with what they are tied to.

import { type CellSource, evaluate, type Figure, sameCell, sameStated, type TableInput } from "@civicsmith/found-calc";
import { type CellsRead, type CellsRefusal, readSheets } from "@civicsmith/found-formats";
import type { JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type CaseCalculation,
  calculationKey,
  calculationResults,
  evaluationOptions,
  type RecipeCalculation,
  readCalculationInput,
  type WorkbookBinding,
  type WorkbookCalculation,
} from "@civicsmith/slice-case-facts";
import { type CaseFileEntry } from "@civicsmith/slice-case-judging";
import type { CalculationParts } from "../contract.ts";
import { addressOf, type Rect, rectOf } from "./cells.ts";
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

/** The most cells a recipe may read and make, all its steps together: a join of two small tables can make more rows
 *  than any computer holds. */
const RECIPE_CELLS = 2 ** 28;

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
  const evaluation = evaluate(recipe, bindings, {
    ...evaluationOptions(calculation, (sha256) => read.get(sha256) ?? null),
    cells: RECIPE_CELLS,
  });
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  if (!evaluation.ok) {
    const { code } = evaluation;
    return code === "work_over_bound"
      ? { ...NOTHING, notMade: code }
      : againstStated(recomputed, { on: "engine", refused: code });
  }
  const made = calculationResults(evaluation) as unknown as JsonValue;
  const at = firstApart(calculation.results as unknown as JsonValue, made, "");
  return againstStated(recomputed, at === null ? null : { on: "results", at });
}

// ---- by workbook ----

/** The most cells of one workbook compared with their sources, all its bindings together. */
const COMPARED_CELLS = 2 ** 23;

/** A sheet read once: a cell's text by its place, an empty one as none, and `null` for one that cannot be told; and the
 *  last row and column that hold anything. */
type Sheet = {
  readonly at: (row: number, column: number) => string | null;
  readonly bottom: number;
  readonly right: number;
};

function sheetOf({ rows, rowNumbers, firstColumn, width, undetermined }: CellsRead): Sheet {
  const byRow = new Map(rowNumbers.map((row, place) => [row, rows[place]]));
  const untold = new Set(undetermined.map(({ row, column }) => addressOf(row, column)));
  return {
    at: (row, column) => {
      if (untold.size > 0 && untold.has(addressOf(row, column))) return null;
      return byRow.get(row)?.[column - firstColumn] ?? "";
    },
    bottom: rowNumbers.at(-1) ?? 0,
    right: firstColumn + width - 1,
  };
}

/** A sheet or a range the workbook lacks is what the case says of it; anything else is what this reader cannot do. */
const isAbsent = ({ code }: CellsRefusal): boolean => code === "sheet-absent" || code === "range-invalid";

/** Every sheet named, each read once over all of it that is asked for. */
async function sheetsOf(
  workbook: Uint8Array,
  asked: readonly { readonly sheet: string; readonly rect: Rect | null }[],
): Promise<ReadonlyMap<string, Sheet | "absent" | "not_read">> {
  const over = new Map<string, Rect>();
  for (const { sheet, rect } of asked) {
    if (rect === null) continue;
    const held = over.get(sheet) ?? rect;
    over.set(sheet, {
      top: Math.min(held.top, rect.top),
      left: Math.min(held.left, rect.left),
      bottom: Math.max(held.bottom, rect.bottom),
      right: Math.max(held.right, rect.right),
    });
  }
  const named = [...over].map(([sheet, { top, left, bottom, right }]) => ({
    sheet,
    range: `${addressOf(top, left)}:${addressOf(bottom, right)}`,
  }));
  const read = await readSheets(workbook, named);
  return new Map(
    read.map((cells, place) => [
      (named[place] as (typeof named)[number]).sheet,
      cells.ok ? sheetOf(cells) : isAbsent(cells) ? "absent" : "not_read",
    ]),
  );
}

/** What an input is as cells a workbook's are tied to: of a table, its fields' names as row 1; of a figure, one cell. */
type Grid = {
  readonly isTable: boolean;
  readonly at: (row: number, column: number) => CellSource;
  readonly bottom: number;
  readonly right: number;
};

function gridOf(input: TableInput | Figure): Grid {
  if (!isTable(input)) return { isTable: false, at: () => ({ value: input, field: null }), bottom: 1, right: 1 };
  const { fields } = input;
  const rows: (readonly JsonValue[])[] = [];
  if (typeof input.rows === "function") {
    const pass = input.rows();
    for (let next = pass.next(); next.done !== true; next = pass.next()) rows.push(next.value);
  }
  return {
    isTable: true,
    at: (row, column) => {
      const field = fields[column - 1];
      return row === 1
        ? { value: field?.name ?? null, field: null }
        : { value: rows[row - 2]?.[column - 1] ?? null, field: field ?? null };
    },
    bottom: rows.length + 1,
    right: fields.length,
  };
}

const ONE: Rect = { top: 1, left: 1, bottom: 1, right: 1 };
type Compared = "agrees" | { readonly cell: string } | "not_read";

function compare(
  sheet: Sheet | "absent" | "not_read",
  { range, inputRange }: WorkbookBinding,
  source: Grid,
  spend: (cells: number) => boolean,
): Compared {
  const rect = rectOf(range);
  if (rect === null) return { cell: range };
  const first = addressOf(rect.top, rect.left);
  const from = source.isTable ? (inputRange === null ? null : rectOf(inputRange)) : inputRange === null ? ONE : null;
  if (from === null) return { cell: first };
  const [height, width] = [rect.bottom - rect.top, rect.right - rect.left];
  if (from.bottom - from.top !== height || from.right - from.left !== width) return { cell: first };
  if (typeof sheet === "string") return sheet === "absent" ? { cell: first } : sheet;
  // Past the last cell that either holds, both are empty.
  const down = Math.min(height, Math.max(sheet.bottom - rect.top, source.bottom - from.top));
  const across = Math.min(width, Math.max(sheet.right - rect.left, source.right - from.left));
  if (down < 0 || across < 0) return "agrees";
  if (!spend((down + 1) * (across + 1))) return "not_read";
  for (let row = 0; row <= down; row++)
    for (let column = 0; column <= across; column++) {
      const cell = sheet.at(rect.top + row, rect.left + column);
      if (cell === null) return "not_read";
      if (!sameCell(cell, source.at(from.top + row, from.left + column)))
        return { cell: addressOf(rect.top + row, rect.left + column) };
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

  // An input, and a sheet, is read once however many bindings are on it.
  const files = new Map<Sha256Hex, Grid | "malformed" | null>();
  const read = new Map<string, Grid | "malformed" | null>();
  for (const { name, sha256 } of inputs) {
    if (sha256 !== null && !files.has(sha256)) {
      const input = await inputOf(hold, sha256);
      files.set(sha256, input === null || input === "malformed" ? input : gridOf(input));
    }
    const input = sha256 === null ? null : (files.get(sha256) ?? null);
    read.set(name, input);
    if (input === "malformed") found.parts.push({ on: "input", input: name });
  }
  const sheets = await sheetsOf(
    bytes,
    [...workbook.bindings, ...workbook.results.map(({ sheet, cell }) => ({ sheet, range: cell }))].map(
      ({ sheet, range }) => ({ sheet, rect: rectOf(range) }),
    ),
  );
  let left = COMPARED_CELLS;
  const spend = (cells: number): boolean => {
    if (cells > left) return false;
    left -= cells;
    return true;
  };
  let differing = 0;
  for (const binding of workbook.bindings) {
    const { sheet, range, agreed } = binding;
    const input = read.get(binding.input) ?? null;
    // An input the case does not list is a publication check's to say.
    const compared =
      input === null || input === "malformed"
        ? "not_read"
        : compare(sheets.get(sheet) ?? "not_read", binding, input, spend);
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
    const [at, cells] = [rectOf(cell), sheets.get(sheet) ?? "absent"];
    // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
    if (cells === "not_read") continue;
    const held = at === null || cells === "absent" ? undefined : cells.at(at.top, at.left);
    if (held === undefined || (held !== null && !sameStated(held, value)))
      found.parts.push({ on: "results", at: `${sheet}!${cell}` });
  }
  return found;
}

/** Makes one calculation again. */
export const makeAgain = (calculation: CaseCalculation, hold: Hold): Promise<CalculationFound> =>
  calculation.recipe === null ? byWorkbook(calculation, hold) : byRecipe(calculation, hold);
