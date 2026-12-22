// Files of every container format, and sources that serve bytes by ranges, for the tests. Deterministic.
import { enc, type Member, zip } from "./zip.ts";

/** The bytes of texts, byte lists and byte arrays, one after another. */
export const cat = (...parts: readonly (string | readonly number[] | Uint8Array)[]): Uint8Array => {
  const all = parts.map((p) => (typeof p === "string" ? enc(p) : Uint8Array.from(p)));
  const out = new Uint8Array(all.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of all) {
    out.set(b, at);
    at += b.length;
  }
  return out;
};

/** `n` bytes of a fixed sequence that is no text and does not compress. */
export function noise(n: number, seed = 7): Uint8Array {
  const b = new Uint8Array(n);
  let x = seed >>> 0;
  for (let i = 0; i < n; i++) {
    x = (Math.imul(x, 1_664_525) + 1_013_904_223) >>> 0;
    b[i] = x >>> 24;
  }
  return b;
}

/** `bytes` served by ranges, with the ranges asked for. */
export function served(bytes: Uint8Array): {
  readonly size: number;
  readonly asked: [number, number][];
  read(offset: number, length: number): Promise<Uint8Array>;
} {
  const asked: [number, number][] = [];
  return {
    size: bytes.length,
    asked,
    read: async (offset, length) => {
      asked.push([offset, length]);
      return bytes.slice(offset, offset + length);
    },
  };
}

/** `bytes` served by ranges until `lost` is set, and then not at all. */
export const losable = (bytes: Uint8Array) => ({
  size: bytes.length,
  lost: false,
  async read(offset: number, length: number): Promise<Uint8Array> {
    if (this.lost) throw new Error("lost");
    return bytes.slice(offset, offset + length);
  },
});

/** An OPC package declaring `main` for the part `part`, with extra members after it. */
export const opc = (main: string, part: string, extra: readonly Member[] = [], content = "<x/>"): Uint8Array =>
  zip([
    {
      name: "[Content_Types].xml",
      data: `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/${part}" ContentType="${main}"/></Types>`,
    },
    { name: part, data: content },
    ...extra,
  ]);

/** An OpenDocument package of this media type, with extra members after its own. */
export const odfPackage = (mimetype: string, extra: readonly Member[] = []): Uint8Array =>
  zip([
    { name: "mimetype", data: mimetype, stored: true },
    {
      name: "META-INF/manifest.xml",
      data: `<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="${mimetype}"/></manifest:manifest>`,
    },
    { name: "content.xml", data: "<office:document-content/>" },
    ...extra,
  ]);

const OOXML = "application/vnd.openxmlformats-officedocument";
const ODF = "application/vnd.oasis.opendocument";

export const DOCX_MAIN = `${OOXML}.wordprocessingml.document.main+xml`;

/** One file of each container format, with extra members. */
export const PACKAGES: Readonly<Record<string, (extra?: readonly Member[]) => Uint8Array>> = {
  docx: (extra) => opc(DOCX_MAIN, "word/document.xml", extra),
  xlsx: (extra) => opc(`${OOXML}.spreadsheetml.sheet.main+xml`, "xl/workbook.xml", extra),
  pptx: (extra) => opc(`${OOXML}.presentationml.presentation.main+xml`, "ppt/presentation.xml", extra),
  odt: (extra) => odfPackage(`${ODF}.text`, extra),
  ods: (extra) => odfPackage(`${ODF}.spreadsheet`, extra),
  odp: (extra) => odfPackage(`${ODF}.presentation`, extra),
  zip: (extra = []) => zip([{ name: "a.txt", data: "a" }, ...extra]),
};
