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
} from "../../contract.ts";
import { change, ordered, overLimit } from "../shared.ts";
import { classify } from "./figures.ts";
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

function over(doc: FinancialDocument): OverLimit | null {
  const n = typeof doc?.text === "string" ? doc.text.length : 0;
  if (n > MAX_TEXT) return overLimit("limit.content.held_text_chars", MAX_TEXT, n);
  const cells = (Array.isArray(doc?.supplied?.sheets) ? doc.supplied.sheets : []).reduce(
    (s, sh) => s + (Array.isArray(sh?.cells) ? sh.cells.length : 0),
    0,
  );
  return cells > MAX_CELLS ? overLimit("limit.table.cells", MAX_CELLS, cells) : null;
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

function figureLines(text: string): number {
  let n = 0;
  for (const l of text.split("\n")) {
    const k = classify(l).kind;
    if (k === "row" || k === "figures") n++;
  }
  return n;
}

const no = (code: FinancialNoMatchCode): FinancialDetection => ({ match: false, code });

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export function detectFinancialDocument(
  kind: FinancialKind,
  doc: FinancialDocument,
  j: Jurisdiction,
): FinancialDetection {
  const o = over(doc);
  if (o) return { match: false, ...o };
  if (!isPdf(doc)) return no("not_pdf");
  const ps = patterns(j, kind === "financial_report" ? KEYS.REPORT_TITLES : KEYS.BOOK_TITLES);
  if (!ps.length) return no("no_title_words");
  const opening = String(doc.text ?? "")
    .slice(0, OPENING_CHARS)
    .replace(/\s+/g, " ");
  const title = ps.map((p) => p.re.exec(opening)?.[0].trim()).find((t) => t) ?? null;
  if (!title) return no("not_titled");
  const lines = figureLines(String(doc.text ?? ""));
  if (lines < FIGURE_LINE_FLOOR) return no("below_floor");
  return { match: true, confidence: "certain", title, figureLines: lines, columns: [] };
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export function detectBudgetTable(doc: FinancialDocument, j: Jurisdiction): FinancialDetection {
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
  doc: FinancialDocument,
  j: Jurisdiction,
): FinancialReading | OverLimit {
  return over(doc) ?? readTables(doc, j, kind === "budget_book");
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export function readBudgetLines(doc: FinancialDocument, j: Jurisdiction): BudgetLinesReading | OverLimit {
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
  let held = 0;
  let rows = 0;
  for (const t of a.values()) rows += t.rows.length;
  for (const [k, was] of b) {
    const now = a.get(k);
    if (!now) {
      changes.push(change("delisted", k, null, k, null));
      continue;
    }
    const br = keyed(was.rows, rowKeyOf);
    const ar = keyed(now.rows, rowKeyOf);
    for (const [rk, r0] of br) {
      const r1 = ar.get(rk);
      const key = `${k}/${rk}`;
      if (!r1) {
        changes.push(change("delisted", key, null, rk, null));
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
  let held = 0;
  for (const [k, r0] of b) {
    const r1 = a.get(k);
    if (!r1) {
      changes.push(change("delisted", k, null, k, null));
      continue;
    }
    const v0: JsonValue = r0.amount.value ?? null;
    const v1: JsonValue = r1.amount.value ?? null;
    if (String(v0) !== String(v1)) changes.push(change("outcome_changed", k, "amount", v0, v1));
    else held++;
  }
  for (const k of a.keys()) if (!b.has(k)) changes.push(change("item_added", k, null, null, k));
  // An org that moved between departments within one period.
  const placed = (groups: BudgetLinesReading["groupings"]) => {
    const m = new Map<string, BudgetLinesReading["groupings"][number]>();
    for (const g of groups ?? []) for (const o of g.orgs) m.set(JSON.stringify([g.periodAsWritten, o]), g);
    return m;
  };
  const pa = placed(after.groupings);
  for (const [k, g0] of placed(before.groupings)) {
    const g1 = pa.get(k);
    if (!g1 || (g0.department === g1.department && g0.departmentCode === g1.departmentCode)) continue;
    changes.push(change("item_changed", k, "department", g0.department, g1.department));
  }
  return { ok: true, changes: ordered(changes), unchanged: held, rows: al.length };
}
