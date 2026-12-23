// A ZIP archive with nothing compressed, laid out from its files' sizes and checksums before any of their bytes is
// read, so that any range of it can be made alone. The checker opens a case from such archives, and reads out of them
// only the files it asks for. Every file is under 4 GB and each archive holds few enough, so the format's plain form
// is enough.
import { utf8 } from "./platform.ts";

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

/** Takes a CRC-32 so far (0 to begin) and further bytes, and returns the CRC-32 of both. */
export function crc32(so: number, bytes: Uint8Array): number {
  let c = ~so >>> 0;
  for (const byte of bytes) c = (TABLE[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8);
  return ~c >>> 0;
}

/** Reads some bytes of a file, or fails. */
export type ReadRange = (offset: number, length: number) => Promise<Uint8Array>;
export type Zipped = {
  readonly path: string;
  readonly bytes: number;
  readonly crc: number;
  readonly read: ReadRange;
};
type Run = { readonly starts: number; readonly bytes: number; readonly read: ReadRange };

/** 1 January 1980, the first day the format can say. */
const FIXED_DATE = 0x0021;
const VERSION = 20;

/** Little-endian fields, each by its width in bytes and its value. */
function fields(...all: readonly (readonly [2 | 4, number])[]): Uint8Array {
  const bytes = new Uint8Array(all.reduce((sum, [width]) => sum + width, 0));
  const view = new DataView(bytes.buffer);
  let at = 0;
  for (const [width, value] of all) {
    if (width === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += width;
  }
  return bytes;
}
export function joined(...all: readonly Uint8Array[]): Uint8Array {
  const bytes = new Uint8Array(all.reduce((sum, one) => sum + one.length, 0));
  let at = 0;
  for (const one of all) {
    bytes.set(one, at);
    at += one.length;
  }
  return bytes;
}

/** An archive of the files given, in their order, read by ranges. */
export function archiveOf(files: readonly Zipped[]): { readonly size: number; readonly read: ReadRange } {
  const runs: Run[] = [];
  let size = 0;
  const add = (bytes: number, read: ReadRange): void => {
    if (bytes > 0) runs.push({ starts: size, bytes, read });
    size += bytes;
  };
  const give = (given: Uint8Array): void =>
    add(given.length, async (offset, length) => given.subarray(offset, offset + length));
  const central: Uint8Array[] = [];
  for (const { path, bytes, crc, read } of files) {
    const name = utf8(path);
    const starts = size;
    const shared = [
      [2, 0],
      [2, 0],
      [2, 0],
      [2, FIXED_DATE],
      [4, crc],
      [4, bytes],
      [4, bytes],
      [2, name.length],
    ] as const;
    give(joined(fields([4, 0x04034b50], [2, VERSION], ...shared, [2, 0]), name));
    add(bytes, read);
    central.push(
      joined(
        fields(
          [4, 0x02014b50],
          [2, VERSION],
          [2, VERSION],
          ...shared,
          [2, 0],
          [2, 0],
          [2, 0],
          [2, 0],
          [4, 0],
          [4, starts],
        ),
        name,
      ),
    );
  }
  const directory = joined(...central);
  const at = size;
  give(directory);
  give(
    fields(
      [4, 0x06054b50],
      [2, 0],
      [2, 0],
      [2, files.length],
      [2, files.length],
      [4, directory.length],
      [4, at],
      [2, 0],
    ),
  );
  return {
    size,
    read: async (offset, length) => {
      const end = Math.min(size, offset + length);
      const parts: Uint8Array[] = [];
      for (const run of runs) {
        const [from, to] = [Math.max(offset, run.starts), Math.min(end, run.starts + run.bytes)];
        if (from < to) parts.push(await run.read(from - run.starts, to - from));
      }
      return joined(...parts);
    },
  };
}
