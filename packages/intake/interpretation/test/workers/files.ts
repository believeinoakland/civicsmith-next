// Files made by hand for the cases that read one again: a PDF of lines with links on them, and a word-processing
// document of paragraphs; and the units that `found/formats` reads of a file.
import assert from "node:assert/strict";
import { type DocumentFormat, openDocument, type Unit, type UnitsCursor } from "@civicsmith/found-formats";
import type { How } from "./pieces.ts";

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

/** A page of a PDF: its lines from the top, and the address each of some lines links to, by its number. */
export type PdfPage = { readonly lines: readonly string[]; readonly links?: Readonly<Record<number, string>> };
const TOP = 720;
const LEADING = 14;
/** Every character is half as wide as the type is high, so a line's rectangle is known. */
const TYPE = 12;
export function pdfOf(pages: readonly PdfPage[]): Uint8Array {
  const objects: string[] = [];
  const add = (body: string): number => objects.push(body);
  const stream = (body: string): number => add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  const catalog = add("");
  const tree = add("");
  const words = stream(
    "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /X def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange endcmap CMapName currentdict /CMap defineresource pop end end",
  );
  const font = add(
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 126 /Widths [${Array(95).fill(500).join(" ")}] /ToUnicode ${words} 0 R >>`,
  );
  const kids = pages.map(({ lines, links = {} }) => {
    const shown = lines.map((line) => `(${line.replace(/[()\\]/g, "\\$&")}) Tj T*`).join(" ");
    const content = stream(`BT /F1 ${TYPE} Tf ${LEADING} TL 72 ${TOP} Td ${shown} ET`);
    const annotations = Object.entries(links).map(([line, address]) => {
      const y = TOP - LEADING * Number(line);
      const right = 72 + (lines[Number(line)]?.length ?? 0) * (TYPE / 2);
      return add(
        `<< /Type /Annot /Subtype /Link /Rect [72 ${y - 2} ${right} ${y + 10}] /A << /S /URI /URI (${address}) >> >>`,
      );
    });
    return add(
      `<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${content} 0 R /Annots [${annotations.map((one) => `${one} 0 R`).join(" ")}] >>`,
    );
  });
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${tree} 0 R >>`;
  objects[tree - 1] = `<< /Type /Pages /Kids [${kids.map((one) => `${one} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  let file = "%PDF-1.7\n";
  const offsets = objects.map((body, n) => {
    const at = file.length;
    file += `${n + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const rows = offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("");
  const table = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${rows}`;
  return bytesOf(
    `${file}${table}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${file.length}\n%%EOF`,
  );
}

function crcOf(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
/** A ZIP of parts that are stored as they are. */
function zipOf(parts: Readonly<Record<string, string>>): Uint8Array {
  const out: number[] = [];
  const directory: number[] = [];
  const little = (value: number, size: number): number[] =>
    Array.from({ length: size }, (_, n) => Math.floor(value / 256 ** n) % 256);
  for (const [name, text] of Object.entries(parts)) {
    const [bytes, called] = [bytesOf(text), bytesOf(name)];
    const same = [
      ...little(20, 2),
      ...little(0, 8),
      ...little(crcOf(bytes), 4),
      ...little(bytes.length, 4),
      ...little(bytes.length, 4),
      ...little(called.length, 2),
      ...little(0, 2),
    ];
    directory.push(
      ...little(0x02014b50, 4),
      ...little(20, 2),
      ...same,
      ...little(0, 10),
      ...little(out.length, 4),
      ...called,
    );
    out.push(...little(0x04034b50, 4), ...same, ...called, ...bytes);
  }
  const count = Object.keys(parts).length;
  const end = [...little(0x06054b50, 4), ...little(0, 4), ...little(count, 2), ...little(count, 2)];
  return Uint8Array.from([
    ...out,
    ...directory,
    ...end,
    ...little(directory.length, 4),
    ...little(out.length, 4),
    0,
    0,
  ]);
}

/** A word-processing document's paragraphs, a table among them where an item is a list of rows; a text with an address is
 *  a link. */
export type Block = string | { readonly text: string; readonly address: string } | readonly (readonly string[])[];
export function docxOf(blocks: readonly Block[]): Uint8Array {
  const addresses = blocks.flatMap((block) => (typeof block === "object" && "address" in block ? [block.address] : []));
  const run = (text: string): string => `<w:r><w:t>${text}</w:t></w:r>`;
  const cell = (text: string): string => `<w:tc><w:p>${run(text)}</w:p></w:tc>`;
  const body = blocks.map((block) => {
    if (typeof block === "string") return `<w:p>${run(block)}</w:p>`;
    if ("address" in block)
      return `<w:p><w:hyperlink r:id="link${addresses.indexOf(block.address)}">${run(block.text)}</w:hyperlink></w:p>`;
    return `<w:tbl>${block.map((row) => `<w:tr>${row.map(cell).join("")}</w:tr>`).join("")}</w:tbl>`;
  });
  const word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const packaged = "http://schemas.openxmlformats.org/package/2006";
  const main = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
  const relation = (id: string, kind: string, target: string, more = ""): string =>
    `<Relationship Id="${id}" Type="${office}/${kind}" Target="${target}"${more}/>`;
  const related = (of: string): string => `<Relationships xmlns="${packaged}/relationships">${of}</Relationships>`;
  const outside = addresses.map((address, n) => relation(`link${n}`, "hyperlink", address, ' TargetMode="External"'));
  return zipOf({
    "[Content_Types].xml": `<Types xmlns="${packaged}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${main}"/></Types>`,
    "_rels/.rels": related(relation("main", "officeDocument", "word/document.xml")),
    "word/_rels/document.xml.rels": related(outside.join("")),
    "word/document.xml": `<w:document xmlns:w="${word}" xmlns:r="${office}"><w:body>${body.join("")}</w:body></w:document>`,
  });
}

/** A file's text and what it holds beside it, as they would be landed. */
export async function readingFrom(file: Uint8Array, format: DocumentFormat): Promise<Pick<How, "units" | "structure">> {
  const document = await openDocument(file, format);
  if (!document.ok) assert.fail(`the file could not be opened: ${JSON.stringify(document)}`);
  const structure = await document.structurePiece(null);
  if (!structure.ok) assert.fail(`the file's structure could not be read: ${JSON.stringify(structure)}`);
  const units: Unit[] = [];
  for (let cursor: UnitsCursor | null = null; ; ) {
    const piece = await document.units(cursor);
    if (!piece.ok) assert.fail(`the file could not be read: ${JSON.stringify(piece)}`);
    units.push(...piece.units);
    if (piece.next === null) return { units, structure };
    cursor = piece.next;
  }
}
