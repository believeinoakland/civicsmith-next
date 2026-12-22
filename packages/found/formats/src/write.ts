// The XLSX writer: the smallest SpreadsheetML package every spreadsheet program opens — a content-types part, the
// package and workbook relationships, a workbook, one worksheet per sheet and a one-style stylesheet. Text is written
// inline, so no shared-strings part is needed, and members are stored with their CRC-32, which every reader accepts.
// It computes nothing: a formula cell carries the formula and the cached value it is given, and the workbook asks a
// program to calculate on opening.

import { crc32 } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { OverLimit, WriteCell, WriteRefused, WriteSteps, WriteTable, Written } from "../contract.ts";
import { cellName, GRID_COLUMNS, GRID_ROWS } from "./address.ts";
import { overLimit } from "./package.ts";
import { utf8 } from "./platform.ts";
import { XLSX_MAIN_CONTENT_TYPE, XLSX_MEDIA_TYPE } from "./registry.ts";

const NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PKG_REL = "http://schemas.openxmlformats.org/package/2006/relationships";
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NUMBER = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?$/;
// A character XML 1.0 cannot carry.
const UNWRITABLE =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/;

type Refusal = WriteRefused | OverLimit;

const refuse = (code: WriteRefused["code"], sheet: string | null, cell: string | null): WriteRefused => ({
  ok: false,
  code,
  sheet,
  cell,
});

// Markup's own characters, and a carriage return, which a reader would otherwise read back as a line feed.
const escape = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\r/g, "&#13;");

// An attribute's value: as text, with the white space a reader would otherwise read back as a space kept too.
const escapeAttr = (s: string): string => escape(s).replace(/\n/g, "&#10;").replace(/\t/g, "&#9;");

// A cell's text: an underscore that would begin SpreadsheetML's `_xHHHH_` escape is itself escaped (ECMA-376
// 22.9.2.19), so a program reads back the text given, never the character the sequence names.
const escapeCellText = (s: string): string => escape(s.replace(/_(?=x[0-9A-Fa-f]{4}_)/g, "_x005F_"));

// The bytes a stored ZIP adds to its members: a local header and a central entry for each, and the end record.
const zipOverhead = (name: Uint8Array): number => 30 + 46 + 2 * name.length;
const ZIP_END = 22;

/** A stored ZIP of `entries`, in the order given, laid into one buffer. */
function zipStored(entries: readonly (readonly [string, Uint8Array])[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = utf8(name);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true);
    parts.push(new Uint8Array(local.buffer), nameBytes, data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, data.length, true);
    cen.setUint32(24, data.length, true);
    cen.setUint16(28, nameBytes.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const cdSize = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);
  const out = new Uint8Array(offset + cdSize + 22);
  let at = 0;
  for (const p of [...parts, ...central, new Uint8Array(end.buffer)]) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** Writes tables and steps as an XLSX package, or refuses. The parts other than the sheets are made first, so the
 * workbook's byte limit is checked against the package's whole size as each row is written. */
export function writeSpreadsheet(
  tables: readonly WriteTable[],
  steps: WriteSteps | null,
): Written | WriteRefused | OverLimit {
  const sheets: WriteTable[] = [...tables];
  if (steps !== null) sheets.push({ name: steps.sheet, rows: steps.steps.map((s) => [{ text: s.name }, s.result]) });
  if (sheets.length === 0) return refuse("sheets-none", null, null);
  const sheetsBound = readBounds.sheet.sheets;
  if (sheets.length > sheetsBound.standard) return overLimit(sheetsBound.key, sheetsBound.standard, sheets.length);
  const taken = new Set<string>();
  for (const sheet of sheets) {
    const name = sheet.name;
    if (name === "" || name.length > 31 || /[[\]:*?/\\]/.test(name) || /^'|'$/.test(name))
      return refuse("sheet-name-invalid", name, null);
    if (UNWRITABLE.test(name)) return refuse("text-unwritable", name, null);
    if (taken.has(name.toLowerCase())) return refuse("sheet-name-taken", name, null);
    taken.add(name.toLowerCase());
  }
  const fixed = fixedParts(sheets);
  const budget = new Budget();
  for (const [name, data] of fixed) budget.spend(utf8(name), data.length);
  if (budget.over()) return budget.refusal();
  const written: [string, Uint8Array][] = [];
  for (const [i, sheet] of sheets.entries()) {
    const name = `xl/worksheets/sheet${i + 1}.xml`;
    budget.spend(utf8(name), 0);
    const xml = sheetXml(sheet, budget);
    if (!(xml instanceof Uint8Array)) return xml;
    written.push([name, xml]);
  }
  const bytes = zipStored([...fixed, ...written]);
  if (bytes.length > readBounds.workbook.bytes.standard) return budget.refusal(bytes.length);
  return { ok: true, bytes, mediaType: XLSX_MEDIA_TYPE };
}

/** The package's size as it is made, against the workbook's byte limit. */
class Budget {
  private total = ZIP_END;
  private readonly bound = readBounds.workbook.bytes;
  /** Counts a member's name and headers and `bytes` of its data. */
  spend(name: Uint8Array | null, bytes: number): void {
    this.total += (name === null ? 0 : zipOverhead(name)) + bytes;
  }
  over(): boolean {
    return this.total > this.bound.standard;
  }
  refusal(size = this.total): OverLimit {
    return overLimit(this.bound.key, this.bound.standard, size);
  }
}

// The parts every package holds besides its sheets: content types, relationships, the workbook and its styles.
function fixedParts(sheets: readonly WriteTable[]): [string, Uint8Array][] {
  return [
    [
      "[Content_Types].xml",
      utf8(
        `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
          `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
          `<Default Extension="xml" ContentType="application/xml"/>` +
          `<Override PartName="/xl/workbook.xml" ContentType="${XLSX_MAIN_CONTENT_TYPE}"/>` +
          `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
          sheets
            .map(
              (_s, i) =>
                `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
            )
            .join("") +
          "</Types>",
      ),
    ],
    [
      "_rels/.rels",
      utf8(
        `${HEAD}<Relationships xmlns="${PKG_REL}">` +
          `<Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      ),
    ],
    [
      "xl/workbook.xml",
      utf8(
        `${HEAD}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>` +
          sheets.map((s, i) => `<sheet name="${escapeAttr(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") +
          `</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
      ),
    ],
    [
      "xl/_rels/workbook.xml.rels",
      utf8(
        `${HEAD}<Relationships xmlns="${PKG_REL}">` +
          sheets
            .map(
              (_s, i) =>
                `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
            )
            .join("") +
          `<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
      ),
    ],
    [
      "xl/styles.xml",
      utf8(
        `${HEAD}<styleSheet xmlns="${NS}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>` +
          `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
          `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
          `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
          `<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>` +
          `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
      ),
    ],
  ];
}

// One sheet's part, every cell checked before it is written and every row counted against the budget as it is made.
function sheetXml(sheet: WriteTable, budget: Budget): Uint8Array | Refusal {
  if (sheet.rows.length > GRID_ROWS) return refuse("rows-over-grid", sheet.name, null);
  const chunks: Uint8Array[] = [];
  let length = 0;
  const put = (text: string): boolean => {
    const b = utf8(text);
    chunks.push(b);
    length += b.length;
    budget.spend(null, b.length);
    return !budget.over();
  };
  if (!put(`${HEAD}<worksheet xmlns="${NS}"><sheetData>`)) return budget.refusal();
  for (const [i, cells] of sheet.rows.entries()) {
    const r = i + 1;
    if (cells.length > GRID_COLUMNS) return overLimit(readBounds.sheet.columns.key, GRID_COLUMNS, cells.length);
    let row = "";
    for (const [j, c] of cells.entries()) {
      const ref = cellName(r, j + 1);
      const xml = cellXml(ref, c);
      if (typeof xml !== "string")
        return "code" in xml && xml.code === "over-limit" ? xml : { ...xml, sheet: sheet.name };
      row += xml;
    }
    if (row !== "" && !put(`<row r="${r}">${row}</row>`)) return budget.refusal();
  }
  if (!put("</sheetData></worksheet>")) return budget.refusal();
  const out = new Uint8Array(length);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

// A text checked: a character XML cannot carry is refused, a text over a cell's characters is over the limit.
function checked(s: string, ref: string): string | Refusal {
  const maxChars = readBounds.sheet.cell_chars.standard;
  if (UNWRITABLE.test(s)) return refuse("text-unwritable", null, ref);
  if (s.length > maxChars) return overLimit(readBounds.sheet.cell_chars.key, maxChars, s.length);
  return s;
}

// One cell's markup, or its refusal (its sheet filled in by the caller).
function cellXml(ref: string, c: WriteCell): string | Refusal {
  if (c === null) return "";
  if ("formula" in c) {
    if (c.formula === "" || c.formula.startsWith("=")) return refuse("formula-invalid", null, ref);
    const f = checked(c.formula, ref);
    if (typeof f !== "string") return f;
    const k = c.cached;
    if (k === null) return `<c r="${ref}"><f>${escape(f)}</f></c>`;
    if ("number" in k)
      return NUMBER.test(k.number)
        ? `<c r="${ref}"><f>${escape(f)}</f><v>${k.number}</v></c>`
        : refuse("number-invalid", null, ref);
    if ("boolean" in k) return `<c r="${ref}" t="b"><f>${escape(f)}</f><v>${k.boolean ? 1 : 0}</v></c>`;
    const t = checked(k.text, ref);
    return typeof t !== "string" ? t : `<c r="${ref}" t="str"><f>${escape(f)}</f><v>${escapeCellText(t)}</v></c>`;
  }
  if ("number" in c)
    return NUMBER.test(c.number) ? `<c r="${ref}"><v>${c.number}</v></c>` : refuse("number-invalid", null, ref);
  if ("boolean" in c) return `<c r="${ref}" t="b"><v>${c.boolean ? 1 : 0}</v></c>`;
  const t = checked(c.text, ref);
  return typeof t !== "string"
    ? t
    : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeCellText(t)}</t></is></c>`;
}
