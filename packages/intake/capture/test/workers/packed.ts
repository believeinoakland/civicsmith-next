// Archives for the tests, built byte by byte, so that one can also be made as no tool would make it.
import { crc32 } from "@civicsmith/found-formats-container";
import { bytesOf } from "@civicsmith/world";

/** A file of an archive; a name that ends in `/` is a folder's. */
export type Packing = {
  readonly name: string | Uint8Array;
  readonly file?: string | Uint8Array;
  /** What a ZIP's directory and header say falsely, or beside the usual. */
  readonly crc?: number;
  readonly flags?: number;
  readonly link?: boolean;
};
const bytes = (value: string | Uint8Array): Uint8Array => (typeof value === "string" ? bytesOf(value) : value);
export function joined(...parts: readonly Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}
/** Numbers as a ZIP writes them, each of two or four bytes. */
const little = (...fields: readonly (readonly [value: number, size: 2 | 4])[]): Uint8Array =>
  Uint8Array.from(fields.flatMap(([value, size]) => Array.from({ length: size }, (_, i) => (value >>> (8 * i)) & 255)));

const UTF8 = 0x800;
/** A ZIP of these files, each stored as it is. */
export function zip(...files: readonly Packing[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const { name: stated, file = "", crc, flags = 0, link = false } of files) {
    const name = bytes(stated);
    const data = bytes(file);
    const shared = little(
      [20, 2],
      [UTF8 | flags, 2],
      [0, 2],
      [0, 2],
      [0x5a21, 2],
      [crc ?? crc32(data), 4],
      [data.length, 4],
      [data.length, 4],
      [name.length, 2],
      [0, 2],
    );
    const local = joined(little([0x04034b50, 4]), shared, name, data);
    const mode = link ? 0o120777 * 65_536 : 0;
    directory.push(
      little([0x02014b50, 4], [0x0314, 2]),
      shared,
      little([0, 2], [0, 2], [0, 2], [mode, 4], [offset, 4]),
      name,
    );
    parts.push(local);
    offset += local.length;
  }
  const held = joined(...directory);
  const n = files.length;
  const end = little([0x06054b50, 4], [0, 2], [0, 2], [n, 2], [n, 2], [held.length, 4], [offset, 4], [0, 2]);
  return joined(...parts, held, end);
}

/** A TAR of these files. */
export function tar(...files: readonly Packing[]): Uint8Array {
  const blocks = files.flatMap(({ name, file = "" }) => {
    const data = bytes(file);
    const header = new Uint8Array(512);
    const put = (at: number, text: string | Uint8Array) => header.set(bytes(text), at);
    const octal = (value: number, digits: number) => `${value.toString(8).padStart(digits, "0")}\0`;
    put(0, name);
    put(100, octal(0o644, 7));
    put(108, octal(0, 7));
    put(116, octal(0, 7));
    put(124, octal(data.length, 11));
    put(136, octal(0, 11));
    put(148, "        ");
    put(156, "0");
    put(257, "ustar\u000000");
    put(
      148,
      `${octal(
        header.reduce((sum, one) => sum + one, 0),
        6,
      )} `,
    );
    return [header, data, new Uint8Array((512 - (data.length % 512)) % 512)];
  });
  return joined(...blocks, new Uint8Array(1024));
}
export const gzip = async (file: string | Uint8Array): Promise<Uint8Array> => {
  const packed = new Response(bytes(file)).body?.pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(packed as ReadableStream).arrayBuffer());
};

/** A file in a Zstandard frame that says it needs a window of 128 MiB, which its reader needs once more than 32 MiB have
 *  come out: blocks of one repeated byte are stored as that. */
export function zstdOfWideWindow(file: Uint8Array): Uint8Array {
  const most = 131_072;
  const blocks: Uint8Array[] = [];
  for (let at = 0; at < file.length; at += most) {
    const block = file.subarray(at, at + most);
    const isOne = block.every((byte) => byte === block[0]);
    const head = block.length * 8 + (isOne ? 2 : 0) + (at + most >= file.length ? 1 : 0);
    blocks.push(Uint8Array.of(head & 255, (head >>> 8) & 255, head >>> 16), isOne ? block.slice(0, 1) : block);
  }
  return joined(Uint8Array.of(0x28, 0xb5, 0x2f, 0xfd, 0x00, 0x88), ...blocks);
}
