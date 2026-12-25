// The ODS reader: `content.xml` walked once, giving each sheet's cells in order with their address accumulated through
// OpenDocument's repeats, the sheets' hidden state (on the element, or on its automatic style), hidden rows and
// columns, named ranges, linked sheets and bound script events. A value is taken from the attribute its type names,
// as written, never re-rendered and never recalculated.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DefinedName, ExternalLink, OverLimit, PartRefused, SheetState } from "../contract.ts";
import { cellName, GRID_COLUMNS, GRID_ROWS } from "./address.ts";
import { malformed, type Opened, overLimit, partText, textWithin } from "./package.ts";
import { ArrayIndex, type HiddenRun, HiddenRuns, type WalkedCell } from "./sheet.ts";
import { type Attr, attr, qattr, scanXml } from "./xml.ts";

const CONTENT_PART = "content.xml";

// The OpenDocument namespaces whose elements the walk reads; an element of the same local name in any other namespace
// is not one of them.
const TABLE = "urn:oasis:names:tc:opendocument:xmlns:table:1.0";
const TEXT = "urn:oasis:names:tc:opendocument:xmlns:text:1.0";
const OFFICE = "urn:oasis:names:tc:opendocument:xmlns:office:1.0";
const STYLE = "urn:oasis:names:tc:opendocument:xmlns:style:1.0";
const SCRIPT = "urn:oasis:names:tc:opendocument:xmlns:script:1.0";
const PREFIXES: ReadonlyMap<string | null, string> = new Map([
  [TABLE, "table"],
  [TEXT, "text"],
  [OFFICE, "office"],
  [STYLE, "style"],
  [SCRIPT, "script"],
]);

// An element's name under the conventional prefix of its namespace, whatever prefix the file bound; "" for any other
// namespace.
const qualified = (local: string, ns: string | null): string => {
  const p = PREFIXES.get(ns);
  return p === undefined ? "" : `${p}:${local}`;
};

/** A whole ODS workbook walked: its sheets, each sheet's hidden runs, its names, links and script events. */
export type OdsWalk = {
  readonly sheets: readonly SheetState[];
  readonly hidden: ReadonlyMap<string, readonly HiddenRun[]>;
  readonly names: readonly DefinedName[];
  readonly links: readonly ExternalLink[];
  readonly events: readonly string[];
};

const VALUE_ATTR: Readonly<Record<string, string>> = {
  float: "value",
  percentage: "value",
  currency: "value",
  date: "date-value",
  time: "time-value",
  boolean: "boolean-value",
  string: "string-value",
};
const VALUE_ATTRS = ["value", "date-value", "time-value", "boolean-value", "string-value"];

/** The value attribute as written: the one its declared type names, else the first one it carries, else null. */
export function valueOf(attrs: readonly Attr[], type: string | null): string | null {
  const own = type === null ? undefined : VALUE_ATTR[type];
  if (own !== undefined) {
    const v = attr(attrs, own);
    if (v !== null) return v;
  }
  for (const a of VALUE_ATTRS) {
    const v = attr(attrs, a);
    if (v !== null) return v;
  }
  return null;
}

// The elements but a row that say what of a sheet is hidden.
const HIDING: ReadonlySet<string> = new Set([
  "table:table-column",
  "table:table-column-group",
  "table:table-row-group",
]);

// A matrix's span in rows or columns, or 0 when none is stated.
const spanOf = (raw: string | null): number => {
  const n = raw === null ? 0 : Number.parseInt(raw, 10);
  return Number.isInteger(n) && n > 0 ? n : 0;
};

/** How many times a repeated element stands, one where it does not say. */
export const repeats = (raw: string | null): number => {
  const n = raw === null ? 1 : Number.parseInt(raw, 10);
  return Number.isInteger(n) && n > 0 ? n : 1;
};

/** Tells a sheet's hidden rows and columns from its elements as they open and close, each by its name under the
 * conventional prefix: those said to be, and those in a group that is not shown. One is made for each sheet. */
export class OdsHidden {
  private readonly runs: HiddenRuns;
  private row = 0;
  private column = 0;
  // How deep the walk is in groups, and the depth of the outermost one that is not shown, 0 for none.
  private groups = 0;
  private folded = 0;
  constructor(begins: (run: HiddenRun) => void) {
    this.runs = new HiddenRuns(begins);
  }

  /** Whether the element is of rows or columns that are hidden. */
  open(name: string, attrs: readonly Attr[]): boolean {
    if (name === "table:table-row-group" || name === "table:table-column-group") {
      this.groups++;
      if (this.folded === 0 && attr(attrs, "display") === "false") this.folded = this.groups;
      return false;
    }
    const rows = name === "table:table-row";
    if (!rows && name !== "table:table-column") return false;
    const first = 1 + (rows ? this.row : this.column);
    const last = first - 1 + repeats(attr(attrs, rows ? "number-rows-repeated" : "number-columns-repeated"));
    if (rows) this.row = last;
    else this.column = last;
    const visibility = attr(attrs, "visibility");
    const most = rows ? GRID_ROWS : GRID_COLUMNS;
    if ((this.folded === 0 && visibility !== "collapse" && visibility !== "filter") || first > most) return false;
    this.runs.add(rows ? "rows" : "columns", first, Math.min(last, most));
    return true;
  }

  /** A group of rows or columns closed. */
  closeGroup(): void {
    if (this.folded === this.groups) this.folded = 0;
    if (this.groups > 0) this.groups--;
  }
}

type PendingCell = {
  column: number;
  copies: number;
  matrixRows: number;
  matrixColumns: number;
  type: string | null;
  error: boolean;
  value: string | null;
  formula: string | null;
  paragraphs: string[];
  spaces: number;
};

/**
 * Walks `content.xml` within the ODS text limit, calling `onCell` with each sheet's name and each cell holding a
 * value or a formula, in sheet order and then row and column order. The workbook counts against the repeat limit,
 * across all its sheets, every address a cell holding something is given, every space a `text:s` stands for at each of
 * them, and each hidden element of rows, before it is made; an empty repeat is advanced over and costs nothing. Elements are
 * matched by namespace and local name; a table inside a sheet, a sheet's name stated twice (read without regard to
 * case) or matrices that overlap make the part malformed. A matrix formula's range is given to each of its cells.
 */
// canon:66ax1y — What an OpenDocument reader does not open, stated
export async function walkOds(
  opened: Opened,
  onCell: (sheet: string, cell: WalkedCell) => void,
): Promise<OdsWalk | PartRefused | OverLimit> {
  const over = textWithin(opened, (n) => n === CONTENT_PART, readBounds.ods.content_xml);
  if (over !== null) return over;
  const xml = await partText(opened, CONTENT_PART);
  if (typeof xml !== "string") return xml;
  const repeatLimit = readBounds.ods.repeat_units;

  const hiddenStyles = new Set<string>();
  const sheets: SheetState[] = [];
  const hidden = new Map<string, HiddenRun[]>();
  const names: DefinedName[] = [];
  const links: ExternalLink[] = [];
  const events: string[] = [];

  let styleName: string | null = null;
  let sheet: string | null = null;
  let hides = new OdsHidden(() => {});
  let units = 0;
  let columnAt = 0;
  let rowAt = 0;
  let rowCopies = 1;
  let rowCells: WalkedCell[] = [];
  let rowSpaces = 0;
  let cell: PendingCell | null = null;
  let paragraph: string | null = null;
  let annotation = 0;
  let refused: OverLimit | null = null;
  let spreadsheet = false;
  let bad = false;
  let arrays = new ArrayIndex();
  const matrices = new Map<WalkedCell, { readonly rows: number; readonly columns: number }>();
  const taken = new Set<string>();

  const spend = (n: number): void => {
    units += n;
    if (units > repeatLimit.standard && refused === null)
      refused = overLimit(repeatLimit.key, repeatLimit.standard, units);
  };
  const endCell = (): void => {
    const c = cell;
    cell = null;
    if (c === null) return;
    const display = c.paragraphs.join("\n");
    const holds = c.value !== null || c.formula !== null || c.paragraphs.length > 0;
    if (holds && c.column + c.copies - 1 > GRID_COLUMNS && refused === null)
      refused = overLimit(readBounds.sheet.columns.key, GRID_COLUMNS, c.column + c.copies - 1);
    if (holds && refused === null) {
      spend(c.copies + c.spaces * (c.copies - 1));
      rowSpaces += c.spaces * c.copies;
      const made = cellOf(c, display);
      for (let k = 0; k < c.copies && refused === null; k++) {
        const one = { ...made, column: c.column + k };
        if (c.matrixRows > 0 && c.matrixColumns > 0)
          matrices.set(one, { rows: c.matrixRows, columns: c.matrixColumns });
        rowCells.push(one);
      }
    }
  };
  const endRow = (): void => {
    if (sheet === null) return;
    if (rowCells.length > 0) {
      spend((rowCopies - 1) * (rowCells.length + rowSpaces));
      if (rowAt + rowCopies - 1 > GRID_ROWS) bad = true;
      for (let k = 0; k < rowCopies && refused === null && !bad; k++)
        for (const c of rowCells) {
          const at = { ...c, row: rowAt + k };
          const spans = matrices.get(c);
          if (spans !== undefined && at.formula !== null) {
            const r2 = at.row + spans.rows - 1;
            const c2 = at.column + spans.columns - 1;
            const ref =
              spans.rows === 1 && spans.columns === 1
                ? cellName(at.row, at.column)
                : `${cellName(at.row, at.column)}:${cellName(r2, c2)}`;
            if (
              r2 > GRID_ROWS ||
              c2 > GRID_COLUMNS ||
              !arrays.add({ ref, formula: at.formula, r1: at.row, c1: at.column, r2, c2 })
            ) {
              bad = true;
              break;
            }
            onCell(sheet, { ...at, array: ref });
          } else if (at.formula === null) {
            const a = arrays.find(at.row, at.column);
            onCell(sheet, a === null ? at : { ...at, formula: a.formula, array: a.ref });
          } else onCell(sheet, at);
        }
    }
    rowAt += rowCopies - 1;
    rowCells = [];
    matrices.clear();
    rowSpaces = 0;
  };

  const ok = scanXml(xml, {
    open(local, attrs, _self, ns) {
      if (refused !== null || bad) return;
      const name = qualified(local, ns);
      if (name === "style:style") styleName = attr(attrs, "name");
      else if (name === "office:spreadsheet") spreadsheet = true;
      else if (name === "style:table-properties" && styleName !== null && attr(attrs, "display") === "false")
        hiddenStyles.add(styleName);
      else if (name === "table:table" && sheet !== null) bad = true;
      else if (name === "table:table") {
        const n = attr(attrs, "name") ?? "";
        if (taken.has(n.toLowerCase())) bad = true;
        taken.add(n.toLowerCase());
        const display = attr(attrs, "display");
        const style = attr(attrs, "style-name");
        const shown = display !== null ? display !== "false" : !(style !== null && hiddenStyles.has(style));
        sheets.push({ name: n, state: shown ? "visible" : "hidden" });
        if (sheets.length > readBounds.sheet.sheets.standard)
          refused = overLimit(readBounds.sheet.sheets.key, readBounds.sheet.sheets.standard, sheets.length);
        sheet = n;
        const runs: HiddenRun[] = [];
        hides = new OdsHidden((run) => runs.push(run));
        hidden.set(n, runs);
        arrays = new ArrayIndex();
        rowAt = 0;
      } else if (HIDING.has(name) && sheet !== null) hides.open(name, attrs);
      else if (name === "table:table-row" && sheet !== null) {
        rowAt += 1;
        rowCopies = repeats(attr(attrs, "number-rows-repeated"));
        columnAt = 0;
        if (hides.open(name, attrs)) spend(1);
      } else if ((name === "table:table-cell" || name === "table:covered-table-cell") && sheet !== null) {
        const copies = repeats(attr(attrs, "number-columns-repeated"));
        const type = attr(attrs, "value-type");
        // A cell that a merge covers keeps what it held, at its own place, as the document's own reading gives it.
        // canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
        cell = {
          column: columnAt + 1,
          copies,
          type,
          error: qattr(attrs, "calcext:value-type") === "error",
          value: valueOf(attrs, type),
          formula: attr(attrs, "formula"),
          matrixRows: spanOf(attr(attrs, "number-matrix-rows-spanned")),
          matrixColumns: spanOf(attr(attrs, "number-matrix-columns-spanned")),
          paragraphs: [],
          spaces: 0,
        };
        columnAt += copies;
      } else if (name === "office:annotation") annotation++;
      else if (name === "text:a") {
        const href = attr(attrs, "href");
        if (href !== null && href !== "" && !href.startsWith("#"))
          links.push({ part: CONTENT_PART, type: "a", target: href });
      } else if (cell !== null && annotation === 0) {
        if (name === "text:p" || name === "text:h") paragraph = "";
        else if (paragraph !== null && name === "text:s") {
          const n = repeats(attr(attrs, "c"));
          spend(n);
          cell.spaces += n;
          if (refused === null) paragraph += " ".repeat(n);
        } else if (paragraph !== null && name === "text:tab") paragraph += "\t";
        else if (paragraph !== null && name === "text:line-break") paragraph += "\n";
      } else if (name === "table:named-range") {
        const n = attr(attrs, "name");
        const ref = attr(attrs, "cell-range-address");
        if (n !== null && ref !== null) names.push({ name: n, sheet: null, refersTo: ref });
      } else if (name === "table:named-expression") {
        const n = attr(attrs, "name");
        const ex = attr(attrs, "expression");
        if (n !== null && ex !== null) names.push({ name: n, sheet: null, refersTo: ex });
      } else if (name === "table:table-source") {
        const href = attr(attrs, "href");
        if (href !== null) links.push({ part: CONTENT_PART, type: "table-source", target: href });
      } else if (name === "script:event-listener") {
        const ev = attr(attrs, "event-name");
        if (ev !== null) events.push(ev);
      }
    },
    close(local, ns) {
      if (refused !== null || bad) return;
      const name = qualified(local, ns);
      if (name === "style:style") styleName = null;
      else if (name === "office:annotation") annotation--;
      else if ((name === "text:p" || name === "text:h") && cell !== null && paragraph !== null && annotation === 0) {
        cell.paragraphs.push(paragraph);
        paragraph = null;
      } else if (name === "table:table-cell" || name === "table:covered-table-cell") endCell();
      else if (name === "table:table-row") endRow();
      else if (name === "table:table-row-group" || name === "table:table-column-group") hides.closeGroup();
      else if (name === "table:table") sheet = null;
    },
    text(t) {
      if (paragraph !== null && annotation === 0) paragraph += t;
    },
  });
  if (refused !== null) return refused;
  // A part with no spreadsheet in it is not a workbook's.
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (!ok || bad || !spreadsheet) return malformed(CONTENT_PART);
  return { sheets, hidden, names, links, events };
}

/** One cell as a walked cell: its text and kind from its declared type. */
export function cellOf(
  c: Pick<PendingCell, "column" | "type" | "error" | "value" | "formula">,
  display: string,
): WalkedCell {
  // Words with no type said of them are text.
  const asText = !c.error && (c.type === "string" || c.type === null);
  const base = { row: 0, column: c.column, formula: c.formula, array: null, undetermined: null, asText };
  if (c.error) return { ...base, text: display, kind: "error", stored: display };
  if (c.formula !== null && c.value === null && display === "")
    return { ...base, text: null, kind: null, stored: null, undetermined: "formula-uncached" };
  switch (c.type) {
    case "boolean": {
      const b = c.value === "true" ? "TRUE" : c.value === "false" ? "FALSE" : null;
      return b === null
        ? { ...base, text: c.value ?? display, kind: null, stored: null }
        : { ...base, text: b, kind: "boolean", stored: c.value };
    }
    case "date":
      return { ...base, text: c.value ?? display, kind: "date", stored: c.value ?? display };
    case "string":
      return { ...base, text: c.value ?? display, kind: null, stored: null };
    case null:
      return { ...base, text: c.value ?? display, kind: null, stored: null };
    default:
      return c.type in VALUE_ATTR
        ? { ...base, text: c.value ?? display, kind: null, stored: null }
        : { ...base, text: null, kind: null, stored: null, undetermined: "cell-type-unknown" };
  }
}
