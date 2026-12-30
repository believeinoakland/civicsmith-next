// A scan, and an OCR worker that reads of it what a test has it say.
import { readAgain, rereadCost } from "@civicsmith/intake-acquisition";
import { attestText, markCitable, readContent } from "@civicsmith/slice-content";
import { bytesOf, type World as W } from "@civicsmith/world";
import type { Lays } from "./support.ts";

/** A PDF of three pages, each of which shows a picture and no text; `salt` makes another file of it. */
export function scan(salt = ""): Uint8Array {
  const pixels = "0".repeat(2400);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 3 /Kids [5 0 R 6 0 R 7 0 R] >>",
    `<< /Type /XObject /Subtype /Image /Width 60 /Height 40 /ColorSpace /DeviceGray /BitsPerComponent 8 /Length ${pixels.length} >>\nstream\n${pixels}\nendstream`,
    "<< /Length 30 >>\nstream\nq 600 0 0 800 0 0 cm /Im Do Q  \nendstream",
    ...[0, 1, 2].map(
      () =>
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents 4 0 R /Resources << /XObject << /Im 3 0 R >> >> >>",
    ),
  ];
  let text = `%PDF-1.7\n%${salt}\n`;
  const offsets = objects.map((body, n) => {
    const at = text.length;
    text += `${n + 1} 0 obj\n${body}\nendobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const size = objects.length + 1;
  return bytesOf(
    `${text}xref\n0 ${size}\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${text.length}\n%%EOF\n`,
  );
}
/** An OCR worker that reads one of these lines on each page, none of one whose line is empty, until it is told others by `say`, as a later engine would
 *  read them. */
export function reader(first: readonly string[]) {
  let [lines, version] = [first, 1];
  const engine = () => ({
    ...{ name: "tesseract-wasm", version: `0.11.${version}`, model: "eng" },
    ...{ coreSha256: "a".repeat(64), modelSha256: "b".repeat(64) },
  });
  const readPage = async ({ page }: { readonly page: number }) => {
    const told = { build: "ocr-1", engine: engine(), page, digestChecked: true };
    if (lines[page] === "") return { ok: false, code: "not-legible", ...told, legibility: { words: 10, read: 0 } };
    return {
      ...{ ok: true, kind: "page", ...told },
      lines: [
        {
          text: lines[page],
          confidence: { basis: "engine", value: 0.9 },
          source: { kind: "pdf-page", page, rect: [0, 0, 100, 9], space: "image-px" },
        },
      ],
      ...{ dropped: { blank: 0, unanchored: 0 }, image: {}, legibility: { words: 10, read: 10 }, notes: [] },
    };
  };
  const say = (next: readonly string[]) => {
    lines = next;
    version++;
  };
  return { client: { readPage }, say };
}

/** A page of a scan as a piece. */
export async function onPage(w: W, document: string, page: number) {
  const place = { kind: "pdf-page", ref: `page ${page + 1}`, page };
  const { address } = await w.done("ann", markCitable, { document, place, quote: null });
  return { document, address: String(address) } as const;
}
/** The price on a scan of a signed contract, as it is laid. */
export const onScan = async (w: W, document: string) =>
  ({
    ...{ lays: "passage" as const, day: null, votes: null, shows: await onPage(w, document, 1) },
    of: { document, as: "signed_contract", marks: [await onPage(w, document, 0)], dated: null },
  }) as never as Lays;
/** Has a scan read again, each page. */
export async function anew(w: W, document: string) {
  const documents = [{ document, what: { again: "pages" as const, pages: [0, 1, 2] } }];
  const { seen } = await w.done("ann", rereadCost, { documents });
  await w.done("ann", readAgain, { documents, seen, reason: "A later engine reads better." });
  await w.settle();
}
/** Has a member check the words of a piece against the page. */
export async function checked(w: W, piece: { readonly document: string; readonly address: string }) {
  const { text } = await w.done("ann", readContent, piece as never);
  await w.done("bo", attestText, {
    ...piece,
    shown: "digest" in text ? text.digest : "",
    compared: "I read it beside the scan.",
  });
}

/** A word processor's file of these paragraphs, the last of which it hides. */
export function hiding(...paragraphs: readonly string[]): Uint8Array {
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const at = "http://schemas.openxmlformats.org";
  const main = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
  const said = paragraphs.map(
    (text, n) =>
      `<w:p><w:r>${n === paragraphs.length - 1 ? "<w:rPr><w:vanish/></w:rPr>" : ""}<w:t>${text}</w:t></w:r></w:p>`,
  );
  return stored({
    "[Content_Types].xml": `${head}<Types xmlns="${at}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${main}"/></Types>`,
    "_rels/.rels": `${head}<Relationships xmlns="${at}/package/2006/relationships"><Relationship Id="r1" Type="${at}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `${head}<w:document xmlns:w="${at}/wordprocessingml/2006/main"><w:body>${said.join("")}</w:body></w:document>`,
  });
}
/** Files in a ZIP archive, each as it is. */
function stored(files: Readonly<Record<string, string>>): Uint8Array {
  const [locals, central]: [number[], number[]] = [[], []];
  const little = (value: number, size: number) => Array.from({ length: size }, (_, n) => (value >>> (8 * n)) & 255);
  for (const [name, text] of Object.entries(files)) {
    const [named, body] = [bytesOf(name), bytesOf(text)];
    const sizes = [...little(crc32(body), 4), ...little(body.length, 4), ...little(body.length, 4)];
    const common = [...little(20, 2), ...little(0, 4), ...little(0, 2), ...little(33, 2), ...sizes];
    const lengths = [...little(named.length, 2), ...little(0, 2)];
    central.push(...little(0x02014b50, 4), ...little(20, 2), ...common, ...lengths, ...little(0, 10));
    central.push(...little(locals.length, 4), ...named);
    locals.push(...little(0x04034b50, 4), ...common, ...lengths, ...named, ...body);
  }
  const count = Object.keys(files).length;
  const end = [...little(count, 2), ...little(count, 2), ...little(central.length, 4), ...little(locals.length, 4)];
  return new Uint8Array([...locals, ...central, ...little(0x06054b50, 4), ...little(0, 4), ...end, 0, 0]);
}
function crc32(bytes: Uint8Array): number {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let n = 0; n < 8; n++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ -1) >>> 0;
}
