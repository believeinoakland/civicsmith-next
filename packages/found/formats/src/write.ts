// The XLSX writer: the smallest SpreadsheetML package every spreadsheet program opens — a content-types part, the
// package and workbook relationships, a workbook, one worksheet per sheet and a one-style stylesheet. Text is written
// inline, so no shared-strings part is needed, and members are stored with their CRC-32, which every reader accepts.
// It computes nothing: a formula cell carries the formula and the cached value it is given, and the workbook asks a
// program to calculate on opening.

import { crc32 } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { OverLimit, WriteCell, WriteRefused, WriteSteps, WriteTable, WriteValue, Written } from "../contract.ts";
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

// Thrown inside the writer only, to leave the walk of sheets and cells at the first refusal; caught at its top.
class Refusal {
  readonly answer: WriteRefused | OverLimit;
  constructor(answer: WriteRefused | OverLimit) {
    this.answer = answer;
  }
}

const escape = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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

/** Writes tables and steps as an XLSX package, or refuses. */
export function writeSpreadsheet(
  tables: readonly WriteTable[],
  steps: WriteSteps | null,
): Written | WriteRefused | OverLimit {
  const sheets: WriteTable[] = [...tables];
  if (steps !== null) sheets.push({ name: steps.sheet, rows: steps.steps.map((s) => [{ text: s.name }, s.result]) });
  const sheetsBound = readBounds.sheet.sheets;
  if (sheets.length > sheetsBound.standard) return overLimit(sheetsBound.key, sheetsBound.standard, sheets.length);
  const bytesBound = readBounds.workbook.bytes;
  const taken = new Set<string>();
  const written: Uint8Array[] = [];
  let total = 0;
  try {
    for (const sheet of sheets) {
      const refused = (code: WriteRefused["code"], cell: string | null): never => {
        throw new Refusal({ ok: false, code, sheet: sheet.name, cell });
      };
      if (sheet.name === "" || sheet.name.length > 31 || /[[\]:*?/\\]/.test(sheet.name) || /^'|'$/.test(sheet.name))
        refused("sheet-name-invalid", null);
      if (UNWRITABLE.test(sheet.name)) refused("text-unwritable", null);
      if (taken.has(sheet.name.toLowerCase())) refused("sheet-name-taken", null);
      taken.add(sheet.name.toLowerCase());
      const xml = sheetXml(sheet, refused);
      total += xml.length;
      if (total > bytesBound.standard) throw new Refusal(overLimit(bytesBound.key, bytesBound.standard, total));
      written.push(xml);
    }
  } catch (e) {
    if (e instanceof Refusal) return e.answer;
    throw e;
  }
  const entries: [string, Uint8Array][] = [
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
          sheets.map((s, i) => `<sheet name="${escape(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") +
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
    ...written.map((xml, i): [string, Uint8Array] => [`xl/worksheets/sheet${i + 1}.xml`, xml]),
  ];
  return { ok: true, bytes: zipStored(entries), mediaType: XLSX_MEDIA_TYPE };
}

// One sheet's part, every cell checked before it is written.
function sheetXml(sheet: WriteTable, refused: (code: WriteRefused["code"], cell: string | null) => never): Uint8Array {
  const cellsBound = readBounds.sheet.cell_chars.standard;
  if (sheet.rows.length > GRID_ROWS) refused("rows-over-grid", null);
  const out: string[] = [`${HEAD}<worksheet xmlns="${NS}"><sheetData>`];
  for (const [i, cells] of sheet.rows.entries()) {
    const r = i + 1;
    if (cells.length > GRID_COLUMNS)
      throw new Refusal(overLimit(readBounds.sheet.columns.key, GRID_COLUMNS, cells.length));
    let row = "";
    for (const [j, c] of cells.entries()) {
      const ref = cellName(r, j + 1);
      row += cellXml(ref, c, (code) => refused(code, ref), cellsBound);
    }
    if (row !== "") out.push(`<row r="${r}">${row}</row>`);
  }
  out.push("</sheetData></worksheet>");
  return utf8(out.join(""));
}

function cellXml(ref: string, c: WriteCell, refused: (code: WriteRefused["code"]) => never, maxChars: number): string {
  if (c === null) return "";
  const checkText = (s: string): string => {
    if (UNWRITABLE.test(s)) refused("text-unwritable");
    if (s.length > maxChars) throw new Refusal(overLimit(readBounds.sheet.cell_chars.key, maxChars, s.length));
    return escape(s);
  };
  if ("formula" in c) {
    if (c.formula === "" || c.formula.startsWith("=")) refused("formula-invalid");
    const f = checkText(c.formula);
    const k = c.cached;
    if (k === null) return `<c r="${ref}"><f>${f}</f></c>`;
    if ("number" in k) return `<c r="${ref}"><f>${f}</f><v>${numberText(k.number, refused)}</v></c>`;
    if ("boolean" in k) return `<c r="${ref}" t="b"><f>${f}</f><v>${k.boolean ? 1 : 0}</v></c>`;
    return `<c r="${ref}" t="str"><f>${f}</f><v>${checkText(k.text)}</v></c>`;
  }
  return valueXml(ref, c, refused, checkText);
}

function valueXml(
  ref: string,
  v: WriteValue,
  refused: (code: WriteRefused["code"]) => never,
  checkText: (s: string) => string,
): string {
  if ("number" in v) return `<c r="${ref}"><v>${numberText(v.number, refused)}</v></c>`;
  if ("boolean" in v) return `<c r="${ref}" t="b"><v>${v.boolean ? 1 : 0}</v></c>`;
  return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${checkText(v.text)}</t></is></c>`;
}

function numberText(n: string, refused: (code: WriteRefused["code"]) => never): string {
  if (!NUMBER.test(n)) refused("number-invalid");
  return n;
}
