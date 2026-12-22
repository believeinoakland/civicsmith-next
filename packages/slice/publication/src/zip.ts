// A ZIP archive with nothing compressed, laid out from its files' sizes and checksums before any of their bytes is
// read, so that any range of it can be made alone: an archive is far larger than a Worker's memory. Its dates are
// fixed, so the same files give the same bytes.
import { utf8 } from "./utf8.ts";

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

/** A file of the archive: its path, its size and its CRC-32. */
export type ZipFile = { readonly path: string; readonly bytes: number; readonly crc: number };

/** One run of the archive's bytes: written here, or those of one of its files. */
type Run = { readonly starts: number; readonly bytes: number } & (
  | { readonly given: Uint8Array }
  | { readonly file: number }
);
export type ZipLayout = { readonly bytes: number; readonly runs: readonly Run[] };

const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const END = 0x06054b50;
const END_64 = 0x06064b50;
const LOCATOR_64 = 0x07064b50;
/** 1 January 1980, the first day the format can say. */
const FIXED_DATE = 0x0021;
/** A size, an offset or a count at its field's largest value is said in the wider form instead. */
const WIDE = 0xffffffff;
const WIDE_COUNT = 0xffff;
/** The versions a reader needs: 2.0, or 4.5 for the wider form. */
const PLAIN = 20;
const WIDER = 45;

/** Little-endian fields, each by its width in bytes and its value. */
function fields(...all: readonly (readonly [2 | 4 | 8, number])[]): Uint8Array {
  const bytes = new Uint8Array(all.reduce((sum, [width]) => sum + width, 0));
  const view = new DataView(bytes.buffer);
  let at = 0;
  for (const [width, value] of all) {
    if (width === 2) view.setUint16(at, value, true);
    else if (width === 4) view.setUint32(at, value, true);
    else view.setBigUint64(at, BigInt(value), true);
    at += width;
  }
  return bytes;
}

const joined = (...all: readonly Uint8Array[]): Uint8Array => {
  const bytes = new Uint8Array(all.reduce((sum, one) => sum + one.length, 0));
  let at = 0;
  for (const one of all) {
    bytes.set(one, at);
    at += one.length;
  }
  return bytes;
};

export function layOut(files: readonly ZipFile[]): ZipLayout {
  const runs: Run[] = [];
  let at = 0;
  const give = (given: Uint8Array): void => {
    runs.push({ starts: at, bytes: given.length, given });
    at += given.length;
  };
  const central: Uint8Array[] = [];
  for (const [i, { path, bytes, crc }] of files.entries()) {
    const name = utf8(path);
    const starts = at;
    const wide = bytes >= WIDE;
    const size = wide ? WIDE : bytes;
    // The local header says both sizes in the wider form or neither.
    const local = wide ? fields([2, 1], [2, 16], [8, bytes], [8, bytes]) : new Uint8Array(0);
    give(
      joined(
        fields(
          [4, LOCAL],
          [2, wide ? WIDER : PLAIN],
          [2, 0],
          [2, 0],
          [2, 0],
          [2, FIXED_DATE],
          [4, crc],
          [4, size],
          [4, size],
        ),
        fields([2, name.length], [2, local.length]),
        name,
        local,
      ),
    );
    if (bytes > 0) runs.push({ starts: at, bytes, file: i });
    at += bytes;
    const far = starts >= WIDE;
    const said: (readonly [8, number])[] = [
      ...(wide
        ? ([
            [8, bytes],
            [8, bytes],
          ] as const)
        : []),
      ...(far ? ([[8, starts]] as const) : []),
    ];
    const extra = said.length === 0 ? new Uint8Array(0) : fields([2, 1], [2, 8 * said.length], ...said);
    const version = extra.length > 0 ? WIDER : PLAIN;
    central.push(
      joined(
        fields(
          [4, CENTRAL],
          [2, version],
          [2, version],
          [2, 0],
          [2, 0],
          [2, 0],
          [2, FIXED_DATE],
          [4, crc],
          [4, size],
          [4, size],
        ),
        fields([2, name.length], [2, extra.length], [2, 0], [2, 0], [2, 0], [4, 0], [4, far ? WIDE : starts]),
        name,
        extra,
      ),
    );
  }
  const directory = joined(...central);
  const starts = at;
  give(directory);
  const count = files.length;
  if (starts >= WIDE || count >= WIDE_COUNT) {
    const ends = at;
    give(
      joined(
        fields([4, END_64], [8, 44], [2, WIDER], [2, WIDER], [4, 0], [4, 0], [8, count], [8, count]),
        fields([8, directory.length], [8, starts], [4, LOCATOR_64], [4, 0], [8, ends], [4, 1]),
      ),
    );
  }
  const said = Math.min(count, WIDE_COUNT);
  give(
    fields([4, END], [2, 0], [2, 0], [2, said], [2, said], [4, directory.length], [4, Math.min(starts, WIDE)], [2, 0]),
  );
  return { bytes: at, runs };
}

/** The bytes of an archive from one offset to before another. `read` gives a range of one of its files. */
export async function zipRange(
  { runs }: ZipLayout,
  from: number,
  to: number,
  read: (file: number, offset: number, length: number) => Promise<Uint8Array>,
): Promise<Uint8Array> {
  const bytes = new Uint8Array(to - from);
  for (const run of runs) {
    if (run.starts >= to) break;
    const first = Math.max(run.starts, from);
    const length = Math.min(run.starts + run.bytes, to) - first;
    if (length <= 0) continue;
    const offset = first - run.starts;
    const part = "given" in run ? run.given.subarray(offset, offset + length) : await read(run.file, offset, length);
    if (part.length !== length) throw new Error("publication: a file is not of the size it was published with");
    bytes.set(part, first - from);
  }
  return bytes;
}
