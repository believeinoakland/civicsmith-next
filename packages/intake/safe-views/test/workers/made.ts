// Files as the cases make them: a PDF, archives and a Word file, a workbook, and a picture.
import { writeSpreadsheet } from "@civicsmith/found-formats";
import { crc32 } from "@civicsmith/found-formats-container";
import { value } from "@civicsmith/world";

/** A PDF of one page, with so many bytes of a comment before its end. */
export function pdf(padding = 0): Uint8Array {
  const all = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>",
  ];
  let text = "%PDF-1.7\n";
  const places = all.map((body, at) => {
    const place = text.length;
    text += `${at + 1} 0 obj\n${body}\nendobj\n`;
    return place;
  });
  if (padding > 0) text += `%${"a".repeat(padding)}\n`;
  const table = text.length;
  text += `xref\n0 4\n0000000000 65535 f \n`;
  for (const place of places) text += `${String(place).padStart(10, "0")} 00000 n \n`;
  text += `trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`;
  return new TextEncoder().encode(text);
}

const joined = async (parts: readonly Uint8Array[]): Promise<Uint8Array> =>
  new Uint8Array(await new Blob(parts as unknown as ArrayBuffer[]).arrayBuffer());
const numbers = (...pairs: readonly (readonly [size: 2 | 4, value: number])[]): Uint8Array => {
  const bytes = new Uint8Array(pairs.reduce((sum, [size]) => sum + size, 0));
  const view = new DataView(bytes.buffer);
  let at = 0;
  for (const [size, value] of pairs) {
    if (size === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += size;
  }
  return bytes;
};

/** A ZIP of stored files. */
export async function zip(files: Readonly<Record<string, string>>): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  for (const [name, body] of Object.entries(files)) {
    const [bytes, label] = [new TextEncoder().encode(body), new TextEncoder().encode(name)];
    const common = [
      [2, 0x800],
      [2, 0],
      [2, 0],
      [2, 0x5a21],
      [4, crc32(bytes) >>> 0],
      [4, bytes.length],
      [4, bytes.length],
      [2, label.length],
      [2, 0],
    ] as const;
    directory.push(
      numbers([4, 0x02014b50], [2, 0x0314], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]),
      label,
    );
    const local = [numbers([4, 0x04034b50], [2, 20], ...common), label, bytes];
    parts.push(...local);
    at += local.reduce((sum, { length }) => sum + length, 0);
  }
  const listed = await joined(directory);
  const count = Object.keys(files).length;
  const end = numbers([4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, listed.length], [4, at], [2, 0]);
  return joined([...parts, listed, end]);
}

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
const RELS = "http://schemas.openxmlformats.org/package/2006";
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument";
const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

/** A Word file of one paragraph. */
export const docx = (words: string): Promise<Uint8Array> =>
  zip({
    "[Content_Types].xml": `<?xml version="1.0"?><Types xmlns="${RELS}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${DOCX_TYPE}"/></Types>`,
    "_rels/.rels": `<?xml version="1.0"?><Relationships xmlns="${RELS}/relationships"><Relationship Id="r1" Type="${OFFICE}" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `<?xml version="1.0"?><w:document xmlns:w="${W}"><w:body><w:p><w:r><w:t>${words}</w:t></w:r></w:p></w:body></w:document>`,
  });

/** A workbook of the sheets given. */
export function workbook(
  sheets: readonly { readonly name: string; readonly rows: readonly (readonly string[])[] }[],
): Uint8Array {
  const made = writeSpreadsheet(
    sheets.map(({ name, rows }) => ({ name, rows: rows.map((row) => row.map((text) => ({ text }))) })),
    null,
  );
  return value(made.ok ? { ok: true as const, value: made.bytes } : made);
}

const crcOf = (bytes: Uint8Array): number => {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
};

/** A grey PNG of so many pixels, with a text chunk that no picture made from its pixels has. */
export async function png(width: number, height: number, words = "a secret comment"): Promise<Uint8Array> {
  const rows = new Uint8Array((width + 1) * height).fill(0x80);
  for (let row = 0; row < height; row += 1) rows[row * (width + 1)] = 0;
  const packed = new Uint8Array(
    await new Response(new Blob([rows]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer(),
  );
  const chunk = (type: string, body: Uint8Array): Uint8Array => {
    const whole = new Uint8Array(12 + body.length);
    const view = new DataView(whole.buffer);
    view.setUint32(0, body.length);
    whole.set(new TextEncoder().encode(type), 4);
    whole.set(body, 8);
    view.setUint32(8 + body.length, crcOf(whole.subarray(4, 8 + body.length)));
    return whole;
  };
  const head = new Uint8Array(13);
  const view = new DataView(head.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  head.set([8, 0, 0, 0, 0], 8);
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("tEXt", new TextEncoder().encode(`Comment\0${words}`)),
    chunk("IDAT", packed),
    chunk("IEND", new Uint8Array()),
  ];
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
