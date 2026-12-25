// Archives made by hand for the tests.
import { crc32 } from "@civicsmith/found-formats-container";
import { bytesOf } from "./world.ts";

export const joined = (...parts: readonly Uint8Array[]): Uint8Array => {
  const whole = new Uint8Array(parts.reduce((sum, one) => sum + one.length, 0));
  let at = 0;
  for (const one of parts) {
    whole.set(one, at);
    at += one.length;
  }
  return whole;
};
const words = (...values: readonly (readonly [bytes: number, value: number])[]): Uint8Array =>
  Uint8Array.from(
    values.flatMap(([bytes, value]) => Array.from({ length: bytes }, (_, at) => (value >>> (8 * at)) & 255)),
  );

export type Member = {
  readonly name: string;
  readonly data?: Uint8Array;
  readonly encrypted?: true;
  readonly link?: true;
};
/** A ZIP whose files are stored as they are. */
export function zip(members: readonly Member[]): Uint8Array {
  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  for (const { name, data = new Uint8Array(), encrypted, link } of members) {
    const said = bytesOf(name);
    const flags = 0x800 | (encrypted === true ? 1 : 0);
    const stated = [
      [2, flags],
      [2, 0],
      [4, 0x21_0000],
      [4, crc32(data)],
      [4, data.length],
      [4, data.length],
      [2, said.length],
      [2, 0],
    ] as const;
    const file = joined(words([4, 0x04034b50], [2, 20], ...stated), said, data);
    const mode = link === true ? 0o120777 : 0o100644;
    directory.push(
      words(
        [4, 0x02014b50],
        [2, (3 << 8) | 20],
        [2, 20],
        ...stated,
        [2, 0],
        [2, 0],
        [2, 0],
        [2, 0],
        [2, mode],
        [4, at],
      ),
      said,
    );
    files.push(file);
    at += file.length;
  }
  const listed = joined(...directory);
  const n = members.length;
  const end = words([4, 0x06054b50], [2, 0], [2, 0], [2, n], [2, n], [4, listed.length], [4, at], [2, 0]);
  return joined(...files, listed, end);
}

/** How many noughts are left to end a TAR. */
const END = 128 * 1024;
/** A TAR of plain files. The bytes of one given with none, and the TAR's end, are the noughts that `zstd` ends with. */
export function tar(
  members: readonly { readonly name: string; readonly data: Uint8Array }[],
  end: Uint8Array = new Uint8Array(1024),
): Uint8Array {
  const octal = (value: number, length: number) => bytesOf(`${value.toString(8).padStart(length - 1, "0")}\0`);
  const entries = members.map(({ name, data }) => {
    const header = new Uint8Array(512);
    header.set(bytesOf(name), 0);
    header.set(octal(0o644, 8), 100);
    header.set(octal(0, 8), 108);
    header.set(octal(0, 8), 116);
    header.set(octal(data.length === 0 ? MANY_NOUGHTS - END : data.length, 12), 124);
    header.set(octal(0, 12), 136);
    header.set(bytesOf("        0"), 148);
    header.set(bytesOf("ustar\x0000"), 257);
    header.set(
      bytesOf(
        `${header
          .reduce((sum, one) => sum + one, 0)
          .toString(8)
          .padStart(6, "0")}\0 `,
      ),
      148,
    );
    return joined(header, data, new Uint8Array((512 - (data.length % 512)) % 512));
  });
  return joined(...entries, end);
}

export const gzip = async (data: Uint8Array): Promise<Uint8Array> =>
  new Uint8Array(await new Response(new Response(data).body?.pipeThrough(new CompressionStream("gzip"))).arrayBuffer());

/** Noughts, more than the main program has the memory to look back over. */
const MANY_NOUGHTS = 40 * 1024 * 1024;
/** A file compressed as Zstandard that takes 64 MiB of memory to unpack: some bytes as they are, then many noughts. */
export function zstd(data: Uint8Array): Uint8Array {
  const piece = END;
  const pieces = MANY_NOUGHTS / piece;
  const noughts = Array.from({ length: pieces }, (_, at) =>
    words([3, (piece << 3) | (1 << 1) | (at === pieces - 1 ? 1 : 0)], [1, 0]),
  );
  return joined(words([4, 0xfd2fb528], [1, 0], [1, 16 << 3], [3, data.length << 3]), data, ...noughts);
}
