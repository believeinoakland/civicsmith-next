// The financial-document readers: detection by the jurisdiction's title and header words, tables read with every
// figure as printed, line items read from typed cells, and two readings compared. Reading is not extraction: nothing
// here writes anything, parses a figure's value or totals one.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  BudgetColumn,
  BudgetLinesReading,
  Change,
  Comparison,
  FinancialDetection,
  FinancialDocument,
  FinancialKind,
  FinancialNoMatchCode,
  FinancialReading,
  OverLimit,
  SuppliedText,
  WordsLacking,
} from "../../contract.ts";
import { canonical, change, givesUses, hasLanguage, isObj, ordered, overLimit, wordsLacking } from "../shared.ts";
import { classify, type FigureWords, figureWords } from "./figures.ts";
import { findHeader, headerLineMatches, readLines, sheetRows } from "./lines.ts";
import { readTables } from "./tables.ts";
import { KEYS, patterns } from "./words.ts";

export { USABLE_SHARE } from "./tables.ts";

// How much of a document's opening is searched for the words it names itself by: a cover and a title page. Measured:
// every fixture's own title is inside its first 2,000 characters.
const OPENING_CHARS = 4000;
// The fewest lines bearing a figure in a financial document. Measured: the smallest table (a department page) bears
// 10; every financial statement page over 40; a title page or a letter fewer than 5.
export const FIGURE_LINE_FLOOR = 10;
const MAX_TEXT: number = readBounds.content.held_text_chars.standard;
const MAX_CELLS: number = readBounds.table.cells.standard;

const MAX_CELL_CHARS: number = readBounds.sheet.cell_chars.standard;
const MAX_PAGES: number = readBounds.document.pages.standard;
const MAX_ENTRIES: number = readBounds.text.rows.standard;

const list = <T>(v: readonly T[] | null | undefined): readonly T[] => (Array.isArray(v) ? v : []);

// A document as given, or an empty one for anything that is not a document, so that a missing document reads as
// nothing found, never an exception.
const docOf = (doc: unknown): FinancialDocument => (isObj(doc) ? (doc as unknown as FinancialDocument) : { text: "" });

// Every part of a document is bounded: its text and its OCR transcriptions' text together, the pages its text reader
// supplied, the markers, images and OCR regions together, its cells, and each cell's text.
function over(doc: FinancialDocument): OverLimit | null {
  const s: SuppliedText | null = isObj(doc.supplied) ? doc.supplied : null;
  const pages = list(s?.pages);
  if (pages.length > MAX_PAGES) return overLimit("limit.document.pages", MAX_PAGES, pages.length);
  const ocr = list(s?.ocr);
  let entries = list(s?.undetermined).length + list(s?.images).length + ocr.length;
  for (const p of pages) entries += list(p?.undetermined).length;
  let n = typeof doc.text === "string" ? doc.text.length : 0;
  for (const o of ocr)
    for (const g of list(o?.regions)) {
      entries++;
      n += typeof g?.text === "string" ? g.text.length : 0;
    }
  if (entries > MAX_ENTRIES) return overLimit("limit.text.rows", MAX_ENTRIES, entries);
  if (n > MAX_TEXT) return overLimit("limit.content.held_text_chars", MAX_TEXT, n);
  let cells = 0;
  for (const sh of list(s?.sheets)) {
    const cs = list(sh?.cells);
    cells += cs.length;
    if (cells > MAX_CELLS) return overLimit("limit.table.cells", MAX_CELLS, cells);
    for (const c of cs)
      if (typeof c?.value === "string" && c.value.length > MAX_CELL_CHARS)
        return overLimit("limit.sheet.cell_chars", MAX_CELL_CHARS, c.value.length);
  }
  return null;
}

const isPdf = (d: FinancialDocument): boolean =>
  /pdf/i.test(d.contentType ?? "") ||
  /\.pdf(?:[?#]|$)/i.test(d.locator ?? "") ||
  d.supplied?.container === "pdf" ||
  (Array.isArray(d.supplied?.pages) && d.supplied.pages.some((p) => p && Number.isInteger(p.page)));

const isSheet = (d: FinancialDocument): boolean =>
  /csv|spreadsheet|excel|opendocument\.spreadsheet/i.test(d.contentType ?? "") ||
  /\.(?:csv|xlsx|xlsm|xls|ods)(?:[?#]|$)/i.test(d.locator ?? "") ||
  Array.isArray(d.supplied?.sheets);

function figureLines(fw: FigureWords, text: string): number {
  let n = 0;
  for (const l of text.split("\n")) {
    const k = classify(fw, l).kind;
    if (k === "row" || k === "figures") n++;
  }
  return n;
}

const no = (code: FinancialNoMatchCode): FinancialDetection => ({ match: false, code });

// The words a financial document's figures, scales, totals and captions are read by: its language's and its
// `financial_words`. Lacking either, nothing is read, never fewer words than the reader reads by.
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
const FINANCIAL_USES = ["caption"] as const;
function lacking(j: Jurisdiction): "no_language" | "no_financial_words" | null {
  if (!hasLanguage(j)) return "no_language";
  return givesUses(j, "financial_words", FINANCIAL_USES) ? null : "no_financial_words";
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export function detectFinancialDocument(
  kind: FinancialKind,
  given: FinancialDocument,
  j: Jurisdiction,
): FinancialDetection {
  const doc = docOf(given);
  const o = over(doc);
  if (o) return { match: false, ...o };
  if (!isPdf(doc)) return no("not_pdf");
  const ps = patterns(j, kind === "financial_report" ? KEYS.REPORT_TITLES : KEYS.BOOK_TITLES);
  if (!ps.length) return no("no_title_words");
  const words = lacking(j);
  if (words) return no(words);
  const opening = String(doc.text ?? "")
    .slice(0, OPENING_CHARS)
    .replace(/\s+/g, " ");
  const title = ps.map((p) => p.re.exec(opening)?.[0].trim()).find((t) => t) ?? null;
  if (!title) return no("not_titled");
  const lines = figureLines(figureWords(j), String(doc.text ?? ""));
  if (lines < FIGURE_LINE_FLOOR) return no("below_floor");
  return { match: true, confidence: "certain", title, figureLines: lines, columns: [] };
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export function detectBudgetTable(given: FinancialDocument, j: Jurisdiction): FinancialDetection {
  const doc = docOf(given);
  const o = over(doc);
  if (o) return { match: false, ...o };
  if (!isSheet(doc)) return no("not_sheet");
  for (const s of Array.isArray(doc.supplied?.sheets) ? doc.supplied.sheets : []) {
    if (!s || !Array.isArray(s.cells)) continue;
    const h = findHeader(j, sheetRows(s.cells));
    if (h)
      return {
        match: true,
        confidence: "certain",
        title: null,
        figureLines: 0,
        columns: Object.keys(h.map) as BudgetColumn[],
      };
  }
  // With no cells, the header row of the text: its first lines, tab-joined.
  for (const l of String(doc.text ?? "")
    .split("\n")
    .slice(0, 20)) {
    const cols = headerLineMatches(j, l);
    if (cols) return { match: true, confidence: "certain", title: null, figureLines: 0, columns: cols };
  }
  return no("no_header_row");
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export function readFinancialTables(
  kind: FinancialKind,
  given: FinancialDocument,
  j: Jurisdiction,
): FinancialReading | OverLimit | WordsLacking {
  const doc = docOf(given);
  const words = lacking(j);
  return over(doc) ?? (words ? wordsLacking(words) : readTables(doc, j, kind === "budget_book"));
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export function readBudgetLines(given: FinancialDocument, j: Jurisdiction): BudgetLinesReading | OverLimit {
  const doc = docOf(given);
  return over(doc) ?? readLines(doc, j);
}

// Items keyed, a repeat of one key numbered in reading order.
function keyed<T>(items: readonly T[], keyOf: (t: T) => string): Map<string, T> {
  const seen = new Map<string, number>();
  const out = new Map<string, T>();
  for (const it of items) {
    const k = keyOf(it);
    const n = (seen.get(k) ?? 0) + 1;
    seen.set(k, n);
    out.set(n === 1 ? k : `${k} #${n}`, it);
  }
  return out;
}

const tableKey = (t: FinancialReading["tables"][number]): string =>
  `${t.title ?? ""}@${t.page === null ? "?" : t.page + 1}`;
const rowKeyOf = (r: FinancialReading["tables"][number]["rows"][number]): string => r.label ?? "";

// canon:k96jgc — Following watches and captures, and never says what a change means
export function compareFinancialTables(before: FinancialReading, after: FinancialReading): Comparison {
  const bt = Array.isArray(before?.tables) ? before.tables : [];
  const at = Array.isArray(after?.tables) ? after.tables : [];
  if (!bt.length || !at.length) return { ok: false, code: "reading_empty" };
  const b = keyed(bt, tableKey);
  const a = keyed(at, tableKey);
  const changes: Change[] = [];
  // A table or row gone is delisted only when both readings read every page and every table; otherwise it may be on a
  // page or in an image left unread.
  const whole = (r: FinancialReading): boolean => !list(r.pagesUnread).length && !list(r.unread).length;
  const gone = whole(before) && whole(after) ? "delisted" : "possibly_delisted";
  let held = 0;
  let rows = 0;
  for (const t of a.values()) rows += t.rows.length;
  for (const [k, was] of b) {
    const now = a.get(k);
    if (!now) {
      changes.push(change(gone, k, null, k, null));
      continue;
    }
    const br = keyed(was.rows, rowKeyOf);
    const ar = keyed(now.rows, rowKeyOf);
    for (const [rk, r0] of br) {
      const r1 = ar.get(rk);
      const key = `${k}/${rk}`;
      if (!r1) {
        changes.push(change(gone, key, null, rk, null));
        continue;
      }
      const c0 = r0.cells.map((c) => c.asRead);
      const c1 = r1.cells.map((c) => c.asRead);
      let same = true;
      for (let i = 0; i < Math.max(c0.length, c1.length); i++) {
        if (c0[i] === c1[i]) continue;
        same = false;
        changes.push(change("outcome_changed", key, String(i + 1), c0[i] ?? null, c1[i] ?? null));
      }
      if (same) held++;
    }
    for (const rk of ar.keys()) if (!br.has(rk)) changes.push(change("item_added", `${k}/${rk}`, null, null, rk));
  }
  for (const k of a.keys()) if (!b.has(k)) changes.push(change("item_added", k, null, null, k));
  return { ok: true, changes: ordered(changes), unchanged: held, rows };
}

// canon:k96jgc — Following watches and captures, and never says what a change means
export function compareBudgetLines(before: BudgetLinesReading, after: BudgetLinesReading): Comparison {
  const bl = Array.isArray(before?.rows) ? before.rows : [];
  const al = Array.isArray(after?.rows) ? after.rows : [];
  if (!bl.length || !al.length) return { ok: false, code: "reading_empty" };
  const b = keyed(bl, (r) => r.key);
  const a = keyed(al, (r) => r.key);
  const changes: Change[] = [];
  // A line gone is delisted only when neither reading left a sheet or a row unread.
  const gone = !list(before.unread).length && !list(after.unread).length ? "delisted" : "possibly_delisted";
  let held = 0;
  for (const [k, r0] of b) {
    const r1 = a.get(k);
    if (!r1) {
      changes.push(change(gone, k, null, k, null));
      continue;
    }
    // An amount is compared as the cell holds it: its value by its JSON, never its text, and its type and declared
    // format besides.
    const v0: JsonValue = r0.amount.value ?? null;
    const v1: JsonValue = r1.amount.value ?? null;
    let same = true;
    if (canonical(v0) !== canonical(v1)) {
      changes.push(change("outcome_changed", k, "amount", v0, v1));
      same = false;
    }
    for (const f of ["type", "declared"] as const) {
      const w0 = r0.amount[f] ?? null;
      const w1 = r1.amount[f] ?? null;
      if (w0 === w1) continue;
      changes.push(change("item_changed", k, `amount.${f}`, w0, w1));
      same = false;
    }
    if (same) held++;
  }
  for (const k of a.keys()) if (!b.has(k)) changes.push(change("item_added", k, null, null, k));
  // An org that moved between departments within one period.
  const placed = (groups: BudgetLinesReading["groupings"]) => {
    const m = new Map<string, BudgetLinesReading["groupings"][number]>();
    for (const g of groups ?? []) for (const o of g.orgs) m.set(JSON.stringify([g.periodAsWritten, o]), g);
    return m;
  };
  const pa = placed(list(after.groupings));
  for (const [k, g0] of placed(list(before.groupings))) {
    const g1 = pa.get(k);
    if (!g1 || (g0.department === g1.department && g0.departmentCode === g1.departmentCode)) continue;
    changes.push(change("item_changed", k, "department", g0.department, g1.department));
  }
  return { ok: true, changes: ordered(changes), unchanged: held, rows: al.length };
}
