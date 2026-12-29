// Files the cases read: PDFs of pages that show text, a picture, or both; and containers.
import { crc32 } from "@civicsmith/found-formats-container";
import { bytesOf } from "./support.ts";

export type Rect = readonly [number, number, number, number];
/** One page: its lines of text; the pictures it paints, each at its rectangle; and its links, each on its rectangle. */
export interface MadePage {
  readonly text?: readonly string[];
  readonly pictures?: readonly Rect[];
  /** How many glyphs it shows whose character nothing in the file tells. */
  readonly untold?: number;
  readonly links?: readonly { readonly rect: Rect; readonly to: string }[];
}

const joined = (parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const all = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};

const CMAP =
  "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange endcmap end end";

/** A PDF of the pages, each 600 by 800 points, with a cross-reference table that is right. */
export function pdf(pages: readonly MadePage[], salt = ""): Uint8Array<ArrayBuffer> {
  const objects: Uint8Array[] = [];
  const add = (dict: string, stream?: Uint8Array): number =>
    objects.push(
      stream === undefined
        ? bytesOf(dict)
        : joined([
            bytesOf(`${dict.slice(0, -2)} /Length ${stream.length} >>\nstream\n`),
            stream,
            bytesOf("\nendstream"),
          ]),
    );
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add("");
  const map = add("<< >>", bytesOf(CMAP));
  const font = add(
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar 126 /Widths [${"600 ".repeat(95)}] /ToUnicode ${map} 0 R >>`,
  );
  const wide = add(
    "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Wide /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /DW 600 >>",
  );
  const untoldFont = add(
    `<< /Type /Font /Subtype /Type0 /BaseFont /Wide /Encoding /Identity-H /DescendantFonts [${wide} 0 R] >>`,
  );
  const picture = add(
    "<< /Type /XObject /Subtype /Image /Width 60 /Height 40 /ColorSpace /DeviceGray /BitsPerComponent 8 >>",
    new Uint8Array(2400),
  );
  const kids = pages.map(({ text = [], pictures = [], links = [], untold = 0 }) => {
    const marks = [
      ...text.map((line, n) => `BT /F 12 Tf 40 ${740 - n * 20} Td (${line.replace(/[()\\]/g, "\\$&")}) Tj ET`),
      ...(untold === 0 ? [] : [`BT /U 12 Tf 40 300 Td <${"0207".repeat(untold)}> Tj ET`]),
      ...pictures.map(([x, y, right, top]) => `q ${right - x} 0 0 ${top - y} ${x} ${y} cm /Im Do Q`),
    ];
    const contents = add("<< >>", bytesOf(marks.join("\n") || " "));
    const annotations = links.map(({ rect, to }) =>
      add(`<< /Type /Annot /Subtype /Link /Rect [${rect.join(" ")}] /A << /S /URI /URI (${to}) >> >>`),
    );
    return add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents ${contents} 0 R /Annots [${annotations.map((n) => `${n} 0 R`).join(" ")}] /Resources << /XObject << /Im ${picture} 0 R >> /Font << /F ${font} 0 R /U ${untoldFont} 0 R >> >> >>`,
    );
  });
  objects[1] = bytesOf(`<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((n) => `${n} 0 R`).join(" ")}] >>`);
  const parts: Uint8Array[] = [bytesOf(`%PDF-1.7\n%${salt}\n`)];
  const offsets: number[] = [];
  let at = parts[0]?.length ?? 0;
  for (const [n, body] of objects.entries()) {
    offsets.push(at);
    const whole = joined([bytesOf(`${n + 1} 0 obj\n`), body, bytesOf("\nendobj\n")]);
    parts.push(whole);
    at += whole.length;
  }
  const entries = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  parts.push(
    bytesOf(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${at}\n%%EOF\n`,
    ),
  );
  return joined(parts);
}

/** A page that is only a picture. */
export const SCAN: MadePage = { pictures: [[0, 0, 600, 800]] };

/** A container of members, stored as they are. */
export function container(members: Readonly<Record<string, Uint8Array | string>>): Uint8Array<ArrayBuffer> {
  const locals: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  for (const [name, given] of Object.entries(members)) {
    const bytes = typeof given === "string" ? bytesOf(given) : given;
    const file = bytesOf(name);
    const crc = crc32(bytes);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, bytes.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, file.length, true);
    const record = new DataView(new ArrayBuffer(46));
    record.setUint32(0, 0x02014b50, true);
    record.setUint32(16, crc, true);
    record.setUint32(20, bytes.length, true);
    record.setUint32(24, bytes.length, true);
    record.setUint16(28, file.length, true);
    record.setUint32(42, at, true);
    locals.push(new Uint8Array(local.buffer), file, bytes);
    directory.push(new Uint8Array(record.buffer), file);
    at += 30 + file.length + bytes.length;
  }
  const listed = joined(directory);
  const end = new DataView(new ArrayBuffer(22));
  const count = Object.keys(members).length;
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, count, true);
  end.setUint16(10, count, true);
  end.setUint32(12, listed.length, true);
  end.setUint32(16, at, true);
  return joined([...locals, listed, new Uint8Array(end.buffer)]);
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const RELS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** A workbook of one sheet, "List", with a chart that keeps the words of its first column, but for the heading. */
export const charted = (rows: readonly (readonly string[])[]): Uint8Array<ArrayBuffer> => {
  const cell = (words: string, row: number, column: number) =>
    `<c r="${"ABC"[column]}${row + 1}" t="inlineStr"><is><t>${words}</t></is></c>`;
  const sheet = rows
    .map((row, n) => `<row r="${n + 1}">${row.map((words, at) => cell(words, n, at)).join("")}</row>`)
    .join("");
  const names = rows.slice(1).map(([name], n) => `<c:pt idx="${n}"><c:v>${name}</c:v></c:pt>`);
  const kept = `<c:strCache><c:ptCount val="${names.length}"/>${names.join("")}</c:strCache>`;
  const type = "application/vnd.openxmlformats-officedocument";
  const related = (id: string, is: string, target: string) =>
    `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="${id}" Type="${RELS}/${is}" Target="${target}"/></Relationships>`;
  return container({
    "[Content_Types].xml": `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}.spreadsheetml.worksheet+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="${type}.drawing+xml"/><Override PartName="/xl/charts/chart1.xml" ContentType="${type}.drawingml.chart+xml"/></Types>`,
    "_rels/.rels": related("rId1", "officeDocument", "xl/workbook.xml"),
    "xl/workbook.xml": `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${RELS}"><sheets><sheet name="List" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": related("rId1", "worksheet", "worksheets/sheet1.xml"),
    "xl/worksheets/sheet1.xml": `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${RELS}"><sheetData>${sheet}</sheetData><drawing r:id="rId1"/></worksheet>`,
    "xl/worksheets/_rels/sheet1.xml.rels": related("rId1", "drawing", "../drawings/drawing1.xml"),
    "xl/drawings/drawing1.xml": `${XML}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:absoluteAnchor><xdr:pos x="0" y="0"/><xdr:ext cx="9" cy="9"/><xdr:graphicFrame><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="C"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${RELS}" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:absoluteAnchor></xdr:wsDr>`,
    "xl/drawings/_rels/drawing1.xml.rels": related("rId1", "chart", "../charts/chart1.xml"),
    "xl/charts/chart1.xml": `${XML}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart><c:plotArea><c:barChart><c:ser><c:idx val="0"/><c:order val="0"/><c:cat><c:strRef><c:f>List!$A$2:$A$${rows.length}</c:f>${kept}</c:strRef></c:cat></c:ser></c:barChart></c:plotArea></c:chart></c:chartSpace>`,
  });
};

/** A workbook of sheets by their names, every one after the first hidden. */
export const sheets = (all: Readonly<Record<string, readonly (readonly string[])[]>>): Uint8Array<ArrayBuffer> => {
  const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const names = Object.keys(all);
  const related = (more: string) =>
    `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${more}</Relationships>`;
  const cell = (words: string, row: number, column: number) =>
    `<c r="${"ABCDEF"[column]}${row + 1}" t="inlineStr"><is><t>${words}</t></is></c>`;
  return container({
    "[Content_Types].xml": `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/>${names.map((_, n) => `<Override PartName="/xl/worksheets/sheet${n + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": related(`<Relationship Id="rId1" Type="${RELS}/officeDocument" Target="xl/workbook.xml"/>`),
    "xl/workbook.xml": `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${RELS}"><sheets>${names.map((name, n) => `<sheet name="${name}" sheetId="${n + 1}"${n === 0 ? "" : ' state="hidden"'} r:id="rId${n + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": related(
      names
        .map(
          (_, n) => `<Relationship Id="rId${n + 1}" Type="${RELS}/worksheet" Target="worksheets/sheet${n + 1}.xml"/>`,
        )
        .join(""),
    ),
    ...Object.fromEntries(
      Object.values(all).map((rows, n) => [
        `xl/worksheets/sheet${n + 1}.xml`,
        `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows
          .map((row, at) => `<row r="${at + 1}">${row.map((words, column) => cell(words, at, column)).join("")}</row>`)
          .join("")}</sheetData></worksheet>`,
      ]),
    ),
  });
};

/** A word-processing document of paragraphs, a table of cells, a picture among them where one is given, and a page
 *  header where one is. `written` is the markup of a paragraph given by a name in it. */
export const docx = (
  paragraphs: readonly string[],
  table: readonly (readonly string[])[] = [],
  picture: Uint8Array | null = null,
  type: "png" | "gif" = "png",
  header: string | null = null,
  written: Readonly<Record<string, string>> = {},
): Uint8Array<ArrayBuffer> => {
  const drawn =
    '<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="900000" cy="900000"/><wp:docPr id="1" name="P"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip r:embed="rId9"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  const rows = table
    .map((row) => `<w:tr>${row.map((cell) => `<w:tc><w:p><w:r><w:t>${cell}</w:t></w:r></w:p></w:tc>`).join("")}</w:tr>`)
    .join("");
  const body = [
    ...paragraphs.map((text) => `<w:p><w:r><w:t xml:space="preserve">${written[text] ?? text}</w:t></w:r></w:p>`),
    ...(table.length === 0 ? [] : [`<w:tbl>${rows}</w:tbl>`]),
    ...(picture === null ? [] : [drawn]),
    ...(header === null ? [] : ['<w:sectPr><w:headerReference w:type="default" r:id="rId8"/></w:sectPr>']),
  ].join("");
  const related = [
    ...(picture === null ? [] : [`<Relationship Id="rId9" Type="${RELS}/image" Target="media/image1.${type}"/>`]),
    ...(header === null ? [] : [`<Relationship Id="rId8" Type="${RELS}/header" Target="header1.xml"/>`]),
  ].join("");
  return container({
    "[Content_Types].xml": `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="${type}" ContentType="image/${type}"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>${header === null ? "" : '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'}</Types>`,
    "_rels/.rels": `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RELS}/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `${XML}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${RELS}"><w:body>${body}</w:body></w:document>`,
    ...(related === ""
      ? {}
      : {
          "word/_rels/document.xml.rels": `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${related}</Relationships>`,
        }),
    ...(picture === null ? {} : { [`word/media/image1.${type}`]: picture }),
    ...(header === null
      ? {}
      : {
          "word/header1.xml": `${XML}<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>${header}</w:t></w:r></w:p></w:hdr>`,
        }),
  });
};
