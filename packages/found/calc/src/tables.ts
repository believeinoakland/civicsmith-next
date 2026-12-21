// Tables as an evaluation holds them. A table is bound as row objects or streamed (a function answering a new iterator
// over arrays of cells in field order). Every step reads its tables through one interface: `size`, `scan()` (the rows
// in order), `pick(indices)` (the rows at those indices, in that order) and `reader(name)` (a row's cell of a field).
// A table derived from row objects is held as row objects, as the caller already holds them. A table derived from a
// streamed one is a view over its source (the indices it keeps, the order it puts them in, or the pairs it joins, with
// computed cells computed again on each pass), so a step holds only what it keeps and never the source's cells.
import type { EvaluationRefusalCode, TableField } from "../contract.ts";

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

/** A step's stop: a refusal by code, thrown inside an evaluation and caught by it, never let out. */
export class Refused {
  readonly code: EvaluationRefusalCode;
  step: string | null;
  constructor(code: EvaluationRefusalCode, step: string | null) {
    this.code = code;
    this.step = step;
  }
}
export const stop = (code: EvaluationRefusalCode, step: string | null = null): never => {
  throw new Refused(code, step);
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

/** A table held as row objects: the caller's, or one derived from it. */
export function objectTable(fields: readonly TableField[], list: readonly ObjectRow[]): Table {
  return {
    fields,
    streamed: false,
    size: list.length,
    list,
    reader: (name) => (row) => (row as ObjectRow)[name],
    scan: () => list[Symbol.iterator](),
    pick: (idx) => idx.map((i) => list[i] as ObjectRow)[Symbol.iterator](),
    asArray: (row) => fields.map((f) => (row as ObjectRow)[f.name]),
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

/** A streamed input: read again on each pass; a pass that fails, or reads another table, is refused. */
export function streamTable(fields: readonly TableField[], rows: () => unknown, size: number): Table {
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
        let s: IteratorResult<unknown>;
        try {
          s = it.next();
        } catch {
          return bad();
        }
        if (s.done) break;
        if (!Array.isArray(s.value) || s.value.length !== width) bad();
        n += 1;
        yield s.value;
      }
      done = true;
    } finally {
      if (!done && typeof it.return === "function") it.return();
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
 *  pass over a streamed source that reads another table throws, since the answer was already given. */
export function answerOf(t: Table): { fields: readonly TableField[]; rows: unknown } {
  if (!t.streamed) return { fields: t.fields, rows: t.list };
  return {
    fields: t.fields,
    rows: function* rows() {
      try {
        yield* t.scan();
      } catch (e) {
        if (e instanceof Refused) throw new Error(`the streamed source read differently on a later pass (${e.code})`);
        throw e;
      }
    },
  };
}
