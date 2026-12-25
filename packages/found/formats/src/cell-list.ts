// A workbook's cells as `readWorkbook` lists them, whatever the format.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { CellUndetermined, ConstantCell, FormulaCell } from "../contract.ts";
import { cellName } from "./address.ts";
import { overLimit } from "./package.ts";
import { isVolatile, type WalkedCell } from "./sheet.ts";

const NUMBER = /^\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*$/;

/** Gathers a workbook's cells into formulas, constants and undetermined cells, bounded by the workbook's cell limit.
 * `unspelled` says that a cell's formula is one its reader could not write out. */
export class Cells {
  readonly formulas: FormulaCell[] = [];
  readonly constants: ConstantCell[] = [];
  readonly undetermined: (CellUndetermined & { readonly sheet: string })[] = [];
  private count = 0;
  add(sheet: string, c: WalkedCell, unspelled = false): void {
    this.count++;
    if (this.count > readBounds.workbook.cells.standard) return;
    const cell = cellName(c.row, c.column);
    if (c.formula !== null)
      this.formulas.push({
        sheet,
        cell,
        formula: c.formula,
        cached: c.text,
        cachedKind: c.kind,
        cachedStored: c.stored,
        cachedAsText: c.text !== null && c.asText,
        volatile: isVolatile(c.formula),
        array: c.array,
      });
    else if (c.text !== null)
      this.constants.push({
        sheet,
        cell,
        value: c.text,
        kind: c.kind,
        stored: c.stored,
        numberAsText: c.asText && NUMBER.test(c.text),
      });
    if (unspelled) this.undetermined.push({ sheet, row: c.row, column: c.column, code: "formula-unreadable" });
    if (c.undetermined !== null && c.undetermined !== "formula-uncached")
      this.undetermined.push({ sheet, row: c.row, column: c.column, code: c.undetermined });
  }
  over(): ReturnType<typeof overLimit> | null {
    const bound = readBounds.workbook.cells;
    return this.count > bound.standard ? overLimit(bound.key, bound.standard, this.count) : null;
  }
}
