// ZIP archives and spreadsheet packages written in memory for the tests, compressed and checksummed by node:zlib,
// independent of the package under test. Deterministic: no clock, no randomness.
import { crc32, deflateRawSync } from "node:zlib";

export const enc = (s: string | Uint8Array): Uint8Array => (typeof s === "string" ? new TextEncoder().encode(s) : s);

/** One member: its name, its data, stored (method 0) or deflated (the default), and a declared size to state instead
 * of the true one. */
export type Member = { name: string; data: string | Uint8Array; stored?: boolean; declaredSize?: number };

/** A conforming ZIP of `members`, in order. */
export function zip(members: readonly Member[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  let length = 0;
  const put = (b: Uint8Array): void => {
    chunks.push(b);
    length += b.length;
  };
  const u16 = (v: number): void => {
    const b = new Uint8Array(2);
    new DataView(b.buffer).setUint16(0, v, true);
    put(b);
  };
  const u32 = (v: number): void => {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v >>> 0, true);
    put(b);
  };
  const recs = members.map((m) => {
    const data = enc(m.data);
    const method = m.stored ? 0 : 8;
    const comp = method === 8 ? new Uint8Array(deflateRawSync(data)) : data;
    const name = enc(m.name);
    const r = {
      name,
      method,
      crc: crc32(data) >>> 0,
      csize: comp.length,
      usize: m.declaredSize ?? data.length,
      at: length,
    };
    u32(0x04034b50);
    u16(20);
    u16(0);
    u16(method);
    u16(0);
    u16(0);
    u32(r.crc);
    u32(r.csize);
    u32(r.usize);
    u16(name.length);
    u16(0);
    put(name);
    put(comp);
    return r;
  });
  const cdAt = length;
  for (const c of recs) {
    u32(0x02014b50);
    u16(20);
    u16(20);
    u16(0);
    u16(c.method);
    u16(0);
    u16(0);
    u32(c.crc);
    u32(c.csize);
    u32(c.usize);
    u16(c.name.length);
    u16(0);
    u16(0);
    u16(0);
    u16(0);
    u32(0);
    u32(c.at);
    put(c.name);
  }
  const cdSize = length - cdAt;
  u32(0x06054b50);
  u16(0);
  u16(0);
  u16(recs.length);
  u16(recs.length);
  u32(cdSize);
  u32(cdAt);
  u16(0);
  const out = new Uint8Array(length);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

const S =
  'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PKG = "http://schemas.openxmlformats.org/package/2006/relationships";

/** A relationships part. */
export const rels = (list: readonly { id: string; type: string; target: string; external?: boolean }[]): string =>
  `<?xml version="1.0"?><Relationships xmlns="${PKG}">${list
    .map(
      (r) =>
        `<Relationship Id="${r.id}" Type="${r.type}" Target="${r.target}"${r.external ? ' TargetMode="External"' : ""}/>`,
    )
    .join("")}</Relationships>`;

/** A worksheet part holding `rows` (each a row's inner XML, keyed by its number) and anything after `sheetData`. */
export const sheet = (rows: string, before = "", after = ""): string =>
  `<?xml version="1.0"?><worksheet ${S}>${before}<sheetData>${rows}</sheetData>${after}</worksheet>`;

/** A shared-strings part. */
export const sst = (strings: readonly string[]): string =>
  `<?xml version="1.0"?><sst ${S}>${strings.map((t) => `<si><t>${t}</t></si>`).join("")}</sst>`;

/** A styles part with custom number formats and cell formats by number-format id. */
export const styles = (formats: Readonly<Record<number, string>>, xfs: readonly number[]): string =>
  `<?xml version="1.0"?><styleSheet ${S}>` +
  (Object.keys(formats).length > 0
    ? `<numFmts>${Object.entries(formats)
        .map(([id, code]) => `<numFmt numFmtId="${id}" formatCode="${code}"/>`)
        .join("")}</numFmts>`
    : "") +
  `<cellXfs count="${xfs.length}">${xfs.map((id) => `<xf numFmtId="${id}"/>`).join("")}</cellXfs></styleSheet>`;

export type XlsxSpec = {
  sheets: readonly { name: string; xml: string; state?: string; rels?: string }[];
  mainType?: string;
  workbookExtra?: string;
  workbookPr?: string;
  sharedStrings?: string;
  styles?: string;
  extra?: readonly Member[];
};

export const XLSX_MAIN = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml";

/** An XLSX package: content types, package and workbook relationships, the workbook, its sheets and extra parts. */
export function xlsx(o: XlsxSpec): Uint8Array {
  const types =
    `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="${o.mainType ?? XLSX_MAIN}"/></Types>`;
  const wb =
    `<?xml version="1.0"?><workbook ${S}>${o.workbookPr ?? ""}<sheets>` +
    o.sheets
      .map(
        (s, i) =>
          `<sheet name="${s.name}" sheetId="${i + 1}"${s.state ? ` state="${s.state}"` : ""} r:id="rId${i + 1}"/>`,
      )
      .join("") +
    `</sheets>${o.workbookExtra ?? ""}</workbook>`;
  const members: Member[] = [
    { name: "[Content_Types].xml", data: types },
    { name: "_rels/.rels", data: rels([{ id: "rId1", type: `${REL}/officeDocument`, target: "xl/workbook.xml" }]) },
    { name: "xl/workbook.xml", data: wb },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: rels(
        o.sheets.map((_s, i) => ({
          id: `rId${i + 1}`,
          type: `${REL}/worksheet`,
          target: `worksheets/sheet${i + 1}.xml`,
        })),
      ),
    },
  ];
  o.sheets.forEach((s, i) => {
    members.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: s.xml });
    if (s.rels) members.push({ name: `xl/worksheets/_rels/sheet${i + 1}.xml.rels`, data: s.rels });
  });
  if (o.sharedStrings !== undefined) members.push({ name: "xl/sharedStrings.xml", data: o.sharedStrings });
  if (o.styles !== undefined) members.push({ name: "xl/styles.xml", data: o.styles });
  return zip([...members, ...(o.extra ?? [])]);
}

export { REL };

const ODS_TYPE = "application/vnd.oasis.opendocument.spreadsheet";
const ODF_NS = [
  'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"',
  'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"',
  'xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"',
  'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"',
  'xmlns:script="urn:oasis:names:tc:opendocument:xmlns:script:1.0"',
  'xmlns:xlink="http://www.w3.org/1999/xlink"',
  'xmlns:calcext="urn:org:documentfoundation:names:experimental:calc:xmlns:calcext:1.0"',
].join(" ");

/** An ODS package whose `content.xml` holds `body` inside `office:spreadsheet`, with `styles` as its automatic styles
 * and `before` before the body; or with that part or its manifest given whole. */
export function ods(
  body: string,
  o: { styles?: string; before?: string; extra?: readonly Member[]; content?: string; manifest?: string } = {},
): Uint8Array {
  const content =
    `<?xml version="1.0" encoding="UTF-8"?><office:document-content ${ODF_NS}>` +
    `<office:automatic-styles>${o.styles ?? ""}</office:automatic-styles>${o.before ?? ""}` +
    `<office:body><office:spreadsheet>${body}</office:spreadsheet></office:body></office:document-content>`;
  const manifest =
    `<?xml version="1.0"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0">` +
    `<manifest:file-entry manifest:full-path="/" manifest:media-type="${ODS_TYPE}"/>` +
    `<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>`;
  return zip([
    { name: "mimetype", data: ODS_TYPE, stored: true },
    { name: "content.xml", data: o.content ?? content },
    { name: "META-INF/manifest.xml", data: o.manifest ?? manifest },
    ...(o.extra ?? []),
  ]);
}
