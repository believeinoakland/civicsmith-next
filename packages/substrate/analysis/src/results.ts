// In which cells of a workbook its results stand: the figures and words its formulas come to, which nothing in the file
// takes further.
import { hasLeftOut } from "@civicsmith/found-jurisdictions";
import type { WorkbookForCase } from "../contract.ts";
import { type FormulaReads, readsOf } from "./formula-reads.ts";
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

/** Whether a formula comes to a figure: a number other than zero, or a day. One that comes to a text, a yes-or-no, an
 *  error or zero checks or words what it reads, and takes no figure further. */
const isFigure = ({ kind, cached }: Formula): boolean =>
  kind === "number" && cached !== null && !(Math.abs(Number(cached)) < NOTHING_LEFT);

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

/** Of each formula, whether it rests on a cell bound, through any run of formulas, or may, since one of them reads cells
 *  that aren't all known. */
function restingOn(
  formulas: Envelope["formulas"],
  reads: readonly FormulaReads[],
  rects: readonly (On & { readonly by: number })[],
  bound: readonly On[],
): readonly boolean[] {
  const out = reads.map(({ isAll }) => !isAll);
  for (const { by, sheet, rect } of rects)
    if (bound.some((one) => one.sheet === sheet && overlaps(one.rect, rect))) out[by] = true;
  const waiting = [...out.keys()].filter((i) => out[i]);
  const readers = covering(rects);
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const { sheet, cell } = formulas[next] as Formula;
    const at = cellAt(cell);
    for (const index of at === null ? [] : readers(sheet, at)) {
      const { by } = rects[index] as { readonly by: number };
      if (!out[by]) waiting.push(by);
      out[by] = true;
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
  const rects = reads.flatMap(({ direct, named }, by) => [...direct, ...named].map((one) => ({ ...one, by })));
  /** Of each formula cell, whether another formula reads it, of those looked at: its own reading of itself is none. */
  const isRead = (looked: readonly (typeof rects)[number][]): readonly boolean[] => {
    const times = [...timesCovered(formulas, looked)];
    for (const { by, sheet, rect } of looked) {
      const { sheet: own, cell } = formulas[by] as Formula;
      const at = own === sheet ? cellAt(cell) : null;
      if (at !== null && within(rect, at)) (times[by] as number)--;
    }
    return times.map((left) => left > 0);
  };
  const byAny = isRead(rects);
  // Of a formula whose value the file doesn't hold nothing says that it comes to no figure.
  const takesFurther = formulas.map((one, i) => !isHidden[i] && (one.cached === null || isFigure(one)));
  const byFigures = isRead(rects.filter(({ by }) => takesFurther[by]));
  const isResult = (one: Formula, i: number) =>
    one.cached?.trim() !== "" && (!byAny[i] || (isFigure(one) && !byFigures[i]));
  let found = [...formulas.entries()].filter(([i, one]) => isResult(one, i));
  /** Keeps those of the cells found of which something holds, where it holds of any. */
  const keep = (holds: (i: number) => boolean | undefined) => {
    const some = found.filter(([i]) => holds(i));
    if (some.length > 0) found = some;
  };
  if (bound.length > 0) {
    const rests = restingOn(formulas, reads, rects, bound);
    keep((i) => rests[i]);
  }
  keep((i) => !isHidden[i]);
  const told = found.flatMap(([i, { sheet, cell, cached, kind }]) =>
    cached === null || (kind === "text" && hasLeftOut(cached))
      ? []
      : [{ i, kind, told: { sheet, cell, value: cached } }],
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
