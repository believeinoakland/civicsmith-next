// The bounded text a long text is classified from. A type recognizing a table recognizes it from its head and a
// spread of windows, but a type recognizing a phrase may be missed by a sample, so the view used is stated on the
// answer, never silent. The stack and a matched type's parse keep the whole text. The numbers are protective bounds,
// set by measure: the view is at most 1.5 MiB so every detect is handed less than the 2 MiB classified whole.

import type { ClassificationView, ViewLimits } from "../../contract.ts";

export const CLASSIFY_WHOLE_MAX_CHARS = 2 * 1024 * 1024;
export const CLASSIFY_VIEW_MAX_CHARS = 1536 * 1024;
export const CLASSIFY_HEAD_CHARS = 256 * 1024;
export const CLASSIFY_LINE_SLACK_CHARS = 16 * 1024;
export const CLASSIFY_WINDOWS = 12;
export const CLASSIFY_WINDOW_CHARS = 96 * 1024;
export const CLASSIFY_SHEET_HEADS_MAX_CHARS = 64 * 1024;
export const CLASSIFY_SHEET_HEAD_CHARS = 16 * 1024;

export const VIEW_LIMITS: ViewLimits = Object.freeze({
  view: CLASSIFY_VIEW_MAX_CHARS,
  head: CLASSIFY_HEAD_CHARS,
  slack: CLASSIFY_LINE_SLACK_CHARS,
  windows: CLASSIFY_WINDOWS,
  window: CLASSIFY_WINDOW_CHARS,
  sheetHeads: CLASSIFY_SHEET_HEADS_MAX_CHARS,
  sheetHead: CLASSIFY_SHEET_HEAD_CHARS,
});

/** The segments an itemized array makes over `document`, or null when its non-empty items joined by a newline are not
 *  that document byte for byte; the comparison walks the document in place and builds no joined copy. */
export function segmentsOver<I, S>(
  document: string,
  items: readonly I[],
  textOf: (item: I) => string,
  sourceOf: (item: I, index: number) => S | null,
): { start: number; end: number; source: S }[] | null {
  const segments: { start: number; end: number; source: S }[] = [];
  let pos = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i] as I;
    const t = textOf(item);
    if (!t || !t.length) continue;
    if (pos) {
      if (document.charCodeAt(pos) !== 10) return null;
      pos++;
    }
    if (!document.startsWith(t, pos)) return null;
    const start = pos;
    pos += t.length;
    const source = sourceOf(item, i);
    if (source) segments.push({ start, end: pos, source });
  }
  return pos === document.length ? segments : null;
}

const isHigh = (c: number): boolean => c >= 0xd800 && c <= 0xdbff;
const isLow = (c: number): boolean => c >= 0xdc00 && c <= 0xdfff;
// A cut that does not split a surrogate pair: an end moves back, a start forward.
const endCut = (t: string, at: number): number =>
  at > 0 && at < t.length && isHigh(t.charCodeAt(at - 1)) && isLow(t.charCodeAt(at)) ? at - 1 : at;
const startCut = (t: string, at: number): number =>
  at > 0 && at < t.length && isHigh(t.charCodeAt(at - 1)) && isLow(t.charCodeAt(at)) ? at + 1 : at;
// The end of the whole lines of t[from, to): the last newline in the range, else `to` (a longer line is cut).
function lineEndBefore(t: string, from: number, to: number): number {
  if (to >= t.length || t.charCodeAt(to) === 10) return to;
  const nl = t.lastIndexOf("\n", to - 1);
  return nl > from ? nl : endCut(t, to);
}

interface Span {
  from: number;
  to: number;
}

/** The view a text over the bound is classified from: the sheets' first lines under one budget, the head cut forward
 *  to a line end, then windows of whole lines spread over the rest, the last ending at the text's end, joined by a
 *  newline and never over `view` characters. When the pieces would pass it, the sheet heads go first, then the
 *  earliest windows (never the last), then the head is cut back. */
export function classificationView(
  text: string,
  sheets: readonly { readonly text?: unknown }[] | null = null,
  limits: ViewLimits = VIEW_LIMITS,
): ClassificationView {
  const n = text.length;
  let headEnd = Math.min(n, limits.head);
  if (headEnd < n && text.charCodeAt(headEnd) !== 10) {
    const nl = text.indexOf("\n", headEnd);
    headEnd = nl >= 0 && nl - headEnd <= limits.slack ? nl : endCut(text, headEnd);
  }
  const windows: Span[] = [];
  const S = limits.window;
  const W = Math.max(1, limits.windows);
  const rest = n - headEnd;
  let prev = headEnd;
  for (let i = 0; i < W && rest > 0; i++) {
    const last = i === W - 1;
    const floor = text.charCodeAt(prev) === 10 ? prev + 1 : prev;
    const ideal = W === 1 ? n - S : headEnd + Math.floor(((rest - S) * i) / (W - 1 || 1));
    let from = Math.max(last ? n - S : ideal, floor);
    if (from > floor && text.charCodeAt(from - 1) !== 10) {
      const nl = text.indexOf("\n", from);
      from = nl >= 0 && nl - from < S ? nl + 1 : startCut(text, from);
    }
    const to = last ? n : lineEndBefore(text, from, Math.min(n, from + S));
    if (to <= from) continue;
    windows.push({ from, to });
    prev = to;
  }
  const segs =
    Array.isArray(sheets) && sheets.length
      ? segmentsOver(
          text,
          sheets,
          (x) => (x && typeof x.text === "string" ? x.text : ""),
          (_x, i) => ({ i }),
        )
      : null;
  let headsUsed = segs !== null;
  let heads: Span[] = [];
  if (segs) {
    const covered: Span[] = [{ from: 0, to: headEnd }, ...windows];
    let budget = limits.sheetHeads;
    for (const sg of segs) {
      if (budget <= 0) break;
      let a = sg.start;
      let b = Math.min(sg.end, a + Math.min(limits.sheetHead, budget));
      if (b < sg.end) b = lineEndBefore(text, a, b);
      for (const c of covered) {
        if (a >= c.from && a <= c.to) a = c.to + (text.charCodeAt(c.to) === 10 ? 1 : 0);
        else if (c.from > a && c.from < b) b = text.charCodeAt(c.from - 1) === 10 ? c.from - 1 : c.from;
      }
      if (a >= b) continue;
      heads.push({ from: a, to: b });
      budget -= b - a;
    }
  }
  const size = (): number =>
    [...heads, { from: 0, to: headEnd }, ...windows].reduce((m, x) => m + x.to - x.from + 1, -1);
  if (size() > limits.view && heads.length) {
    heads = [];
    headsUsed = false;
  }
  while (size() > limits.view && windows.length > 1) windows.shift();
  if (size() > limits.view) {
    const room = limits.view - (size() - headEnd);
    headEnd = Math.max(0, lineEndBefore(text, 0, Math.max(0, room)));
  }
  const view = [
    ...heads.map((x) => text.slice(x.from, x.to)),
    text.slice(0, headEnd),
    ...windows.map((x) => text.slice(x.from, x.to)),
  ].join("\n");
  return { view, of: n, chars: view.length, headChars: headEnd, windows, sheetHeads: heads, headsUsed };
}
