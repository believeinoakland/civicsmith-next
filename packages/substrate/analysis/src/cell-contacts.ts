// The texts of a workbook's cells without the telephone numbers and street addresses in them: each searched by itself,
// and for a telephone number with what stands beside the cell on its sheet too, since a number written just as a figure
// is, "612 345 678", is told by its column's heading alone.
import type { WorkbookRead } from "@civicsmith/found-formats";
import {
  ADDRESS_LEFT_OUT,
  type ContactPlace,
  contactFinder,
  headingLabel,
  PHONE_LEFT_OUT,
  type View,
} from "@civicsmith/found-jurisdictions";
import { type CellBeside, tableDown } from "@civicsmith/found-redaction";
import { type Cell, cellAt } from "./sheet-cells.ts";

/** What cuts a text of a cell, named by its sheet in the file and its address: one that stands there, that its formula
 *  quotes, or that an engine computes for it. */
export type CellCutter = (at: { readonly sheet: string; readonly cell: string }, text: string) => string;

/** The fewest digits that a word beside them says are a telephone's. */
const DIGITS = /(?:\d\D*){5}/u;
/** A figure as a program stores one that is kept as text. */
const NUMERAL = /^\s*[+-]?\d*\.?\d+\s*$/;

/** The words that a cell is searched after: the headings of its column; and, but for a numeral, those of its row. A
 *  numeral kept as text in a row's cell is as a rule the row's sum, "Telephone" and "45000", and stays. */
function leadsOf({ column, row, before }: CellBeside, text: string): ReadonlySet<string> {
  const ofRow = NUMERAL.test(text) ? [] : [row, before].flatMap((words) => (words ? [`${words}\t`] : []));
  const leads = new Set([...column.map(headingLabel), ...ofRow]);
  leads.delete("");
  return leads;
}

/** What stands beside those cells of a file whose text may hold such a number, by sheet and address: each with a formula,
 *  whatever the file says it came to, since an engine may find another text there. */
function besideIn(file: WorkbookRead): ReadonlyMap<string, CellBeside> {
  type Placed = readonly [at: Cell, cell: string, text: string, isFormula: boolean];
  const sheets = new Map<string, Map<number, Placed[]>>();
  const texts = [
    ...file.constants.map(({ sheet, cell, value }) => ({ sheet, cell, text: value, isFormula: false })),
    ...file.formulas.map(({ sheet, cell, cached }) => ({ sheet, cell, text: cached ?? "", isFormula: true })),
  ];
  for (const { sheet, cell, text, isFormula } of texts) {
    const at = isFormula || /\S/.test(text) ? cellAt(cell) : null;
    if (at === null) continue;
    const rows = sheets.get(sheet) ?? new Map<number, Placed[]>();
    sheets.set(sheet, rows);
    const row = rows.get(at.row) ?? [];
    rows.set(at.row, row);
    row.push([at, cell, text, isFormula]);
  }
  const beside = new Map<string, CellBeside>();
  for (const [sheet, rows] of sheets) {
    const table = tableDown();
    for (const [, row] of [...rows].sort(([a], [b]) => a - b)) {
      row.sort(([a], [b]) => a.column - b.column);
      const said = table.next(row.map(([at, , text]) => [at.column - 1, text]));
      for (const [at, cell, text, isFormula] of row) {
        const one = said.get(at.column - 1);
        if (one !== undefined && (isFormula || DIGITS.test(text))) beside.set(`${sheet}!${cell}`, one);
      }
    }
  }
  return beside;
}

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function cellCutter(view: View, file: WorkbookRead): CellCutter {
  const finder = contactFinder(view);
  const beside = besideIn(file);
  return ({ sheet, cell }, text) => {
    const by = beside.get(`${sheet}!${cell}`);
    const leads = by === undefined ? [] : [...leadsOf(by, text)];
    let left = text;
    // What is left after one is taken out could read as another.
    for (;;) {
      const places = [
        ...finder.in(left),
        ...leads.flatMap((lead) =>
          finder
            .in(lead + left)
            .filter(({ is, from }) => is === "phone" && from >= lead.length)
            .map((one) => ({ ...one, from: one.from - lead.length, to: one.to - lead.length })),
        ),
      ];
      if (places.length === 0) return left;
      left = without(left, places);
    }
  };
}

/** A text with a mark in the place of each stretch found in it, those that share a character being one. */
function without(text: string, places: readonly ContactPlace[]): string {
  let left = "";
  let at = 0;
  for (const { is, from, to } of [...places].sort((a, b) => a.from - b.from || b.to - a.to)) {
    if (from >= at) left += `${text.slice(at, from)}${is === "phone" ? PHONE_LEFT_OUT : ADDRESS_LEFT_OUT}`;
    at = Math.max(at, to);
  }
  return left + text.slice(at);
}
