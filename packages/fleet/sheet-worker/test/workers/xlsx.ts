// Builds small XLSX workbooks part by part, so that each case's workbook, sound or broken, is read where it is used.

import { crc32, deflateRawSync } from "node:zlib";

const encoder = new TextEncoder();
const SPREADSHEET = "application/vnd.openxmlformats-officedocument.spreadsheetml";
const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const RELATIONSHIPS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006/relationships";
const TYPES = "http://schemas.openxmlformats.org/package/2006/content-types";

type Parts = Readonly<Record<string, string | Uint8Array>>;

/** A ZIP of `parts`, deflated; a part named in `damaged` states a checksum its bytes do not have. */
export function zip(parts: Parts, damaged: string | null = null): Uint8Array<ArrayBuffer> {
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(parts)) {
    const data = typeof content === "string" ? encoder.encode(content) : content;
    const nameBytes = encoder.encode(name);
    const body = new Uint8Array(deflateRawSync(data));
    const crc = (crc32(data) ^ (name === damaged ? 1 : 0)) >>> 0;
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true);
    head.setUint16(8, 8, true);
    head.setUint32(14, crc, true);
    head.setUint32(18, body.length, true);
    head.setUint32(22, data.length, true);
    head.setUint16(26, nameBytes.length, true);
    local.push(new Uint8Array(head.buffer), nameBytes, body);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(10, 8, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, body.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, nameBytes.length, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), nameBytes);
    offset += 30 + nameBytes.length + body.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, central.length / 2, true);
  end.setUint16(10, central.length / 2, true);
  end.setUint32(
    12,
    central.reduce((n, one) => n + one.length, 0),
    true,
  );
  end.setUint32(16, offset, true);
  const all = [...local, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, one) => n + one.length, 0));
  let at = 0;
  for (const one of all) {
    out.set(one, at);
    at += one.length;
  }
  return out;
}

const escaped = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A cell by its address: a constant, or a formula written with its leading `=`; an array formula is its range and
 *  formula. */
export type Cells = Readonly<Record<string, number | string | { readonly array: string; readonly formula: string }>>;

function cellXml(address: string, cell: Cells[string]): string {
  if (typeof cell === "number") return `<c r="${address}"><v>${cell}</v></c>`;
  if (typeof cell === "object")
    return `<c r="${address}"><f t="array" ref="${cell.array}">${escaped(cell.formula.slice(1))}</f><v>0</v></c>`;
  if (cell.startsWith("=")) return `<c r="${address}"><f>${escaped(cell.slice(1))}</f><v>0</v></c>`;
  return `<c r="${address}" t="inlineStr"><is><t>${escaped(cell)}</t></is></c>`;
}

const rowOf = (address: string): number => Number(address.replace(/^[A-Z]+/, ""));

/** A worksheet part holding `rows`, as written. */
export const worksheet = (rows: string): string =>
  `<worksheet xmlns="${MAIN}"><sheetData>${rows}</sheetData></worksheet>`;

/** What a workbook may have beside its sheets: names it defines, a macro project, its settings (dates from 1904,
 *  precision as displayed), its sheets' content type given by a default and not one by one, parts added or replaced, the
 *  content types of those added, and a part whose checksum is wrong. */
export type Extras = {
  readonly names?: Readonly<Record<string, string>>;
  readonly macros?: boolean;
  readonly date1904?: boolean;
  readonly asDisplayed?: boolean;
  readonly typedByDefault?: boolean;
  readonly parts?: Parts;
  readonly types?: Readonly<Record<string, string>>;
  readonly damaged?: string;
};

/** A workbook of these sheets, in order. */
export function workbook(sheets: Readonly<Record<string, Cells>>, extras: Extras = {}): Uint8Array<ArrayBuffer> {
  const names = Object.keys(sheets);
  const { macros = false, date1904 = false, asDisplayed = false, typedByDefault = false } = extras;
  const types = {
    "xl/workbook.xml": macros
      ? "application/vnd.ms-excel.sheet.macroEnabled.main+xml"
      : `${SPREADSHEET}.sheet.main+xml`,
    "xl/styles.xml": `${SPREADSHEET}.styles+xml`,
    ...(typedByDefault
      ? {}
      : Object.fromEntries(names.map((_, i) => [`xl/worksheets/sheet${i + 1}.xml`, `${SPREADSHEET}.worksheet+xml`]))),
    ...(macros ? { "xl/vbaProject.bin": "application/vnd.ms-office.vbaProject" } : {}),
    ...extras.types,
  };
  const relationship = (n: number, type: string, target: string) =>
    `<Relationship Id="rId${n}" Type="${RELATIONSHIPS}/${type}" Target="${target}"/>`;
  const defined = Object.entries(extras.names ?? {})
    .map(([name, refersTo]) => `<definedName name="${name}">${escaped(refersTo)}</definedName>`)
    .join("");
  const parts: Record<string, string | Uint8Array> = {
    "[Content_Types].xml":
      `<Types xmlns="${TYPES}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      (typedByDefault ? `<Default Extension="xml" ContentType="${SPREADSHEET}.worksheet+xml"/>` : "") +
      `${Object.entries(types)
        .map(([part, type]) => `<Override PartName="/${part}" ContentType="${type}"/>`)
        .join("")}</Types>`,
    "_rels/.rels": `<Relationships xmlns="${PACKAGE}">${relationship(1, "officeDocument", "xl/workbook.xml")}</Relationships>`,
    "xl/workbook.xml":
      `<workbook xmlns="${MAIN}" xmlns:r="${RELATIONSHIPS}">${date1904 ? '<workbookPr date1904="1"/>' : ""}<sheets>` +
      names.map((name, i) => `<sheet name="${escaped(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") +
      `</sheets>${defined === "" ? "" : `<definedNames>${defined}</definedNames>`}` +
      `${asDisplayed ? '<calcPr fullPrecision="0"/>' : ""}</workbook>`,
    "xl/_rels/workbook.xml.rels":
      `<Relationships xmlns="${PACKAGE}">` +
      names.map((_, i) => relationship(i + 1, "worksheet", `worksheets/sheet${i + 1}.xml`)).join("") +
      `${relationship(names.length + 1, "styles", "styles.xml")}</Relationships>`,
    "xl/styles.xml":
      `<styleSheet xmlns="${MAIN}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>` +
      `<fills count="1"><fill><patternFill patternType="none"/></fill></fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>` +
      `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
  Object.values(sheets).forEach((cells, i) => {
    const rows = new Map<number, string>();
    for (const [address, cell] of Object.entries(cells))
      rows.set(rowOf(address), (rows.get(rowOf(address)) ?? "") + cellXml(address, cell));
    parts[`xl/worksheets/sheet${i + 1}.xml`] = worksheet(
      [...rows]
        .sort(([a], [b]) => a - b)
        .map(([row, xml]) => `<row r="${row}">${xml}</row>`)
        .join(""),
    );
  });
  if (macros) parts["xl/vbaProject.bin"] = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]);
  return zip({ ...parts, ...extras.parts }, extras.damaged);
}
