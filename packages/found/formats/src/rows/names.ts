// A reference written in a file (a defined name's formula, a hyperlink's location, an OpenDocument range address) as the
// one rectangle of one sheet it names, or null: several areas, several sheets, a whole row or column, a formula and
// another workbook's cells are no such rectangle, and none is guessed.

import type { SheetRangeExtent } from "@civicsmith/found-passages";
import { cellName, range } from "../address.ts";
import { rowsPlace } from "../units.ts";

/** The names of a workbook's sheets, found as a spreadsheet program finds one: as written, else without regard to
 * case. */
export class SheetNames {
  private readonly exact = new Set<string>();
  private readonly folded = new Map<string, string>();
  constructor(names: Iterable<string>) {
    for (const name of names) {
      this.exact.add(name);
      this.folded.set(name.toLowerCase(), name);
    }
  }
  /** The sheet's name as the workbook spells it, or null for no such sheet. */
  find(name: string): string | null {
    return this.exact.has(name) ? name : (this.folded.get(name.toLowerCase()) ?? null);
  }
}

/** What a reference names: a place, a sheet the workbook does not hold (`absent`), or no one rectangle (`null`). */
export type Named = SheetRangeExtent | "absent" | null;

function placeOn(sheet: string, a1: string, sheets: SheetNames): Named {
  const found = sheets.find(sheet);
  if (found === null) return "absent";
  const r = range(a1);
  return r === null ? null : rowsPlace(found, `${cellName(r.r1, r.c1)}:${cellName(r.r2, r.c2)}`);
}

const unquoted = (quoted: string): string => quoted.replace(/''/g, "'");

/** A SpreadsheetML reference: `Sheet!A1`, `'A sheet'!$A$1:$B$2`; `home` is the sheet of one that names none. */
export function placeOfReference(written: string, sheets: SheetNames, home: string | null = null): Named {
  const m = /^(?:'((?:[^']|'')+)'|([^'!\s,()]+))!([^!]+)$/.exec(written.trim());
  if (m === null) return home === null ? null : placeOn(home, written.trim(), sheets);
  const sheet = m[1] === undefined ? (m[2] ?? "") : unquoted(m[1]);
  // A sheet's own name holds neither: a colon spans sheets, and brackets name another workbook.
  return /[:[\]]/.test(sheet) ? null : placeOn(sheet, m[3] ?? "", sheets);
}

/** One end of an OpenDocument range address: its sheet, null where it names none, and its cell. */
function endOf(written: string): { readonly sheet: string | null; readonly cell: string } | null {
  const m = /^\$?(?:'((?:[^']|'')*)'|([^'.\s]*))\.([^\s.]+)$/.exec(written);
  if (m === null) return null;
  const sheet = m[1] === undefined ? (m[2] ?? "") : unquoted(m[1]);
  return { sheet: sheet === "" ? null : sheet, cell: m[3] ?? "" };
}

/** An OpenDocument range address: `$Sheet1.$A$1`, `$'A sheet'.A1:.B2`, whose second end may leave out the sheet. */
export function placeOfAddress(written: string, sheets: SheetNames): Named {
  const ends = written.trim().match(/(?:'(?:[^']|'')*'|[^':])+/g) ?? [];
  const [a, b] = [endOf(ends[0] ?? ""), ends.length > 1 ? endOf(ends[1] ?? "") : null];
  if (ends.length > 2 || a === null || a.sheet === null || (ends.length > 1 && b === null)) return null;
  if (b !== null && b.sheet !== null && b.sheet !== a.sheet) return null;
  return placeOn(a.sheet, b === null ? a.cell : `${a.cell}:${b.cell}`, sheets);
}
