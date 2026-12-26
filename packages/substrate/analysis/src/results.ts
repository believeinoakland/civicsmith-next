// In which cells of a workbook its results stand: the figures and words its formulas come to, which nothing in the file
// takes further.
import { hasLeftOut } from "@civicsmith/found-jurisdictions";
import type { WorkbookForCase } from "../contract.ts";
import { type Reads, readsOf, usersOf } from "./formula-reads.ts";
import {
  type Cell,
  cellAt,
  type Envelope,
  hiddenPart,
  type On,
  overlaps,
  timesCovered,
  within,
} from "./sheet-cells.ts";

/** The most cells told of one workbook. */
const RESULTS_LISTED = 1_000;
/** What two sums of the same amounts may differ by where a program adds them in binary. */
const NOTHING_LEFT = 1e-6;

type Formula = Envelope["formulas"][number];

/** Whether a formula gives a number other than zero, or a day. */
const isFigure = ({ kind, cached }: Formula): boolean => kind === "number" && cached !== null && Number(cached) !== 0;

/** Whether a formula takes the figures it reads further. One that comes to a text, a yes-or-no, an error or zero, or to
 *  what adding in binary leaves of zero, checks or words them; and of one whose value the file doesn't hold, the figures
 *  it reads are the furthest held. */
const takesFurther = (one: Formula): boolean => isFigure(one) && !(Math.abs(Number(one.cached)) < NOTHING_LEFT);

/** Answers, asked of one cell after another, by their place which of the rectangles lie over it that lay over none asked
 *  of before, so that however many cells are asked of, each rectangle is come upon once. Those that lie over the same
 *  columns of a sheet stand by their first rows in a tree, each of whose nodes holds the last row beneath it. */
function covering(rects: readonly On[]): (sheet: string, cell: Cell) => readonly number[] {
  type Span = { readonly left: number; readonly right: number; readonly at: number[] };
  const sheets = new Map<string, Map<string, Span>>();
  for (const [index, { sheet, rect }] of rects.entries()) {
    const spans = sheets.get(sheet) ?? new Map<string, Span>();
    sheets.set(sheet, spans);
    const key = `${rect.left}:${rect.right}`;
    const span = spans.get(key) ?? { left: rect.left, right: rect.right, at: [] };
    spans.set(key, span);
    span.at.push(index);
  }
  const rectAt = (index: number) => (rects[index] as On).rect;
  const takers = new Map(
    [...sheets].map(([sheet, spans]) => [
      sheet,
      [...spans.values()].map(({ left, right, at }) => {
        at.sort((a, b) => rectAt(a).top - rectAt(b).top);
        let leaves = 1;
        while (leaves < at.length) leaves *= 2;
        const last = new Float64Array(leaves * 2);
        for (const [i, index] of at.entries()) last[leaves + i] = rectAt(index).bottom;
        const raise = (node: number) => {
          last[node] = Math.max(last[node * 2] as number, last[node * 2 + 1] as number);
        };
        for (let node = leaves - 1; node > 0; node--) raise(node);
        const take = (row: number, out: number[], node = 1, from = 0, size = leaves): void => {
          const first = at[from];
          if (first === undefined || rectAt(first).top > row || (last[node] as number) < row) return;
          if (size === 1) {
            out.push(first);
            last[node] = 0;
            return;
          }
          take(row, out, node * 2, from, size / 2);
          take(row, out, node * 2 + 1, from + size / 2, size / 2);
          raise(node);
        };
        return { left, right, take };
      }),
    ]),
  );
  const byColumn = new Map<string, ReturnType<typeof takersOver>>();
  const takersOver = (sheet: string, column: number) =>
    (takers.get(sheet) ?? []).filter(({ left, right }) => left <= column && column <= right);
  return (sheet, { row, column }) => {
    const key = `${column} ${sheet}`;
    const over = byColumn.get(key) ?? takersOver(sheet, column);
    byColumn.set(key, over);
    const out: number[] = [];
    for (const { take } of over) take(row, out);
    return out;
  };
}

/** Of each formula, and each name they use, whether it rests on a cell bound, through any run of formulas, or may, since
 *  one of them reads cells that aren't all known. */
function restingOn(formulas: Envelope["formulas"], reads: readonly Reads[], bound: readonly On[]): readonly boolean[] {
  const out = reads.map(({ isAll }) => !isAll);
  const rects = reads.flatMap(({ cells }, by) => cells.map((one) => ({ ...one, by })));
  for (const { by, sheet, rect } of rects)
    if (bound.some((one) => one.sheet === sheet && overlaps(one.rect, rect))) out[by] = true;
  const waiting = [...out.keys()].filter((i) => out[i]);
  const [readers, users] = [covering(rects), usersOf(reads)];
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const formula = formulas[next];
    const at = formula === undefined ? null : cellAt(formula.cell);
    const over = at === null ? [] : readers((formula as Formula).sheet, at);
    for (const by of [...(users[next] ?? []), ...over.map((index) => (rects[index] as { readonly by: number }).by)]) {
      if (!out[by]) waiting.push(by);
      out[by] = true;
    }
  }
  return out;
}

/** Of each formula cell, whether another formula reads it, of those that count: its own reading of itself is none. */
function areRead(formulas: Envelope["formulas"], reads: readonly Reads[], counts: (i: number) => boolean) {
  /** Of each that reads, the one formula by which it does: itself, or the only one that uses the name; `null` where
   *  several use it, and `undefined` where none that counts does. */
  const by: (number | null | undefined)[] = reads.map((_, i) => (i < formulas.length && counts(i) ? i : undefined));
  const waiting = [...by.keys()].filter((i) => by[i] !== undefined);
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop())
    for (const name of reads[next]?.names ?? []) {
      const [before, user] = [by[name], by[next]];
      const now = before === undefined || before === user ? user : null;
      if (now !== before) waiting.push(name);
      by[name] = now;
    }
  const rects = reads.flatMap(({ cells }, i) =>
    by[i] === undefined ? [] : cells.map((one) => ({ ...one, by: by[i] })),
  );
  const times = [...timesCovered(formulas, rects)];
  for (const { by, sheet, rect } of rects) {
    const own = typeof by === "number" ? formulas[by] : undefined;
    const at = own?.sheet === sheet ? cellAt(own.cell) : null;
    if (at !== null && within(rect, at)) (times[by as number] as number)--;
  }
  return times.map((left) => left > 0);
}

/** Answers, asked of one rectangle after another, by their place which formulas stand in it that stood in none asked of
 *  before. Those of a column stand by their rows, each with the next that isn't answered yet. */
function takingFrom(formulas: Envelope["formulas"]): (range: On) => readonly number[] {
  type Column = { readonly column: number; readonly rows: { row: number; index: number }[]; readonly next: number[] };
  const sheets = new Map<string, Map<number, Column>>();
  for (const [index, { sheet, cell }] of formulas.entries()) {
    const at = cellAt(cell);
    if (at === null) continue;
    const columns = sheets.get(sheet) ?? new Map<number, Column>();
    sheets.set(sheet, columns);
    const held = columns.get(at.column) ?? { column: at.column, rows: [], next: [] };
    columns.set(at.column, held);
    held.rows.push({ row: at.row, index });
  }
  const sorted = new Map([...sheets].map(([sheet, columns]) => [sheet, [...columns.values()]]));
  for (const columns of sorted.values()) {
    columns.sort((a, b) => a.column - b.column);
    for (const { rows, next } of columns) {
      rows.sort((a, b) => a.row - b.row);
      for (let i = 0; i <= rows.length; i++) next.push(i);
    }
  }
  /** The first of a list, sorted, of which something holds that holds of all after it. */
  const firstOf = <T>(list: readonly T[], holds: (one: T) => boolean): number => {
    let [low, high] = [0, list.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (holds(list[middle] as T)) high = middle;
      else low = middle + 1;
    }
    return low;
  };
  const left = (next: number[], from: number): number => {
    let at = from;
    while (next[at] !== at) {
      next[at] = next[next[at] as number] as number;
      at = next[at] as number;
    }
    return at;
  };
  return ({ sheet, rect }) => {
    const out: number[] = [];
    const columns = sorted.get(sheet) ?? [];
    for (let c = firstOf(columns, ({ column }) => column >= rect.left); c < columns.length; c++) {
      const { column, rows, next } = columns[c] as Column;
      if (column > rect.right) break;
      let at = left(
        next,
        firstOf(rows, ({ row }) => row >= rect.top),
      );
      for (let one = rows[at]; one !== undefined && one.row <= rect.bottom; one = rows[at]) {
        out.push(one.index);
        next[at] = at + 1;
        at = left(next, at);
      }
    }
    return out;
  };
}

/** Of each formula, whether its figure is taken further, through any run of those that count, to one of the `last`, or
 *  it is one. */
function leadingTo(
  last: ReadonlySet<number>,
  formulas: Envelope["formulas"],
  reads: readonly Reads[],
  counts: (i: number) => boolean,
): readonly boolean[] {
  const out = reads.map((_, i) => last.has(i));
  const take = takingFrom(formulas);
  const waiting = [...last];
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    if (next < formulas.length && !counts(next)) continue;
    const { cells, names } = reads[next] as Reads;
    for (const one of [...names, ...cells.flatMap(take)]) {
      if (!out[one]) waiting.push(one);
      out[one] = true;
    }
  }
  return out;
}

/** The cells in which a workbook's results stand, as `WorkbookForCase` says which these are, given the rectangles its
 *  standing bindings tie. */
// canon:fp4kz9 — What the case file holds
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function resultsOf(envelope: Envelope, bound: readonly On[]): WorkbookForCase["results"] {
  const { formulas } = envelope;
  const reads = readsOf(envelope);
  const isHidden = timesCovered(formulas, envelope.hidden.map(hiddenPart)).map((times) => times > 0);
  const byAny = areRead(formulas, reads, () => true);
  const counts = (i: number) => !isHidden[i] && takesFurther(formulas[i] as Formula);
  const byFigures = areRead(formulas, reads, counts);
  const canTell = ({ cached, kind }: Formula) => cached !== null && !(kind === "text" && hasLeftOut(cached));
  const held = [...formulas.entries()];
  let found = held.filter(([i, one]) => one.cached?.trim() !== "" && (!byAny[i] || (isFigure(one) && !byFigures[i])));
  // Every other figure is taken further to one of these, unless its formulas go round in a circle.
  const last = new Set(found.map(([i]) => i));
  const led = leadingTo(last, formulas, reads, counts);
  found = held.filter(([i, one]) => last.has(i) || (isFigure(one) && !led[i]));
  if (bound.length > 0) {
    const rests = restingOn(formulas, reads, bound);
    if (found.some(([i]) => rests[i])) found = found.filter(([i]) => rests[i]);
  }
  if (found.some(([i, one]) => !isHidden[i] && canTell(one))) found = found.filter(([i]) => !isHidden[i]);
  const told = found.flatMap(([i, one]) =>
    canTell(one)
      ? [{ i, kind: one.kind, told: { sheet: one.sheet, cell: one.cell, value: one.cached as string } }]
      : [],
  );
  const listed = [...told.filter(({ kind }) => kind === "number"), ...told.filter(({ kind }) => kind !== "number")]
    .slice(0, RESULTS_LISTED)
    .sort((a, b) => a.i - b.i);
  return {
    cells: listed.map(({ told }) => told),
    more: told.length - listed.length,
    untold: found.length - told.length,
    allRead: reads.every(({ isAll }) => isAll),
  };
}
