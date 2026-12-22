// Tables as an evaluation holds them. A table is bound as row objects or streamed (a function answering a new iterator
// over arrays of cells in field order). Every step reads its tables through one interface: `size`, `scan()` (the rows
// in order), `pick(indices)` (the rows at those indices, in that order) and `reader(name)` (a row's cell of a field).
// A table derived from row objects is held as row objects, as the caller already holds them. A table derived from a
// streamed one is a view over its source (the indices it keeps, the order it puts them in, or the pairs it joins, with
// computed cells computed again on each pass), so a step holds only what it keeps and never the source's cells.
import type { EvaluationRefusalCode, TableField, UnitAndCurrency } from "../contract.ts";

export type Row = unknown;
export type Cells = readonly unknown[];
export type ObjectRow = { readonly [field: string]: unknown };

export interface Table {
  readonly fields: readonly TableField[];
  readonly streamed: boolean;
  readonly size: number;
  /** The rows, when the table is held as row objects. */
  readonly list?: readonly ObjectRow[];
  reader(name: string): (row: Row) => unknown;
  scan(): Iterator<Row> & Iterable<Row>;
  pick(idx: readonly number[]): Iterator<Row> & Iterable<Row>;
  asArray(row: Row): Cells;
}

/** A step's stop: a refusal by code (with the two operands' units, for one that names them), thrown inside an
 *  evaluation and caught by it, never let out. */
export class Refused {
  readonly code: EvaluationRefusalCode;
  step: string | null;
  readonly operands: readonly [UnitAndCurrency, UnitAndCurrency] | undefined;
  constructor(
    code: EvaluationRefusalCode,
    step: string | null,
    operands?: readonly [UnitAndCurrency, UnitAndCurrency],
  ) {
    this.code = code;
    this.step = step;
    this.operands = operands;
  }
}
export const stop = (
  code: EvaluationRefusalCode,
  step: string | null = null,
  operands?: readonly [UnitAndCurrency, UnitAndCurrency],
): never => {
  throw new Refused(code, step, operands);
};

// The rows a pass reads ahead when a view asks a streamed table for rows out of order: a pass reads the source once
// and keeps at most this many of its rows.
const PICK_CHUNK = 16384;

function readers(fields: readonly TableField[]) {
  const at = new Map(fields.map((f, k) => [f.name, k]));
  return (name: string) => {
    const k = at.get(name) ?? -1;
    return (row: Row) => (row as Cells)[k];
  };
}

/** Counts cells as they are read and made, and stops the evaluation once they are past what its caller allows. */
export type Spend = (cells: number) => void;

/** What reading a row counts for: its cells, and a long text by its length, since it is read through each time. */
function weightOf(row: Row): number {
  const cells = Array.isArray(row) ? (row as Cells) : Object.values(row as ObjectRow);
  let weight = 1 + cells.length;
  for (const cell of cells) if (typeof cell === "string") weight += cell.length >> 6;
  return weight;
}

/** A table made by a step, each row of it counted as it is read again. */
export function counted(t: Table, spend: Spend): Table {
  function* each(rows: Iterable<Row>): Generator<Row> {
    for (const row of rows) {
      spend(weightOf(row));
      yield row;
    }
  }
  return {
    ...t,
    scan: () => each(t.scan()),
    pick: (idx) => {
      spend(idx.length);
      return each(t.pick(idx));
    },
  };
}

/** A table held as row objects: the caller's, or one derived from it. */
export function objectTable(fields: readonly TableField[], list: readonly ObjectRow[]): Table {
  return {
    fields,
    streamed: false,
    size: list.length,
    list,
    // Only a row's own cells: a field named as an inherited property (`toString`) that a row lacks is empty.
    reader: (name) => (row) => (Object.hasOwn(row as object, name) ? (row as ObjectRow)[name] : undefined),
    scan: () => list[Symbol.iterator](),
    pick: (idx) => idx.map((i) => list[i] as ObjectRow)[Symbol.iterator](),
    asArray: (row) =>
      fields.map((f) => (Object.hasOwn(row as object, f.name) ? (row as ObjectRow)[f.name] : undefined)),
  };
}

/** A table held as arrays of cells: a group's results over a streamed table. */
export function heldTable(fields: readonly TableField[], list: readonly Cells[]): Table {
  return {
    fields,
    streamed: true,
    size: list.length,
    reader: readers(fields),
    scan: () => list[Symbol.iterator](),
    pick: (idx) => idx.map((i) => list[i] as Cells)[Symbol.iterator](),
    asArray: (row) => row as Cells,
  };
}

function iteratorOf(x: unknown): Iterator<unknown> | null {
  if (x !== null && typeof x === "object" && typeof (x as Iterator<unknown>).next === "function")
    return x as Iterator<unknown>;
  if (x != null && typeof (x as Iterable<unknown>)[Symbol.iterator] === "function")
    return (x as Iterable<unknown>)[Symbol.iterator]();
  return null;
}

/** The row count of a streamed table on one pass that checks every row's shape, or `null` when it cannot be read. */
export function streamSize(rows: () => unknown, width: number): number | null {
  let it: Iterator<unknown> | null;
  try {
    it = iteratorOf(rows());
  } catch {
    return null;
  }
  if (!it) return null;
  let size = 0;
  try {
    for (let s = it.next(); !s.done; s = it.next()) {
      if (!Array.isArray(s.value) || s.value.length !== width) return null;
      size += 1;
    }
  } catch {
    return null;
  }
  return size;
}

// A pass left early closes its iterator; a source whose close throws is refused.
function closeSource(it: Iterator<unknown>): void {
  try {
    if (typeof it.return === "function") it.return();
  } catch {
    stop("input_invalid");
  }
}

/** A streamed input: read again on each pass; a pass that fails, or reads another table, is refused. */
export function streamTable(
  fields: readonly TableField[],
  rows: () => unknown,
  size: number,
  spend: Spend | null = null,
): Table {
  const width = fields.length;
  const bad = (): never => stop("input_invalid");
  function* scan(): Generator<Row> {
    let it: Iterator<unknown> | null = null;
    try {
      it = iteratorOf(rows());
    } catch {
      bad();
    }
    if (!it) return bad();
    let n = 0;
    let done = false;
    try {
      for (;;) {
        // A step a source answers is read once, inside the guard: whatever it does, a misbehaving source is refused.
        let row: unknown;
        try {
          const s: unknown = it.next();
          if (s === null || typeof s !== "object") return bad();
          if ((s as IteratorResult<unknown>).done) break;
          row = (s as IteratorResult<unknown>).value;
        } catch {
          return bad();
        }
        if (!Array.isArray(row) || row.length !== width) bad();
        n += 1;
        spend?.(weightOf(row));
        yield row;
      }
      done = true;
    } finally {
      if (!done) closeSource(it);
    }
    if (n !== size) bad();
  }
  return {
    fields,
    streamed: true,
    size,
    reader: readers(fields),
    scan,
    pick: (idx) => pickByPass(scan, idx),
    asArray: (row) => row as Cells,
  };
}

// The rows at `idx` (any order, repeats allowed) from a table read only forward: one pass per chunk of indices.
function* pickByPass(scan: () => Iterable<Row>, idx: readonly number[]): Generator<Row> {
  for (let c = 0; c < idx.length; c += PICK_CHUNK) {
    const part = idx.slice(c, c + PICK_CHUNK);
    const want = new Map<number, number[]>();
    let max = -1;
    part.forEach((i, k) => {
      const slots = want.get(i);
      if (slots) slots.push(k);
      else want.set(i, [k]);
      if (i > max) max = i;
    });
    const buf: Row[] = new Array(part.length);
    let i = 0;
    for (const row of scan()) {
      const slots = want.get(i);
      if (slots) for (const k of slots) buf[k] = row;
      if (++i > max) break;
    }
    yield* buf;
  }
}

/** The rows of `parent` at the ascending indices `keep`: a select over a streamed table. */
export function filterView(parent: Table, keep: readonly number[]): Table {
  function* scan(): Generator<Row> {
    if (!keep.length) return;
    let p = 0;
    let i = 0;
    for (const row of parent.scan()) {
      if (i === keep[p]) {
        yield row;
        if (++p === keep.length) return;
      }
      i += 1;
    }
  }
  return {
    fields: parent.fields,
    streamed: true,
    size: keep.length,
    reader: parent.reader,
    scan,
    asArray: parent.asArray,
    pick: (idx) => parent.pick(idx.map((k) => keep[k] as number)),
  };
}

/** The rows of `parent` in the order `perm`: a sort over a streamed table. */
export function orderView(parent: Table, perm: readonly number[]): Table {
  return {
    fields: parent.fields,
    streamed: true,
    size: perm.length,
    reader: parent.reader,
    asArray: parent.asArray,
    scan: () => parent.pick(perm),
    pick: (idx) => parent.pick(idx.map((k) => perm[k] as number)),
  };
}

/** Each row of `parent` with one cell computed from it, again on each pass: a span over a streamed table. */
export function extendView(parent: Table, field: TableField, cellOf: (row: Row) => unknown): Table {
  const fields = [...parent.fields, field];
  const extend = (row: Row): Cells => [...parent.asArray(row), cellOf(row)];
  function* each(rows: Iterable<Row>): Generator<Row> {
    for (const row of rows) yield extend(row);
  }
  return {
    fields,
    streamed: true,
    size: parent.size,
    reader: readers(fields),
    asArray: (row) => row as Cells,
    scan: () => each(parent.scan()),
    pick: (idx) => each(parent.pick(idx)),
  };
}

/** The pairs `(li[k], rj[k])` of a join, ascending in `li`, as rows: the left row's cells, then the right's. */
export function joinView(
  L: Table,
  R: Table,
  fields: readonly TableField[],
  li: readonly number[],
  rj: readonly number[],
): Table {
  const merge = (l: Row, r: Row): Cells => [...L.asArray(l), ...R.asArray(r)];
  function* scan(): Generator<Row> {
    if (!li.length) return;
    const right = R.pick(rj);
    let p = 0;
    let i = 0;
    for (const lrow of L.scan()) {
      while (p < li.length && li[p] === i) {
        yield merge(lrow, right.next().value);
        p += 1;
      }
      if (p === li.length) return;
      i += 1;
    }
  }
  function* pick(idx: readonly number[]): Generator<Row> {
    const left = L.pick(idx.map((k) => li[k] as number));
    const right = R.pick(idx.map((k) => rj[k] as number));
    for (let k = 0; k < idx.length; k++) yield merge(left.next().value, right.next().value);
  }
  return {
    fields,
    streamed: true,
    size: li.length,
    reader: readers(fields),
    scan,
    pick,
    asArray: (row) => row as Cells,
  };
}

/** A table as an evaluation answers it: row objects as the caller bound them, or a streamed table read again. A later
 *  pass over a streamed source that reads another table, or misbehaves, throws an error whose message is the code
 *  `input_invalid`: the answer was already given, and the caller's source, not the recipe, is at fault. */
export function answerOf(
  t: Table,
  declared: (f: TableField) => TableField,
): { fields: readonly TableField[]; rows: unknown } {
  const fields = t.fields.some((f) => declared(f) !== f) ? t.fields.map(declared) : t.fields;
  if (!t.streamed) return { fields, rows: t.list };
  return {
    fields,
    rows: function* rows() {
      try {
        yield* t.scan();
      } catch (e) {
        if (e instanceof Refused) throw new Error(e.code);
        throw e;
      }
    },
  };
}
