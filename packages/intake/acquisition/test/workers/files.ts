// Files made by hand as the programs that save them would: a PDF of pages of text and pictures, and an archive.
const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

type Box = readonly [left: number, bottom: number, right: number, top: number];
/** A page of a PDF: its lines from the top, and the address each of some lines links to, by its number; whether its font
 *  tells no character; and where it paints pictures. */
export type PdfPage = {
  readonly lines: readonly string[];
  readonly links?: Readonly<Record<number, string>>;
  readonly isUndecoded?: boolean;
  readonly pictures?: readonly Box[];
};
/** The whole of a page, which a scan of it covers. */
export const SCAN: PdfPage = { lines: [], pictures: [[0, 0, 612, 792]] };
/** What of a file is not its pages: that it is encrypted; that it doesn't say how many it has; that its pictures are ten grey pixels square, as they stand,
 *  and not only called a JPEG; how many bytes its pictures have, and how many nothing shows. */
type More = {
  readonly isEncrypted?: boolean;
  readonly isUncounted?: boolean;
  readonly isPlain?: boolean;
  readonly pictureBytes?: number;
  readonly idleBytes?: number;
};
const TOP = 720;
const LEADING = 14;
/** Every character is half as wide as the type is high, so a line's rectangle is known. */
const TYPE = 12;
export function pdfOf(pages: readonly PdfPage[], more: More = {}): Uint8Array {
  const objects: string[] = [];
  const add = (body: string): number => objects.push(body);
  const stream = (body: string): number => add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  const catalog = add("");
  const tree = add("");
  const mapOf = (range: string): string =>
    `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /X def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange ${range} endbfrange endcmap CMapName currentdict /CMap defineresource pop end end`;
  const words = stream(mapOf("<20> <7E> <0020>"));
  const none = stream(mapOf("<01> <01> <0020>"));
  const font = add(
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 126 /Widths [${Array(95).fill(500).join(" ")}] /ToUnicode ${words} 0 R >>`,
  );
  const undecoded = add(
    `<< /Type /Font /Subtype /Type1 /BaseFont /ABCDEF+Odd /FirstChar 32 /LastChar 126 /Widths [${Array(95).fill(500).join(" ")}] /ToUnicode ${none} 0 R >>`,
  );
  const data = "x".repeat(more.pictureBytes ?? (more.isPlain ? 100 : 10));
  const picture = add(
    `<< /Type /XObject /Subtype /Image /Width 10 /Height 10 /ColorSpace /DeviceGray /BitsPerComponent 8 ${more.isPlain ? "" : "/Filter /DCTDecode "}/Length ${data.length} >>\nstream\n${data}\nendstream`,
  );
  if (more.idleBytes !== undefined) stream(" ".repeat(more.idleBytes));
  const kids = pages.map(({ lines, links = {}, isUndecoded = false, pictures = [] }) => {
    const shown = lines.map((line) => `(${line.replace(/[()\\]/g, "\\$&")}) Tj T*`).join(" ");
    const painted = pictures
      .map(([x, y, right, top]) => `q ${right - x} 0 0 ${top - y} ${x} ${y} cm /P1 Do Q `)
      .join("");
    const content = stream(`${painted}BT /F1 ${TYPE} Tf ${LEADING} TL 72 ${TOP} Td ${shown} ET`);
    const annotations = Object.entries(links).map(([line, address]) => {
      const y = TOP - LEADING * Number(line);
      const right = 72 + (lines[Number(line)]?.length ?? 0) * (TYPE / 2);
      return add(
        `<< /Type /Annot /Subtype /Link /Rect [72 ${y - 2} ${right} ${y + 10}] /A << /S /URI /URI (${address}) >> >>`,
      );
    });
    return add(
      `<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${isUndecoded ? undecoded : font} 0 R >> /XObject << /P1 ${picture} 0 R >> >> /Contents ${content} 0 R /Annots [${annotations.map((one) => `${one} 0 R`).join(" ")}] >>`,
    );
  });
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${tree} 0 R >>`;
  objects[tree - 1] =
    `<< /Type /Pages /Kids [${kids.map((one) => `${one} 0 R`).join(" ")}]${more.isUncounted ? "" : ` /Count ${kids.length}`} >>`;
  let file = "%PDF-1.7\n";
  const offsets = objects.map((body, n) => {
    const at = file.length;
    file += `${n + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const rows = offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("");
  const table = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${rows}`;
  return bytesOf(
    `${file}${table}trailer\n<< ${more.isEncrypted ? "/Encrypt << /Filter /Standard /V 1 /R 2 /P -4 /O <00> /U <00> >> " : ""}/Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${file.length}\n%%EOF`,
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
export function zipOf(parts: Readonly<Record<string, string>>): Uint8Array {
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
