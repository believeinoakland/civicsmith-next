// Archives as the cases make them: a ZIP of stored files, a TAR, and either compressed as gzip.
import { crc32 } from "@civicsmith/found-formats-container";

/** One file put in an archive; `bad` states a checksum that is not its own, `states` a size it unpacks to that is not its
 *  own, `link` where it leads. */
export type Put = {
  readonly name: string;
  readonly body?: string | Uint8Array;
  readonly bad?: true;
  readonly states?: number;
  readonly link?: string;
  readonly locked?: true;
};

const encoded = (body: string | Uint8Array): Uint8Array =>
  typeof body === "string" ? new TextEncoder().encode(body) : body;
const joined = (parts: readonly Uint8Array[]): Uint8Array => {
  const whole = new Uint8Array(parts.reduce((sum, { length }) => sum + length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
};
const numbers = (...pairs: readonly (readonly [size: 2 | 4, value: number])[]): Uint8Array => {
  const bytes = new Uint8Array(pairs.reduce((sum, [size]) => sum + size, 0));
  const view = new DataView(bytes.buffer);
  let at = 0;
  for (const [size, value] of pairs) {
    if (size === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value >>> 0, true);
    at += size;
  }
  return bytes;
};

export function zip(...files: readonly Put[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  for (const { name, body = "", bad, states, link, locked } of files) {
    const bytes = encoded(link ?? body);
    const label = encoded(name);
    const crc = (crc32(bytes) ^ (bad ? 1 : 0)) >>> 0;
    const flags = locked ? 0x801 : 0x800;
    const common = [
      [2, flags],
      [2, states === undefined ? 0 : 8],
      [2, 0],
      [2, 0x5a21],
      [4, crc],
      [4, bytes.length],
      [4, states ?? bytes.length],
      [2, label.length],
      [2, 0],
    ] as const;
    const local = joined([numbers([4, 0x04034b50], [2, 20], ...common), label, bytes]);
    const mode = link !== undefined ? 0o120777 : name.endsWith("/") ? 0o040755 : 0o100644;
    directory.push(
      joined([
        numbers([4, 0x02014b50], [2, 0x0314], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, mode * 65_536], [4, at]),
        label,
      ]),
    );
    parts.push(local);
    at += local.length;
  }
  const listed = joined(directory);
  const end = numbers(
    [4, 0x06054b50],
    [2, 0],
    [2, 0],
    [2, files.length],
    [2, files.length],
    [4, listed.length],
    [4, at],
    [2, 0],
  );
  return joined([...parts, listed, end]);
}

export function tar(...files: readonly Put[]): Uint8Array {
  const blocks: Uint8Array[] = [];
  for (const { name, body = "", link } of files) {
    const bytes = encoded(body);
    const header = new Uint8Array(512);
    const write = (text: string, offset: number) => header.set(encoded(text), offset);
    const octal = (value: number, size: number) => `${value.toString(8).padStart(size - 1, "0")}\0`;
    write(name, 0);
    write(octal(0o644, 8), 100);
    write(octal(0, 8), 108);
    write(octal(0, 8), 116);
    write(octal(bytes.length, 12), 124);
    write(octal(0, 12), 136);
    write(" ".repeat(8), 148);
    write(link === undefined ? "0" : "2", 156);
    write(link ?? "", 157);
    write("ustar\x0000", 257);
    write(
      `${header
        .reduce((sum, byte) => sum + byte, 0)
        .toString(8)
        .padStart(6, "0")}\0 `,
      148,
    );
    blocks.push(header, bytes, new Uint8Array((512 - (bytes.length % 512)) % 512));
  }
  return joined([...blocks, new Uint8Array(1024)]);
}

export const gzip = async (bytes: Uint8Array): Promise<Uint8Array> =>
  new Uint8Array(
    await new Response(
      new Blob([bytes as unknown as ArrayBuffer]).stream().pipeThrough(new CompressionStream("gzip")),
    ).arrayBuffer(),
  );
