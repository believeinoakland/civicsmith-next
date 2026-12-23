// The cells of a workbook, found by their address in its markup and taken out with their formulas, their stored strings
// and what a chart kept of them.

import { readSheets, readWorkbook } from "@civicsmith/found-formats";
import type { SheetCellExtent, SheetRangeExtent } from "@civicsmith/found-passages";
import { targetOf } from "./office-parts.ts";
import { type OfficeFormat, type Parts, setText } from "./package.ts";
import { noPlace, unproven } from "./refusal.ts";
import { type LeftOuts, MARK } from "./words.ts";
import { Edits, type Element, escapeXml, expand, type Markup, textIn, valueOf } from "./xml.ts";

/** A range of one sheet's cells, 1-based and inclusive, and the place that names it. */
export interface CellRange {
  readonly place: number;
  readonly sheet: string;
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Where each sheet stands, by its name: its part, and in an OpenDocument sheet the table in it. */
export type Sheets = ReadonlyMap<string, { readonly part: string; readonly table: number | null }>;

const columnOf = (letters: string): number =>
  [...letters.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
export const lettersOf = (n: number): string =>
  (n > 26 ? lettersOf(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(65 + ((n - 1) % 26));

const A1 = /^\$?([A-Za-z]{1,3})\$?([0-9]{1,7})(?::\$?([A-Za-z]{1,3})\$?([0-9]{1,7}))?$/;

function box(range: string): Pick<CellRange, "left" | "top" | "right" | "bottom"> | null {
  const m = A1.exec(range.trim());
  if (!m) return null;
  const [a, b] = [columnOf(m[1]!), columnOf(m[3] ?? m[1]!)];
  const [c, d] = [Number(m[2]), Number(m[4] ?? m[2])];
  return { left: Math.min(a, b), right: Math.max(a, b), top: Math.min(c, d), bottom: Math.max(c, d) };
}

/** The range an extent of cells names. */
export function readRange(extent: SheetCellExtent | SheetRangeExtent, place: number): CellRange {
  const b = box(extent.kind === "sheet-cell" ? extent.cell : extent.range);
  if (!b) throw noPlace("place_malformed", place);
  return { place, sheet: extent.sheet, ...b };
}

const has = (ranges: readonly CellRange[], sheet: string, row: number, column: number): boolean =>
  ranges.some((r) => r.sheet === sheet && row >= r.top && row <= r.bottom && column >= r.left && column <= r.right);

/** What stands in the cells each range names: every text, and the number a date is stored as. */
export async function cellsWithin(
  bytes: Uint8Array,
  ranges: readonly CellRange[],
): Promise<{ readonly place: number; readonly texts: readonly string[] }[]> {
  const read = await readSheets(
    bytes,
    ranges.map((r) => ({ sheet: r.sheet, range: `${lettersOf(r.left)}${r.top}:${lettersOf(r.right)}${r.bottom}` })),
  );
  return read.map((r, i) => {
    const { place } = ranges[i]!;
    if (!r.ok) {
      if (r.code === "sheet-absent" || r.code === "range-invalid") throw noPlace("place_absent", place);
      throw unproven("part_unread", place);
    }
    const texts = r.rows.flat().filter((t): t is string => t !== null);
    if (!texts.length && !r.undetermined.length) throw noPlace("place_empty", place);
    return { place, texts: [...texts, ...r.typed.map((t) => t.stored)] };
  });
}

/** Where a workbook's sheets stand. */
export function sheetsOf(format: OfficeFormat, parts: Parts): Sheets {
  const out = new Map<string, { part: string; table: number | null }>();
  if (format === "ods") {
    const m = parts.get("content.xml")?.markup;
    m?.elements.forEach((e, i) => {
      if (e.local === "table" && e.parent?.local === "spreadsheet")
        out.set(valueOf(m, e, "name") ?? "", { part: "content.xml", table: i });
    });
    return out;
  }
  for (const [name, part] of parts) {
    const m = part.markup;
    if (!m || !m.elements[0] || m.elements[0].local !== "workbook") continue;
    const rels = parts.get(name.replace(/([^/]*)$/, "_rels/$1.rels"))?.markup;
    if (!rels) continue;
    const target = new Map(rels.elements.map((r) => [valueOf(rels, r, "Id"), valueOf(rels, r, "Target")]));
    for (const e of m.elements) {
      if (e.local !== "sheet") continue;
      const to = target.get(valueOf(m, e, "r:id") ?? valueOf(m, e, "id"));
      if (to) out.set(valueOf(m, e, "name") ?? "", { part: targetOf(name, to), table: null });
    }
  }
  return out;
}

/** Takes the cells out. */
export async function removeCells(
  bytes: Uint8Array,
  format: OfficeFormat,
  parts: Parts,
  sheets: Sheets,
  ranges: readonly CellRange[],
  leftOut: LeftOuts,
): Promise<void> {
  // A pivot table's own copy of its data holds the cells again, in an order of its own.
  if ([...parts.keys()].some((n) => /pivotCache/i.test(n))) throw unproven("part_unread");
  if (format === "ods") removeOdsCells(parts, sheets, ranges, leftOut);
  else {
    const read = await readWorkbook(bytes);
    if (!read.ok) throw unproven("part_unread");
    const formulas = new Map(read.formulas.map((f) => [`${f.sheet}\0${f.cell}`, f.formula]));
    for (const sheet of new Set(ranges.map((r) => r.sheet))) {
      const part = parts.get(sheets.get(sheet)?.part ?? "");
      if (!part?.markup) throw unproven("part_unread");
      const heads = tableHeads(parts, sheets.get(sheet)!.part, sheet, ranges);
      setText(part, withoutCells(part.markup, sheet, ranges, formulas, heads));
    }
    forgetUnused(parts);
  }
  emptyCharts(parts, ranges, leftOut);
}

// The sheet's markup with each named cell a mark of its own. The formula a removed cell shares with others is written
// out in each of them; an array it is one of keeps its values and loses its formula.
function withoutCells(
  m: Markup,
  sheet: string,
  ranges: readonly CellRange[],
  formulas: ReadonlyMap<string, string>,
  heads: ReadonlyMap<string, string>,
): string {
  const e = new Edits();
  const cells: { el: Element; at: string; removed: boolean }[] = [];
  let row = 0;
  let column = 0;
  for (const c of m.elements) {
    if (c.local === "row") {
      row = Number(valueOf(m, c, "r") ?? row + 1);
      column = 0;
    }
    if (c.local !== "c" || c.parent?.local !== "row") continue;
    const stated = /^([A-Z]+)([0-9]+)$/.exec(valueOf(m, c, "r") ?? "");
    column = stated ? columnOf(stated[1]!) : column + 1;
    const at = `${lettersOf(column)}${row}`;
    const removed = has(ranges, sheet, row, column) && c.children.length > 0;
    cells.push({ el: c, at, removed });
  }
  const shared = new Set<string>();
  for (const { el, at, removed } of cells) {
    const f = el.children.find((x) => x.local === "f");
    if (!f) continue;
    const kind = valueOf(m, f, "t");
    if (removed && kind === "shared") shared.add(valueOf(m, f, "si") ?? "");
    const over = kind === "array" || kind === "dataTable" ? box(valueOf(m, f, "ref") ?? at) : null;
    if (over && ranges.some((r) => r.sheet === sheet && meets(r, over))) e.put(f.from, f.to, "");
  }
  for (const { el, at, removed } of cells) {
    if (removed) {
      const style = valueOf(m, el, "s");
      const p = el.name.slice(0, el.name.length - 1);
      const text = heads.get(at) ?? MARK;
      e.put(
        el.from,
        el.to,
        `<${p}c r="${at}"${style === null ? "" : ` s="${escapeXml(style)}"`} t="inlineStr"><${p}is><${p}t>${text}</${p}t></${p}is></${p}c>`,
      );
      continue;
    }
    const f = el.children.find((x) => x.local === "f");
    if (!f || valueOf(m, f, "t") !== "shared" || !shared.has(valueOf(m, f, "si") ?? "")) continue;
    const written = formulas.get(`${sheet}\0${at}`);
    e.put(f.from, f.to, written ? `<${f.name}>${escapeXml(written)}</${f.name}>` : "");
  }
  return e.apply(m.source);
}

type Box = Pick<CellRange, "left" | "top" | "right" | "bottom">;
const meets = (a: Box, b: Box): boolean =>
  a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

// A table names its columns by its first row's words over again, each once: a heading removed takes a name of its own,
// in the cell and in the table alike, or a program calls the file damaged.
function tableHeads(parts: Parts, sheetPart: string, sheet: string, ranges: readonly CellRange[]): Map<string, string> {
  const heads = new Map<string, string>();
  const rels = parts.get(sheetPart.replace(/([^/]*)$/, "_rels/$1.rels"))?.markup;
  for (const r of rels?.elements ?? []) {
    const part = parts.get(targetOf(sheetPart, valueOf(rels!, r, "Target") ?? ""));
    const m = part?.markup;
    if (!part || !m || m.elements[0]?.local !== "table" || valueOf(m, m.elements[0], "headerRowCount") === "0")
      continue;
    const at = box(valueOf(m, m.elements[0], "ref") ?? "");
    if (!at) continue;
    const e = new Edits();
    m.elements
      .filter((x) => x.local === "tableColumn")
      .forEach((x, i) => {
        if (!has(ranges, sheet, at.top, at.left + i)) return;
        const name = `${MARK}${i + 1}`;
        heads.set(`${lettersOf(at.left + i)}${at.top}`, name);
        for (const a of x.attrs) if (a.name === "name") e.put(a.from, a.to, name);
      });
    if (e.any) setText(part, e.apply(m.source));
  }
  return heads;
}

/** Empties every shared string no cell shows: a program leaves there what cells held before. */
export function forgetUnused(parts: Parts): void {
  const part = parts.get("xl/sharedStrings.xml");
  const m = part?.markup;
  if (!part || !m) return;
  const used = new Set<number>();
  for (const [name, { markup: s }] of parts) {
    if (!s || !/^xl\/.*sheets?\//i.test(name) || name.endsWith(".rels")) continue;
    for (const c of s.elements) {
      if (c.local !== "c" || valueOf(s, c, "t") !== "s") continue;
      const v = c.children.find((x) => x.local === "v");
      if (v) used.add(Number(s.source.slice(v.open, v.close)));
    }
  }
  const e = new Edits();
  m.elements
    .filter((x) => x.local === "si")
    .forEach((x, i) => {
      if (used.has(i) || x.children.length === 0) return;
      const p = x.name.slice(0, x.name.length - 2);
      e.put(x.from, x.to, `<${p}si><${p}t></${p}t></${p}si>`);
    });
  if (e.any) setText(part, e.apply(m.source));
}

// ---- an OpenDocument sheet ----

const repeat = (m: Markup, e: Element, what: string): number => Math.max(1, Number(valueOf(m, e, what) ?? 1) || 1);

function removeOdsCells(parts: Parts, sheets: Sheets, ranges: readonly CellRange[], leftOut: LeftOuts): void {
  const part = parts.get("content.xml");
  const m = part?.markup;
  if (!part || !m) throw unproven("part_unread");
  const e = new Edits();
  // The log of changes keeps what cells said before, by addresses that later changes may have moved.
  for (const x of m.elements)
    if (x.name === "table:tracked-changes") {
      e.put(x.from, x.to, "");
      leftOut.add("tracked_changes");
    }
  for (const sheet of new Set(ranges.map((r) => r.sheet))) {
    const table = m.elements[sheets.get(sheet)?.table ?? -1];
    if (!table) throw unproven("part_unread");
    let row = 1;
    for (const r of rowsOf(table)) {
      const rows = repeat(m, r, "number-rows-repeated");
      // A run of like rows is cut where the ranges begin and end, and each stretch written with its own count.
      const cuts = new Set([row, row + rows]);
      for (const x of ranges)
        if (x.sheet === sheet) for (const at of [x.top, x.bottom + 1]) if (at > row && at < row + rows) cuts.add(at);
      const edges = [...cuts].sort((a, b) => a - b);
      const made = edges.slice(0, -1).map((from, i) => {
        const cells = cellsOf(
          m,
          r,
          (column) => has(ranges, sheet, from, column),
          ranges.filter((x) => x.sheet === sheet),
        );
        const count = edges[i + 1]! - from;
        const tag = m.source.slice(r.from, r.open).replace(/\s[\w-]+:number-rows-repeated="\d+"/, "");
        const again = count > 1 ? ` ${r.name.split(":")[0]}:number-rows-repeated="${count}"` : "";
        return {
          changed: cells !== null,
          text: `${tag.replace(/^(<[^\s/>]+)/, `$1${again}`)}${cells ?? m.source.slice(r.open, r.close)}</${r.name}>`,
        };
      });
      if (made.some((x) => x.changed)) e.put(r.from, r.to, made.map((x) => x.text).join(""));
      row += rows;
    }
  }
  setText(part, e.apply(m.source));
}

function* rowsOf(e: Element): Generator<Element> {
  for (const c of e.children) {
    if (c.local === "table-row") yield c;
    else if (/^table-(?:rows|header-rows|row-group)$/.test(c.local)) yield* rowsOf(c);
  }
}

// A row's cells with those `removed` marked, or null where it holds none with anything in it.
function cellsOf(
  m: Markup,
  row: Element,
  removed: (column: number) => boolean,
  ranges: readonly CellRange[],
): string | null {
  let out = "";
  let changed = false;
  let column = 1;
  for (const c of row.children) {
    const raw = m.source.slice(c.from, c.to);
    if (!/^(?:covered-)?table-cell$/.test(c.local)) {
      out += raw;
      continue;
    }
    const n = repeat(m, c, "number-columns-repeated");
    const filled =
      c.children.length > 0 || c.attrs.some((a) => /:(?:value|formula|string-value|date-value)$/.test(a.name));
    const last = Math.max(0, ...ranges.map((r) => r.right));
    if (!filled || column > last) {
      out += raw;
      column += n;
      continue;
    }
    for (let i = 0; i < n; i++, column++) {
      const one = raw.replace(/\s[\w-]+:number-columns-repeated="\d+"/, "");
      if (!removed(column)) {
        out += one;
        continue;
      }
      changed = true;
      const keep = c.attrs
        .filter((a) =>
          /:(?:style-name|number-columns-spanned|number-rows-spanned|content-validation-name)$/.test(a.name),
        )
        .map((a) => ` ${a.name}="${m.source.slice(a.from, a.to)}"`)
        .join("");
      // What stands in the cell and is not its text, a note or a picture, is marked by a place of its own.
      const beside = c.children
        .filter((x) => x.name !== "text:p" && x.local !== "detective")
        .map((x) => m.source.slice(x.from, x.to))
        .join("");
      out += `<${c.name}${keep} office:value-type="string">${beside}<text:p>${MARK}</text:p></${c.name}>`;
    }
  }
  return changed ? out : null;
}

// ---- charts ----

const REFERENCE =
  /(?:'((?:[^']|'')+)'|([^\s'!.,:;()$]+))[!.]\$?([A-Za-z]{1,3})\$?(\d+)(?::(?:(?:'(?:[^']|'')+'|[^\s'!.,:;()$]*)[!.])?\$?([A-Za-z]{1,3})\$?(\d+))?/g;

// Whether what a chart is drawn from meets a range, or cannot be read.
function drawnFrom(reference: string, ranges: readonly CellRange[]): boolean {
  let any = false;
  for (const r of reference.matchAll(REFERENCE)) {
    any = true;
    const sheet = r[1]?.replaceAll("''", "'") ?? r[2]!.replace(/^\$/, "");
    const at = box(`${r[3]}${r[4]}:${r[5] ?? r[3]}${r[6] ?? r[4]}`);
    if (!at || ranges.some((x) => x.sheet === sheet && meets(x, at))) return true;
  }
  return !any;
}

// Empties what each chart kept of the cells removed. A program draws it again from the cells.
function emptyCharts(parts: Parts, ranges: readonly CellRange[], leftOut: LeftOuts): void {
  for (const [name, part] of parts) {
    const m = part.markup;
    if (!m) continue;
    const e = new Edits();
    if (/charts?(?:Ex)?\d*\.xml$/i.test(name)) {
      for (const f of m.elements) {
        if (f.local !== "f" || !drawnFrom(textIn(m, f), ranges)) continue;
        for (const c of f.parent?.children ?? []) if (/Cache$|^lvl$/.test(c.local)) e.put(c.from, c.to, "");
      }
    } else if (/^[^/]+\/content\.xml$/.test(name)) {
      const drawn = m.elements.some((x) =>
        x.attrs.some(
          (a) =>
            /cell-range-address$|cell-address$/.test(a.name) && drawnFrom(expand(m.source.slice(a.from, a.to)), ranges),
        ),
      );
      if (drawn)
        for (const x of m.elements) if (x.local === "table-cell") e.put(x.from, x.to, `<${x.name}></${x.name}>`);
    }
    if (!e.any) continue;
    leftOut.add("chart_values");
    setText(part, e.apply(m.source));
  }
}
