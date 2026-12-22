// Tables read from a financial document's text. Each row's position is what the caller's locator answers for the
// offset its label was read at. What the text alone cannot say (pages with no text layer, images painted, an OCR
// transcription of a page) is read from what the text reader supplied. A page is read from its text layer when it has
// one, and from an OCR transcription only when its table is an image, and only for a budget book: a financial report
// is read from its text layer only.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type {
  FinancialDocument,
  FinancialReading,
  FinancialRow,
  FinancialTable,
  Position,
  SuppliedText,
  UnusableCode,
} from "../../contract.ts";
import { at } from "../shared.ts";
import { type Classified, classify, isProse, isSentence, isYear, scaleIn, wraps } from "./figures.ts";
import { KEYS, Words } from "./words.ts";

// The share of rows of two or more figures at the table's modal cell count for it to be usable, measured.
export const USABLE_SHARE = 0.85;
// The most figure-less lines between two rows of one table: measured, the longest run inside a table is a heading and
// a two-line wrapped label.
export const TABLE_GAP = 4;
// The fewest rows of two or more figures a table has: measured, the smallest table has three.
export const MIN_ROWS = 2;
// The most lines above a table's first row read as its header.
export const HEADER_LINES = 10;

interface TextLine {
  readonly text: string;
  readonly source: Position | null;
  readonly page: number | null;
}
interface Live extends TextLine {
  c: Classified;
  chart?: boolean;
  meta?: boolean;
}
type Row = {
  label: string | null;
  cells: { asRead: string }[];
  span: boolean;
  source: Position | null;
  perLine?: boolean;
};

/** The lines of the text, each placed by the caller's locator; a blank line stays with the page around it. */
function linesOf(doc: FinancialDocument): TextLine[] {
  const text = typeof doc.text === "string" ? doc.text : "";
  const out: TextLine[] = [];
  let offset = 0;
  let page: number | null = null;
  for (const raw of text.split("\n")) {
    const lead = raw.length - raw.trimStart().length;
    const source = raw.trim() ? at(doc.locate, offset + lead) : null;
    if (raw.trim()) page = source && Number.isInteger(source.page) ? (source.page as number) : null;
    out.push({ text: raw, source, page });
    offset += raw.length + 1;
  }
  return out;
}

function byPage(lines: readonly TextLine[]): { page: number | null; lines: TextLine[] }[] {
  const pages: { page: number | null; lines: TextLine[] }[] = [];
  for (const l of lines) {
    const last = pages[pages.length - 1];
    if (last && last.page === l.page) last.lines.push(l);
    else pages.push({ page: l.page, lines: [l] });
  }
  return pages;
}

interface PageRead {
  readonly tables: FinancialTable[];
  readonly skipped: { page: number | null; lines: string[] }[];
  readonly lines: Live[];
}

/** The tables of one page's lines. `chartSkip` sets chart labels aside (a budget book); otherwise a chart-shaped line
 *  is text. */
function readPage(
  w: Words,
  page: number | null,
  lines: readonly TextLine[],
  chartSkip: boolean,
  method: "text_layer" | "ocr",
  engine?: string,
): PageRead {
  const cls: Live[] = lines.map((l) => ({ ...l, c: classify(w.figures, l.text) }));
  const skipped: PageRead["skipped"] = [];
  // A chart label's own label is on its line or the line before; both are set aside, never read as a row, and its
  // share is not a negative figure.
  for (let i = 0; i < cls.length; i++) {
    const l = cls[i];
    if (!l || l.c.kind !== "chart") continue;
    if (!chartSkip) {
      l.c = { kind: "text", label: l.text.trim(), cells: [] };
      continue;
    }
    const block: string[] = [];
    const prev = cls[i - 1];
    if (!l.c.label && prev && prev.c.kind === "text" && !prev.chart) {
      prev.chart = true;
      block.push(prev.text.trim());
    }
    block.push(l.text.trim());
    l.chart = true;
    skipped.push({ page, lines: block });
  }
  const live = cls.filter((l) => !l.chart && l.c.kind !== "blank");
  // A year alone on its line directly above a line of figures is that row's label.
  for (let i = 0; i + 1 < live.length; i++) {
    const l = live[i] as Live;
    if (l.c.kind === "years" && l.c.cells.length === 1 && live[i + 1]?.c.kind === "figures")
      l.c = { kind: "text", label: l.c.cells[0] ?? "", cells: [] };
  }
  // A heading, caption, scale or dated line is the table's description, not a row, and ends a table.
  for (const l of live) {
    const t = l.text.trim();
    if (l.c.cells.length > 1 || l.c.kind === "years") continue;
    if (
      l.c.dated ||
      w.match(KEYS.HEADINGS, t) ||
      w.figures.caption.test(t) ||
      scaleIn(w.figures, t) ||
      (t.split(/\s+/).length <= 6 && w.match(KEYS.FISCAL_YEARS, t))
    ) {
      l.c = { kind: "text", label: t, cells: [] };
      l.meta = true;
    }
  }
  // Table regions: from a line bearing figures to the last one before prose or more than TABLE_GAP figure-less lines.
  const regions: { start: number; end: number }[] = [];
  let cur: { start: number; end: number } | null = null;
  let gap = 0;
  for (let i = 0; i < live.length; i++) {
    const l = live[i] as Live;
    const k = l.c.kind;
    // A line of one figure opens a table only under a label; under prose or a heading it is a page number.
    const prev = live[i - 1];
    const bears =
      k === "row" ||
      (k === "figures" &&
        (!!cur || l.c.cells.length >= 2 || (!!prev && prev.c.kind === "text" && !prev.meta && !isProse(prev.text))));
    if (bears) {
      if (!cur) cur = { start: i, end: i };
      else cur.end = i;
      gap = 0;
    } else if (cur) {
      gap++;
      if (gap > TABLE_GAP || isSentence(l.text) || l.meta) {
        regions.push(cur);
        cur = null;
        gap = 0;
      }
    }
  }
  if (cur) regions.push(cur);
  const tables: FinancialTable[] = [];
  let prevEnd = -1;
  regions.forEach((reg, r) => {
    const nextStart = regions[r + 1]?.start ?? live.length;
    tables.push(buildTable(w, page, live, reg, prevEnd, nextStart, method, engine));
    prevEnd = reg.end;
  });
  // A region with fewer than MIN_ROWS rows of two or more figures is not a table.
  return {
    tables: tables.filter((t) => t.rows.filter((x) => x.cells.length >= 2).length >= MIN_ROWS),
    skipped,
    lines: live,
  };
}

const row = (label: string | null, cells: readonly string[], line: Live): Row => ({
  label,
  cells: cells.map((c) => ({ asRead: c })),
  span: false,
  source: line.source ?? null,
});

function buildTable(
  w: Words,
  page: number | null,
  live: Live[],
  reg: { start: number; end: number },
  prevEnd: number,
  nextStart: number,
  method: "text_layer" | "ocr",
  engine?: string,
): FinancialTable {
  const L = (i: number): Live => live[i] as Live;
  let i = reg.start;
  // Header lines above the first row: figure-less lines and lines of years, back to the title, the scale, a period,
  // prose or HEADER_LINES. A line in capitals alone directly above the first row is a section, not a header.
  const header: Live[] = [];
  {
    let k = reg.start - 1;
    // A label opening the first row of a cell-per-line layout belongs to the row.
    if (L(reg.start).c.kind === "figures" && k > prevEnd && L(k).c.kind === "text") k--;
    for (
      let n = 0;
      n < 2 &&
      k > prevEnd &&
      L(k).c.kind === "text" &&
      (/^[A-Z][A-Z &,'()-]+:?$/.test(L(k).text.trim()) || /:$/.test(L(k).text.trim()));
      n++
    )
      k--;
    let years = false;
    for (let n = 0; k > prevEnd && n < HEADER_LINES; k--, n++) {
      const l = L(k);
      const t = l.text.trim();
      if (l.c.kind === "years") {
        header.unshift(l);
        years = true;
        n--;
        continue;
      }
      if (l.c.kind !== "text") break;
      if (scaleIn(w.figures, t) || w.match(KEYS.HEADINGS, t) || w.figures.caption.test(t) || isProse(t)) break;
      if (years) break;
      header.unshift(l);
    }
    // A line naming two or more periods is the header row; the lines above it are the page's own furniture.
    const named = header.findIndex((l) => periodCount(w, l.text) >= 2);
    if (named > 0) header.splice(0, named);
    // Below a header of years, a line of words is the first section's name.
    let lastYears = -1;
    header.forEach((l, n) => {
      if (l.c.kind === "years") lastYears = n;
    });
    if (lastYears >= 0) header.splice(lastYears + 1);
  }
  while (i <= reg.end && L(i).c.kind === "years") {
    header.push(L(i));
    i++;
  }

  const rows: Row[] = [];
  let pending: { label: string; line: Live } | null = null;
  let open: Row | null = null;
  const flush = () => {
    if (pending) rows.push(row(pending.label, [], pending.line));
    pending = null;
  };
  // A label line directly above the region opens its first row.
  const above = live[reg.start - 1];
  if (
    reg.start - 1 > prevEnd &&
    L(reg.start).c.kind === "figures" &&
    above?.c.kind === "text" &&
    !header.includes(above)
  )
    pending = { label: above.text.trim(), line: above };
  for (; i <= reg.end; i++) {
    const l = L(i);
    const { kind, label, cells } = l.c;
    if (kind === "text") {
      open = null;
      const p = pending as { label: string; line: Live } | null;
      if (p && wraps(w.figures, p.label, label)) {
        p.label += ` ${label}`;
        continue;
      }
      flush();
      pending = { label, line: l };
      continue;
    }
    if (kind === "row") {
      let lab = label;
      let line = l;
      const p = pending as { label: string; line: Live } | null;
      if (p && wraps(w.figures, p.label, label, true)) {
        lab = `${p.label} ${label}`;
        line = p.line;
        pending = null;
      } else flush();
      open = row(lab, cells, line);
      rows.push(open);
      continue;
    }
    if (kind === "figures" || kind === "years") {
      // Figures under a label are that row's cells, one or several to a line; figures under a row that already read
      // its own are another row, whose label the text does not hold where its figures are.
      const p = pending as { label: string; line: Live } | null;
      if (p) {
        open = row(p.label, cells, p.line);
        open.perLine = cells.length === 1;
        rows.push(open);
        pending = null;
      } else if (open?.perLine && cells.length === 1) open.cells.push({ asRead: cells[0] ?? "" });
      else {
        rows.push(row(null, cells, l));
        open = null;
      }
    }
  }
  flush();

  // Usable at the modal cell count, with headers; a total row off the modal count spans columns.
  const counted = rows.filter((r) => r.cells.length >= 2);
  const freq = new Map<number, number>();
  for (const r of counted) freq.set(r.cells.length, (freq.get(r.cells.length) ?? 0) + 1);
  let modal: number | null = null;
  let top = 0;
  for (const [n, f] of freq)
    if (f > top || (f === top && modal !== null && n > modal)) {
      modal = n;
      top = f;
    }
  for (const r of counted) if (r.cells.length !== modal && r.label && w.figures.total.test(r.label)) r.span = true;
  const modalShare = counted.length ? Math.round((top / counted.length) * 1000) / 1000 : 0;
  const columns = header.map((l) => l.text.trim());
  // A region with no row of two or more figures is not a table, and is set aside below.
  let why: UnusableCode | null = null;
  if (modalShare < USABLE_SHARE) why = "cells_irregular";
  else if (!columns.length) why = "no_headers";

  // Title, period and scale from the lines above the table (to the previous table), else below it.
  const aboveLines = live.slice(prevEnd + 1, reg.start);
  const below = live.slice(reg.end + 1, nextStart);
  const title =
    describe(w, aboveLines) ?? describe(w, below) ?? describe(w, live.slice(0, reg.start).reverse()) ?? null;
  const out: FinancialRow[] = rows.map((r) => ({ label: r.label, cells: r.cells, span: r.span, source: r.source }));
  return {
    title,
    page,
    periodAsWritten: periodIn(w, aboveLines) ?? periodIn(w, below) ?? periodIn(w, header),
    scale: scaleOf(w, aboveLines) ?? scaleOf(w, below),
    columns,
    rows: out,
    usable: why === null,
    why,
    modalShare,
    method,
    ...(engine ? { engine } : {}),
  };
}

function describe(w: Words, lines: readonly Live[]): string | null {
  for (const l of lines) if (w.match(KEYS.HEADINGS, l.text.trim())) return l.text.trim();
  for (const l of lines) if (w.figures.caption.test(l.text.trim())) return l.text.trim();
  return null;
}

function periodCount(w: Words, line: string): number {
  let n = 0;
  for (const tok of String(line).trim().split(/\s+/)) if (isYear(tok) || w.match(KEYS.FISCAL_YEARS, tok)) n++;
  return n;
}

function periodIn(w: Words, lines: readonly Live[]): string | null {
  for (const l of lines) {
    const m = w.match(KEYS.FISCAL_YEARS, l.text);
    if (m) return m;
  }
  return null;
}

function scaleOf(w: Words, lines: readonly Live[]): string | null {
  for (const l of lines) {
    const s = scaleIn(w.figures, l.text);
    if (s) return s;
  }
  return null;
}

// The pages the supplied text says it could not read, and the images it painted, from its markers.
function markers(supplied: SuppliedText | null): { noText: Set<number>; images: Map<number, number[][]> } {
  const noText = new Set<number>();
  const images = new Map<number, number[][]>();
  if (!supplied) return { noText, images };
  // A rectangle painted twice is held once, found by its key rather than by a search of those held.
  const seen = new Set<string>();
  const add = (pg: number, rect: readonly number[]) => {
    const key = `${pg}:${rect.join(",")}`;
    if (seen.has(key)) return;
    seen.add(key);
    const list = images.get(pg) ?? [];
    list.push([...rect]);
    images.set(pg, list);
  };
  const all = [
    ...(Array.isArray(supplied.undetermined) ? supplied.undetermined : []),
    ...(Array.isArray(supplied.pages)
      ? supplied.pages.flatMap((p) => (Array.isArray(p?.undetermined) ? p.undetermined : []))
      : []),
  ];
  for (const m of all) {
    if (!m || !Number.isInteger(m.page)) continue;
    if (m.reason === "no_text_layer") noText.add(m.page);
    if (m.reason === "image_unread" && Array.isArray(m.rect)) add(m.page, m.rect);
  }
  for (const im of Array.isArray(supplied.images) ? supplied.images : [])
    if (im && Number.isInteger(im.page) && Array.isArray(im.rect)) add(im.page, im.rect);
  return { noText, images };
}

type Ocr = NonNullable<SuppliedText["ocr"]>[number];

function ocrOf(supplied: SuppliedText | null, page: number): Ocr | null {
  const t = Array.isArray(supplied?.ocr)
    ? supplied.ocr.find((o) => o && o.page === page && Array.isArray(o.regions))
    : undefined;
  return t && typeof t.engine === "string" && t.engine ? t : null;
}

function readOcr(w: Words, ocr: Ocr): FinancialTable[] {
  const lines = ocr.regions
    .filter((g) => g && typeof g.text === "string")
    .map((g) => ({ text: g.text, source: g.source ?? null, page: ocr.page }));
  return readPage(w, ocr.page, lines, true, "ocr", ocr.engine).tables;
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export function readTables(doc: FinancialDocument, j: Jurisdiction, budget: boolean): FinancialReading {
  const w = new Words(j);
  const supplied = doc.supplied && typeof doc.supplied === "object" ? doc.supplied : null;
  const { noText, images } = markers(supplied);
  const tables: FinancialTable[] = [];
  const unread: { page: number; rect: number[] }[] = [];
  const skipped: { page: number | null; lines: string[] }[] = [];
  const pagesUnread: number[] = [];
  const read = new Set<number>();
  for (const pg of byPage(linesOf(doc))) {
    if (pg.page !== null) read.add(pg.page);
    const r = readPage(w, pg.page, pg.lines, budget, "text_layer");
    tables.push(...r.tables);
    skipped.push(...r.skipped);
    // A caption or heading with no usable table under it, on a page that paints an image, is a table printed as one.
    const rects = pg.page !== null ? images.get(pg.page) : undefined;
    if (pg.page !== null && rects) {
      const captioned = r.lines.some(
        (l) => l.c.kind === "text" && (w.figures.caption.test(l.text.trim()) || w.match(KEYS.HEADINGS, l.text.trim())),
      );
      if (captioned && !r.tables.some((t) => t.usable)) {
        const ocr = budget ? ocrOf(supplied, pg.page) : null;
        if (ocr) tables.push(...readOcr(w, ocr));
        else for (const rect of rects) unread.push({ page: pg.page, rect });
      }
    }
  }
  const pages = new Set<number>(noText);
  for (const p of Array.isArray(supplied?.pages) ? supplied.pages : [])
    if (p && Number.isInteger(p.page)) pages.add(p.page);
  for (const p of [...pages].sort((a, b) => a - b)) {
    if (read.has(p) && !noText.has(p)) continue;
    const ocr = budget ? ocrOf(supplied, p) : null;
    if (ocr) {
      tables.push(...readOcr(w, ocr));
      continue;
    }
    pagesUnread.push(p);
    if (budget) for (const rect of images.get(p) ?? []) unread.push({ page: p, rect });
  }
  return { tables, unread, skipped, pagesRead: [...read].sort((a, b) => a - b), pagesUnread };
}
