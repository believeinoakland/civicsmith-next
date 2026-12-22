// The ODS reader: `content.xml` walked once, giving each sheet's cells in order with their address accumulated through
// OpenDocument's repeats, the sheets' hidden state (on the element, or on its automatic style), hidden rows and
// columns, named ranges, linked sheets and bound script events. A value is taken from the attribute its type names,
// as written, never re-rendered and never recalculated.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DefinedName, ExternalLink, OverLimit, PartRefused, SheetState } from "../contract.ts";
import { GRID_COLUMNS, GRID_ROWS } from "./address.ts";
import { malformed, type Opened, overLimit, partText, textWithin } from "./package.ts";
import type { HiddenRun, WalkedCell } from "./sheet.ts";
import { type Attr, attr, qattr, scanXml } from "./xml.ts";

const CONTENT_PART = "content.xml";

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

// The value attribute as written: the one its declared type names, else the first one it carries, else null.
function valueOf(attrs: readonly Attr[], type: string | null): string | null {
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

const repeats = (raw: string | null): number => {
  const n = raw === null ? 1 : Number.parseInt(raw, 10);
  return Number.isInteger(n) && n > 0 ? n : 1;
};

type PendingCell = {
  column: number;
  copies: number;
  type: string | null;
  error: boolean;
  value: string | null;
  formula: string | null;
  paragraphs: string[];
  spaces: number;
};

/**
 * Walks `content.xml` within the ODS text limit, calling `onCell` with each sheet's name and each cell holding a
 * value or a formula, in sheet order and then row and column order. Each sheet counts against the repeat limit every
 * address a cell holding something is given, every space a `text:s` stands for at each of them, and each hidden row
 * run, before it is made; an empty repeat is advanced over and costs nothing.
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
  let sheetHidden: HiddenRun[] = [];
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
  let bad = false;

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
      for (let k = 0; k < c.copies && refused === null; k++) rowCells.push({ ...made, column: c.column + k });
    }
  };
  const endRow = (): void => {
    if (sheet === null) return;
    if (rowCells.length > 0) {
      spend((rowCopies - 1) * (rowCells.length + rowSpaces));
      if (rowAt + rowCopies - 1 > GRID_ROWS) bad = true;
      for (let k = 0; k < rowCopies && refused === null && !bad; k++)
        for (const c of rowCells) onCell(sheet, { ...c, row: rowAt + k });
    }
    rowAt += rowCopies - 1;
    rowCells = [];
    rowSpaces = 0;
  };

  const ok = scanXml(xml, {
    open(name, attrs) {
      if (refused !== null) return;
      if (name === "style") styleName = attr(attrs, "name");
      else if (name === "table-properties" && styleName !== null && attr(attrs, "display") === "false")
        hiddenStyles.add(styleName);
      else if (name === "table" && sheet === null) {
        const n = attr(attrs, "name") ?? "";
        const display = attr(attrs, "display");
        const style = attr(attrs, "style-name");
        const shown = display !== null ? display !== "false" : !(style !== null && hiddenStyles.has(style));
        sheets.push({ name: n, state: shown ? "visible" : "hidden" });
        if (sheets.length > readBounds.sheet.sheets.standard)
          refused = overLimit(readBounds.sheet.sheets.key, readBounds.sheet.sheets.standard, sheets.length);
        sheet = n;
        sheetHidden = [];
        hidden.set(n, sheetHidden);
        units = 0;
        columnAt = 0;
        rowAt = 0;
      } else if (name === "table-column" && sheet !== null) {
        const n = repeats(attr(attrs, "number-columns-repeated"));
        const vis = attr(attrs, "visibility");
        if ((vis === "collapse" || vis === "filter") && columnAt < GRID_COLUMNS)
          sheetHidden.push({ what: "columns", first: columnAt + 1, last: Math.min(columnAt + n, GRID_COLUMNS) });
        columnAt += n;
      } else if (name === "table-row" && sheet !== null) {
        rowAt += 1;
        rowCopies = repeats(attr(attrs, "number-rows-repeated"));
        columnAt = 0;
        const vis = attr(attrs, "visibility");
        if ((vis === "collapse" || vis === "filter") && rowAt <= GRID_ROWS) {
          spend(1);
          sheetHidden.push({ what: "rows", first: rowAt, last: Math.min(rowAt + rowCopies - 1, GRID_ROWS) });
        }
      } else if ((name === "table-cell" || name === "covered-table-cell") && sheet !== null) {
        const copies = repeats(attr(attrs, "number-columns-repeated"));
        const type = attr(attrs, "value-type");
        if (name === "table-cell")
          cell = {
            column: columnAt + 1,
            copies,
            type,
            error: qattr(attrs, "calcext:value-type") === "error",
            value: valueOf(attrs, type),
            formula: attr(attrs, "formula"),
            paragraphs: [],
            spaces: 0,
          };
        columnAt += copies;
      } else if (name === "annotation") annotation++;
      else if (cell !== null && annotation === 0) {
        if (name === "p" || name === "h") paragraph = "";
        else if (paragraph !== null && name === "s") {
          const n = repeats(attr(attrs, "c"));
          spend(n);
          cell.spaces += n;
          if (refused === null) paragraph += " ".repeat(n);
        } else if (paragraph !== null && name === "tab") paragraph += "\t";
        else if (paragraph !== null && name === "line-break") paragraph += "\n";
      } else if (name === "named-range") {
        const n = attr(attrs, "name");
        const ref = attr(attrs, "cell-range-address");
        if (n !== null && ref !== null) names.push({ name: n, sheet: null, refersTo: ref });
      } else if (name === "named-expression") {
        const n = attr(attrs, "name");
        const ex = attr(attrs, "expression");
        if (n !== null && ex !== null) names.push({ name: n, sheet: null, refersTo: ex });
      } else if (name === "table-source") {
        const href = attr(attrs, "href");
        if (href !== null) links.push({ part: CONTENT_PART, type: "table-source", target: href });
      } else if (name === "event-listener") {
        const ev = attr(attrs, "event-name");
        if (ev !== null) events.push(ev);
      }
    },
    close(name) {
      if (refused !== null) return;
      if (name === "style") styleName = null;
      else if (name === "annotation") annotation--;
      else if ((name === "p" || name === "h") && cell !== null && paragraph !== null && annotation === 0) {
        cell.paragraphs.push(paragraph);
        paragraph = null;
      } else if (name === "table-cell") endCell();
      else if (name === "table-row") endRow();
      else if (name === "table") sheet = null;
    },
    text(t) {
      if (paragraph !== null && annotation === 0) paragraph += t;
    },
  });
  if (refused !== null) return refused;
  if (!ok || bad) return malformed(CONTENT_PART);
  return { sheets, hidden, names, links, events };
}

// One cell as a walked cell: its text and kind from its declared type.
function cellOf(c: PendingCell, display: string): WalkedCell {
  const base = { row: 0, column: c.column, formula: c.formula, array: null, undetermined: null };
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
