// Files as the cases make them: PDFs with what acts in them, Word files, workbooks and a picture.
import { writeSpreadsheet } from "@civicsmith/found-formats";
import { zip } from "./archives.ts";
import { value } from "./support.ts";

/** A PDF of one page, its catalog holding what is given, its trailer too. */
export function pdf(catalog = "", { objects = [] as readonly string[], trailer = "" } = {}): Uint8Array {
  const all = [
    `<< /Type /Catalog /Pages 2 0 R ${catalog} >>`,
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>",
    ...objects,
  ];
  let text = "%PDF-1.7\n";
  const places = all.map((body, at) => {
    const place = text.length;
    text += `${at + 1} 0 obj\n${body}\nendobj\n`;
    return place;
  });
  const table = text.length;
  text += `xref\n0 ${all.length + 1}\n0000000000 65535 f \n`;
  for (const place of places) text += `${String(place).padStart(10, "0")} 00000 n \n`;
  text += `trailer\n<< /Size ${all.length + 1} /Root 1 0 R ${trailer} >>\nstartxref\n${table}\n%%EOF\n`;
  return new TextEncoder().encode(text);
}

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const RELS = "http://schemas.openxmlformats.org/package/2006/relationships";
const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

/** A Word file of one paragraph, with the parts and relationships given beside it. */
export function docx(
  relations: readonly { readonly type: string; readonly target: string; readonly external?: true }[] = [],
  parts: readonly { readonly name: string; readonly body: string | Uint8Array }[] = [],
): Uint8Array {
  const links = relations.map(
    ({ type, target, external }, at) =>
      `<Relationship Id="r${at + 1}" Type="${REL}/${type}" Target="${target}"${external ? ' TargetMode="External"' : ""}/>`,
  );
  return zip(
    {
      name: "[Content_Types].xml",
      body: `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="bin" ContentType="application/vnd.openxmlformats-officedocument.oleObject"/><Override PartName="/word/document.xml" ContentType="${DOCX_TYPE}"/></Types>`,
    },
    {
      name: "_rels/.rels",
      body: `<?xml version="1.0"?><Relationships xmlns="${RELS}"><Relationship Id="r1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
    },
    {
      name: "word/document.xml",
      body: `<?xml version="1.0"?><w:document xmlns:w="${W}"><w:body><w:p><w:r><w:t>The minutes</w:t></w:r></w:p></w:body></w:document>`,
    },
    {
      name: "word/_rels/document.xml.rels",
      body: `<?xml version="1.0"?><Relationships xmlns="${RELS}">${links.join("")}</Relationships>`,
    },
    ...parts,
  );
}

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
