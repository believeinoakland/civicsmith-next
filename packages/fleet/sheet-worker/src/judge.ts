// What each cell the engine answered is worth. The engine gives an error its text and a message, and says nothing of a
// value reached by passing over an error of its own, or of a cell that rests on a volatile one. Here each error is
// given its cause, by the engine's own code and message, and each doubt and each volatile cell is followed from cell to
// cell through the references of their formulas.

import type { CellDoubt, CellError, CellValue, RecomputeCounts, RecomputedCell } from "../contract.ts";
import type { EvaluatedCell } from "./engine.ts";
import { columnNumber, type FormulaRead, type Rectangle, readFormula } from "./formula.ts";
import { HELD_FUNCTIONS } from "./held-functions.ts";
import type { Filled, Name } from "./survey.ts";

/** The functions recomputed at every calculation, whose value now is not the one the file cached. */
// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
const VOLATILE = new Set(["NOW", "TODAY", "RAND", "RANDBETWEEN", "RANDARRAY", "OFFSET", "INDIRECT", "CELL", "INFO"]);

type Cause = { readonly cause: CellDoubt["cause"]; readonly function: string | null };
/** A cell's place; its sheet's name is in lower case, as names are matched. */
type Place = { readonly sheet: string; readonly row: number; readonly column: number };
type Area = Rectangle & { readonly sheet: string };

/** One cell as it is judged. */
type Judged = Place & {
  readonly given: EvaluatedCell;
  /** The cells its formula refers to, its names' among them. */
  readonly areas: readonly Area[];
  /** What its own formula asks that the engine does not give, or null. */
  readonly own: Cause | null;
  /** Its error's cause, where the error is the engine's alone. */
  readonly cause: Cause | null;
  /** The cell its error or its doubt came from, when that is another. */
  via: Judged | null;
  doubt: Cause | null;
  volatile: boolean;
};

const NAME_UNHELD: Cause = { cause: "unsupported-name", function: null };
const INTERSECTION: Cause = { cause: "implicit-intersection", function: null };

const NOT_IMPLEMENTED: Cause = { cause: "not-implemented", function: null };

/** What the engine says of an argument it does not take, whose error is one that other programs give elsewhere. Other
 *  programs match an empty cell as 0. */
const UNIMPLEMENTED =
  /^(?:Cannot match empty cell$|Unsupported argument type$|Unsupported array argument|Lambda not supported$)/;

/** An error's cause, by the pinned engine's code for it and, where the code is one other programs give too, by the
 *  message it gives; `null` for one that any program may give. */
function causeOf(cell: EvaluatedCell): Cause | null {
  if (cell.type !== "error") return null;
  const message = cell.message ?? "";
  if (UNIMPLEMENTED.test(message)) return NOT_IMPLEMENTED;
  switch (cell.error) {
    case "#CIRC!":
      return { cause: "circular", function: null };
    case "#N/IMPL":
      return NOT_IMPLEMENTED;
    case "#ERROR!":
    case "unevaluated":
      return { cause: "unsupported-formula", function: null };
    case "#NAME?": {
      const called = /^Invalid function: (.+)$/s.exec(message)?.[1];
      if (called !== undefined) return { cause: "unsupported-function", function: withoutPrefix(called) };
      return /^Defined name ".*" is not a reference\.$|^table name ".*" not supported\.$/s.test(message)
        ? NAME_UNHELD
        : null;
    }
    case "#VALUE!":
      return message.startsWith("Error with Implicit Intersection") ? INTERSECTION : null;
    default:
      return null;
  }
}

const withoutPrefix = (name: string): string => readFormula(`${name}(`).functions[0] ?? name.toUpperCase();

const placeKey = ({ sheet, row, column }: Place): string => `${sheet}!${row}!${column}`;

const holds = (area: Area, sheet: string, one: Rectangle): boolean =>
  area.row <= one.lastRow &&
  area.lastRow >= one.row &&
  area.column <= one.lastColumn &&
  area.lastColumn >= one.column &&
  area.sheet === sheet;

const isOneCell = (area: Rectangle): boolean => area.row === area.lastRow && area.column === area.lastColumn;

/** Whether intersecting an area from a cell gives one cell; where it does not, the engine gives an error. */
const intersects = (area: Rectangle, { row, column }: Place): boolean =>
  isOneCell(area) ||
  (row >= area.row && row <= area.lastRow
    ? area.column === area.lastColumn
    : column >= area.column && column <= area.lastColumn && area.row === area.lastRow);

/** One area as a name may stand for it, qualified by its sheet: a cell, a range, or whole rows or columns. */
const AREA =
  /^(?:'(?:[^']|'')+'|[^\s'!(),+\-*/&]+)!(?:\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?|\$?[A-Z]+:\$?[A-Z]+|\$?\d+:\$?\d+)$/i;

/** The names a workbook defines, by where they are used from. */
function nameBook(names: readonly Name[], sheets: readonly string[]) {
  const known = new Map<string, { readonly read: FormulaRead; readonly held: boolean; readonly lambda: boolean }>();
  for (const { name, sheet, refersTo } of names) {
    const text = refersTo.replace(/^\s*=/, "").trim();
    const read = readFormula(text);
    const lambda = /^(?:_xlfn\.)?LAMBDA\(/i.test(text);
    // The engine takes a name that stands for one cell or one range, and nothing else but a LAMBDA.
    const held = lambda || AREA.test(text);
    known.set(`${sheet === null ? "" : (sheets[sheet] ?? "").toLowerCase()}!${name}`, { read, held, lambda });
  }
  return (name: string, sheet: string) =>
    known.get(`${sheet.toLowerCase()}!${name.toLowerCase()}`) ?? known.get(`!${name.toLowerCase()}`);
}

/** Finds the cells that rest on others, by the references of every formula, gathered when they are first needed. */
function dependents(cells: readonly Judged[]) {
  type Gathered = {
    readonly single: Map<string, Judged[]>;
    readonly ranges: Map<string, { readonly area: Area; readonly users: Judged[] }>;
  };
  let gathered: Gathered | null = null;
  const references = (): Gathered => {
    if (gathered !== null) return gathered;
    const { single, ranges }: Gathered = { single: new Map(), ranges: new Map() };
    for (const cell of cells)
      for (const area of cell.areas) {
        const key = placeKey(area);
        if (isOneCell(area)) {
          const users = single.get(key);
          if (users === undefined) single.set(key, [cell]);
          else users.push(cell);
          continue;
        }
        const range = `${key}:${area.lastRow}!${area.lastColumn}`;
        const known = ranges.get(range);
        if (known === undefined) ranges.set(range, { area, users: [cell] });
        else known.users.push(cell);
      }
    gathered = { single, ranges };
    return gathered;
  };

  /** Calls `reach` for each cell that rests on one of `from`, and for those that rest on a cell for which it answered
   *  true. A range is answered once, for the first such cell in it. */
  return (
    from: readonly Judged[],
    filled: ReadonlyMap<Judged, Area>,
    reach: (cell: Judged, on: Judged) => boolean,
  ): void => {
    const waiting = [...from];
    if (waiting.length === 0) return;
    const { single, ranges } = references();
    const open = [...ranges.values()];
    for (let on = waiting.pop(); on !== undefined; on = waiting.pop()) {
      const area = filled.get(on) ?? { ...on, lastRow: on.row, lastColumn: on.column };
      const met = [...(single.get(placeKey(on)) ?? [])];
      if (!isOneCell(area))
        for (const users of single.values())
          for (const user of users)
            if (user.areas.some((one) => isOneCell(one) && holds(one, on.sheet, area))) met.push(user);
      for (let i = open.length - 1; i >= 0; i--) {
        const range = open[i] as (typeof open)[number];
        if (!holds(range.area, on.sheet, area)) continue;
        met.push(...range.users);
        open[i] = open.at(-1) as (typeof open)[number];
        open.pop();
      }
      for (const cell of met) if (cell !== on && reach(cell, on)) waiting.push(cell);
    }
  };
}

/** For each error of the engine's own, the cell it came from. */
function traceErrors(cells: readonly Judged[], at: ReadonlyMap<string, Judged>): void {
  const isSame = (one: Judged, other: Judged): boolean =>
    one !== other &&
    one.cause !== null &&
    one.given.type === "error" &&
    other.given.type === "error" &&
    one.given.error === other.given.error &&
    one.given.message === other.given.message;
  const errors = cells.filter((cell) => cell.cause !== null);
  for (const cell of errors) {
    const { cause, own } = cell;
    // Each cell of a circle rests on another; none is where it came from.
    if (cause?.cause === "circular") continue;
    if (own !== null && own.cause === cause?.cause && own.function === cause.function) continue;
    for (const area of cell.areas) {
      const source = isOneCell(area)
        ? at.get(placeKey(area))
        : errors.find(
            (one) => holds(area, one.sheet, { ...one, lastRow: one.row, lastColumn: one.column }) && isSame(one, cell),
          );
      if (source !== undefined && isSame(source, cell)) {
        cell.via = source;
        break;
      }
    }
  }
}

/** Where a cell's error or doubt first arose, or null for in the cell itself. */
function originOf(cell: Judged): Judged | null {
  const passed = new Set([cell]);
  let origin = cell;
  while (origin.via !== null && !passed.has(origin.via)) {
    origin = origin.via;
    passed.add(origin);
  }
  return origin === cell ? null : origin;
}

/** Takes the cells the engine answered, and the names and filled areas the workbook states, and returns the cells and
 *  the counts of the contract; `spillCells` is not counted here. */
export function judge(
  given: readonly EvaluatedCell[],
  sheets: readonly string[],
  names: readonly Name[],
  filled: readonly Filled[],
): { readonly cells: readonly RecomputedCell[]; readonly counts: Omit<RecomputeCounts, "spillCells"> } {
  const nameOf = nameBook(names, sheets);

  /** The functions, areas and unheld names a formula reaches, its names' own among them. */
  const cells = given.map((one): Judged => {
    const [, letters = "", digits = ""] = /^([A-Z]+)(\d+)$/.exec(one.cell) ?? [];
    const place: Place = { sheet: one.sheet.toLowerCase(), row: Number(digits), column: columnNumber(letters) };
    const read = readFormula(one.formula);
    const areas: Area[] = [];
    let isVolatile = false;
    let isNameHeld = true;
    let isIntersected = true;
    const seen = new Set<unknown>();
    const take = (formula: FormulaRead, sheet: string, isOwn: boolean, intersected: boolean): void => {
      isVolatile ||= formula.functions.some((name) => VOLATILE.has(name));
      for (const reference of formula.references) {
        const area = { ...reference, sheet: reference.sheet?.toLowerCase() ?? sheet };
        areas.push(area);
        if ((isOwn ? reference.intersected : intersected) && !intersects(area, place)) isIntersected = false;
      }
      const used = [...formula.names, ...formula.functions.map((name) => ({ name, sheet: null, intersected: false }))];
      for (const { name, sheet: scope, intersected: at } of used) {
        const known = nameOf(name, scope ?? sheet);
        if (known === undefined || seen.has(known)) continue;
        seen.add(known);
        if (!known.held) isNameHeld = false;
        take(known.read, scope?.toLowerCase() ?? sheet, false, at && known.held && !known.lambda);
      }
    };
    take(read, place.sheet, true, false);
    // A name bound by LET or LAMBDA may be called; it appears there as a name too.
    const binds = read.functions.includes("LET") || read.functions.includes("LAMBDA");
    const lacking = read.functions.find(
      (name) =>
        !HELD_FUNCTIONS.has(name) &&
        nameOf(name, one.sheet)?.lambda !== true &&
        !(binds && read.names.some((bound) => bound.name.toUpperCase() === name)),
    );
    const own: Cause | null =
      lacking !== undefined
        ? { cause: "unsupported-function", function: lacking }
        : !isNameHeld
          ? NAME_UNHELD
          : !isIntersected
            ? INTERSECTION
            : null;
    return { ...place, given: one, areas, own, cause: causeOf(one), via: null, doubt: null, volatile: isVolatile };
  });

  const at = new Map(cells.map((cell) => [placeKey(cell), cell]));
  const areas = new Map<Judged, Area>();
  for (const { sheet, ...rest } of filled) {
    const area = { ...rest, sheet: sheet.toLowerCase() };
    const anchor = at.get(placeKey(area));
    if (anchor !== undefined) areas.set(anchor, area);
  }
  traceErrors(cells, at);

  const follow = dependents(cells);
  for (const cell of cells) if (cell.cause === null) cell.doubt = cell.own;
  follow(
    cells.filter((cell) => cell.cause !== null || cell.doubt !== null),
    areas,
    (cell, on) => {
      if (cell.cause !== null || cell.doubt !== null) return false;
      cell.doubt = on.cause ?? on.doubt;
      cell.via = on;
      return true;
    },
  );
  follow(
    cells.filter((cell) => cell.volatile),
    areas,
    (cell) => {
      if (cell.volatile) return false;
      cell.volatile = true;
      return true;
    },
  );

  const nameThe = (cell: Judged | null): string | null =>
    cell === null ? null : `${cell.given.sheet}!${cell.given.cell}`;
  const answered = cells.map((cell): RecomputedCell => {
    const via = nameThe(originOf(cell));
    const doubt: CellDoubt | null = cell.doubt === null ? null : { ...cell.doubt, via };
    const { sheet, cell: address, formula } = cell.given;
    return { sheet, cell: address, formula, volatile: cell.volatile, result: resultOf(cell, via), doubt };
  });
  const count = (is: (cell: RecomputedCell) => boolean) => answered.reduce((n, cell) => n + (is(cell) ? 1 : 0), 0);
  return {
    cells: answered,
    counts: {
      formulaCells: answered.length,
      errors: count((cell) => cell.result.kind === "error"),
      doubted: count((cell) => cell.doubt !== null),
      volatile: count((cell) => cell.volatile),
    },
  };
}

function resultOf({ given, cause }: Judged, via: string | null): CellValue | CellError {
  switch (given.type) {
    case "number":
      return { kind: "number", value: String(given.value) };
    case "text":
      return { kind: "text", value: given.value };
    case "boolean":
      return { kind: "boolean", value: given.value ? "TRUE" : "FALSE" };
    case "error":
      return {
        kind: "error",
        error: given.error,
        ...(cause ?? { cause: "undetermined", function: null }),
        via: cause === null ? null : via,
        message: given.message ?? null,
      };
  }
}
