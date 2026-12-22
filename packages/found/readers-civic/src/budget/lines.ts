// Budget line items read from a CSV or workbook sheet's typed cells. Only the cells can place a value in its column:
// a sheet's tab-joined text drops an empty cell, so a sheet supplied without cells is not read. Header words and code
// forms are the jurisdiction's.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type {
  BudgetCode,
  BudgetColumn,
  BudgetGrouping,
  BudgetLine,
  BudgetLinesReading,
  FinancialDocument,
  SheetCell,
} from "../../contract.ts";
import { codeForms, headerWords } from "./words.ts";

/** How many of a sheet's first rows are searched for its header row. */
export const HEADER_SEARCH_ROWS = 20;

function cellPos(ref: unknown): { col: string; row: number } | null {
  const m = /^([A-Z]+)(\d+)$/.exec(String(ref ?? ""));
  return m?.[1] && m[2] ? { col: m[1], row: Number(m[2]) } : null;
}

export type SheetRow = { row: number; cells: Map<string, SheetCell> };

/** A sheet's cells as rows, in row order. */
export function sheetRows(cells: readonly SheetCell[]): SheetRow[] {
  const rows = new Map<number, Map<string, SheetCell>>();
  for (const c of cells) {
    const pos = c?.source ? cellPos(c.source.cell) : null;
    if (!pos) continue;
    const r = rows.get(pos.row) ?? new Map<string, SheetCell>();
    r.set(pos.col, c);
    rows.set(pos.row, r);
  }
  return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([row, cells]) => ({ row, cells }));
}

const text = (c: SheetCell | null | undefined): string =>
  c && c.value !== null && c.value !== undefined && typeof c.value !== "object" ? String(c.value) : "";

export interface Header {
  readonly row: number;
  readonly map: Partial<Record<BudgetColumn, string[]>>;
  readonly headers: Record<string, string>;
}

/** The header row of a sheet: the first of its first rows whose cells name a fund or org column and an amount column
 *  by the jurisdiction's header words. */
export function findHeader(j: Jurisdiction, rows: readonly SheetRow[]): Header | null {
  const words = headerWords(j);
  if (!words.length) return null;
  for (const r of rows.slice(0, HEADER_SEARCH_ROWS)) {
    const map: Partial<Record<BudgetColumn, string[]>> = {};
    const headers: Record<string, string> = {};
    for (const [col, cell] of r.cells) {
      const h = text(cell).trim();
      if (!h) continue;
      headers[col] = h;
      const w = words.find((x) => x.re.test(h));
      if (w) (map[w.column] ??= []).push(col);
    }
    if ((map.fund || map.org) && map.amount) return { row: r.row, map, headers };
  }
  return null;
}

/** Whether a tab-joined header line names a fund or org column and an amount column. */
export function headerLineMatches(j: Jurisdiction, line: string): BudgetColumn[] | null {
  const words = headerWords(j);
  const found = new Set<BudgetColumn>();
  for (const h of String(line).split("\t")) {
    const w = words.find((x) => x.re.test(h.trim()));
    if (w) found.add(w.column);
  }
  return (found.has("fund") || found.has("org")) && found.has("amount") ? [...found] : null;
}

/** One code as written, read by the jurisdiction's forms for its column. */
export function readCode(j: Jurisdiction, column: BudgetColumn, written: string): BudgetCode {
  const forms = codeForms(j, column);
  for (const f of forms) if (f.re.test(written.trim())) return { asWritten: written, form: f.label, scheme: f.scheme };
  return { asWritten: written, form: null, why: forms.length ? "no_form_matches" : "no_forms" };
}

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
export function readLines(doc: FinancialDocument, j: Jurisdiction): BudgetLinesReading {
  const sheets = Array.isArray(doc.supplied?.sheets) ? doc.supplied.sheets : [];
  const rows: Omit<BudgetLine, "key">[] = [];
  const unread: BudgetLinesReading["unread"][number][] = [];
  if (!sheets.length) return { rows: [], codes: [], groupings: [], unread: [{ sheet: null, code: "no_sheet" }] };
  const codes = new Map<string, BudgetCode>();
  for (const sheet of sheets) {
    const name = typeof sheet?.name === "string" ? sheet.name : null;
    if (!sheet || !Array.isArray(sheet.cells)) {
      unread.push({ sheet: name, code: "no_cells" });
      continue;
    }
    const all = sheetRows(sheet.cells);
    const head = findHeader(j, all);
    if (!head) {
      unread.push({ sheet: name, code: "no_header_row" });
      continue;
    }
    const first = (c: BudgetColumn): string | null => head.map[c]?.[0] ?? null;
    const amounts = head.map.amount ?? [];
    // With several amount columns (a column per period), each column's header is that amount's period and phase.
    const wide = amounts.length > 1;
    for (const r of all) {
      if (r.row <= head.row) continue;
      const cell = (c: BudgetColumn): SheetCell | null => {
        const col = first(c);
        return col ? (r.cells.get(col) ?? null) : null;
      };
      if (![...r.cells.values()].some((c) => text(c).trim())) continue;
      const code = (c: BudgetColumn): BudgetCode | null =>
        text(cell(c)).trim() ? readCode(j, c, text(cell(c))) : null;
      const fund = code("fund");
      const org = code("org");
      const source = (cell("fund") ?? cell("org") ?? [...r.cells.values()][0])?.source ?? null;
      if (!fund || !org) {
        unread.push({
          sheet: name,
          row: r.row,
          source,
          code: !fund && !org ? "no_fund_or_org" : !fund ? "no_fund" : "no_org",
        });
        continue;
      }
      const base = {
        fund,
        org,
        department: text(cell("department")) || null,
        departmentCode: code("department_code"),
        program: code("program"),
        project: code("project"),
        account: code("account"),
      };
      for (const c of [fund, org, base.departmentCode, base.program, base.project, base.account])
        if (c) codes.set(JSON.stringify([c.asWritten, c.form]), c);
      for (const col of amounts) {
        const a = r.cells.get(col);
        if (!a || !text(a).trim()) continue;
        rows.push({
          ...base,
          periodAsWritten: wide ? (head.headers[col] ?? null) : text(cell("period")) || null,
          phaseAsWritten: wide ? (head.headers[col] ?? null) : text(cell("phase")) || null,
          amount: { value: a.value, type: a.type ?? null, declared: a.declared ?? null, source: a.source ?? null },
          source,
        });
      }
    }
  }
  const keyed = rows.map((r) => ({ ...r, key: rowKey(r) }));
  return { rows: keyed, codes: [...codes.values()], groupings: groupings(keyed), unread };
}

/** A line's key: fund and org, with program, project, account, period and phase, as written. */
export function rowKey(r: Omit<BudgetLine, "key">): string {
  const w = (c: BudgetCode | null) => (c ? c.asWritten.trim() : "");
  return [
    w(r.fund),
    w(r.org),
    w(r.program),
    w(r.project),
    w(r.account),
    r.periodAsWritten ?? "",
    r.phaseAsWritten ?? "",
  ].join("|");
}

/** Each department as the table states it for one period, with the org codes its rows place under it. */
export function groupings(rows: readonly BudgetLine[]): BudgetGrouping[] {
  const by = new Map<
    string,
    { department: string; departmentCode: string | null; periodAsWritten: string | null; orgs: string[] }
  >();
  for (const r of rows) {
    if (!r.department) continue;
    const dc = r.departmentCode ? r.departmentCode.asWritten : null;
    const k = JSON.stringify([r.periodAsWritten, r.department, dc]);
    const g = by.get(k) ?? {
      department: r.department,
      departmentCode: dc,
      periodAsWritten: r.periodAsWritten,
      orgs: [],
    };
    const o = r.org.asWritten.trim();
    if (!g.orgs.includes(o)) g.orgs.push(o);
    by.set(k, g);
  }
  return [...by.values()];
}
