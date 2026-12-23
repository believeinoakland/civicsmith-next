// Photos and members' documents the cases bring in, and what is read back of a copy.
import { container } from "./made.ts";
import { bytesOf } from "./support.ts";

const crcOf = (bytes: Uint8Array): number => {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
};
const joined = (...parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const all = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};
const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const body = joined(bytesOf(type), data);
  const [size, crc] = [new Uint8Array(4), new Uint8Array(4)];
  new DataView(size.buffer).setUint32(0, data.length);
  new DataView(crc.buffer).setUint32(0, crcOf(body));
  return joined(size, body, crc);
};
const through = async (bytes: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());

/** A grey photo whose every pixel is its own column's shade, with a note its camera left. */
export async function photo(width: number, height: number, note = "taken by Ada at 37.8, -122.2") {
  const header = new Uint8Array(13);
  new DataView(header.buffer).setUint32(0, width);
  new DataView(header.buffer).setUint32(4, height);
  header[8] = 8;
  const rows = new Uint8Array((width + 1) * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) rows[y * (width + 1) + x + 1] = 100 + x;
  return joined(
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    chunk("IHDR", header),
    chunk("tEXt", bytesOf(`Comment\0${note}`)),
    chunk("IDAT", await through(rows, new CompressionStream("deflate"))),
    chunk("IEND", new Uint8Array()),
  );
}

/** The first bytes of a picture whose format is known and not covered. */
export const gif = (): Uint8Array<ArrayBuffer> =>
  joined(
    bytesOf("GIF89a"),
    Uint8Array.of(1, 0, 1, 0, 0, 0, 0, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0, 0x3b),
  );

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** A word-processing document that names its author among its properties. */
export const authored = (words: string, author: string): Uint8Array<ArrayBuffer> =>
  container({
    "[Content_Types].xml": `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    "_rels/.rels": `${XML}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${OFFICE}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${PACKAGE}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    "word/document.xml": `${XML}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${words}</w:t></w:r></w:p></w:body></w:document>`,
    "docProps/core.xml": `${XML}<cp:coreProperties xmlns:cp="${PACKAGE}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>${author}</dc:creator></cp:coreProperties>`,
  });

export const latin = (bytes: Uint8Array): string => new TextDecoder("latin1").decode(bytes);

const be16 = (value: number): readonly number[] => [value >> 8, value & 255];
const segment = (marker: number, ...body: readonly number[]) => [0xff, marker, ...be16(body.length + 2), ...body];

/** A JPEG of one grey, 128, as a camera held on its side writes it: stored lying down, and said to be turned a quarter
 *  clockwise. Every block is a difference of 0 and an end, each a code of one bit. */
export function turnedPhoto(width: number, height: number): Uint8Array<ArrayBuffer> {
  const one = [1, ...new Array<number>(15).fill(0), 0];
  const turned = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0];
  const head = [
    ...[0xff, 0xd8],
    ...segment(0xe1, ...bytesOf("Exif\0\0"), ...turned),
    ...segment(0xdb, 0, ...new Array<number>(64).fill(1)),
    ...segment(0xc0, 8, ...be16(width), ...be16(height), 1, 1, 0x11, 0),
    ...segment(0xc4, 0x00, ...one, 0x10, ...one),
    ...segment(0xda, 1, 1, 0, 0, 63, 0),
  ];
  const blocks = Math.ceil(width / 8) * Math.ceil(height / 8);
  return joined(Uint8Array.from(head), new Uint8Array(Math.ceil(blocks / 4)), Uint8Array.of(0xff, 0xd9));
}
