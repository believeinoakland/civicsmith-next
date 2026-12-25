// A ZIP archive with nothing compressed, made whole in memory, as another team's copy packs a small case.
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = (table[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8);
  return ~c >>> 0;
}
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

/** Takes files, each by its path, and returns the archive that holds them in that order. */
export function zipped(files: Iterable<readonly [path: string, bytes: Uint8Array]>): Uint8Array {
  const runs: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let size = 0;
  const add = (...given: readonly Uint8Array[]): void => {
    for (const one of given) {
      runs.push(one);
      size += one.length;
    }
  };
  for (const [path, bytes] of files) {
    const name = new TextEncoder().encode(path);
    // No flags, stored as they are, on 1 January 1980, the first day the format can say.
    const shared = [
      [2, 0],
      [2, 0],
      [2, 0],
      [2, 0x0021],
      [4, crc32(bytes)],
      [4, bytes.length],
      [4, bytes.length],
      [2, name.length],
      [2, 0],
    ] as const;
    const none = [
      [2, 0],
      [2, 0],
      [2, 0],
      [4, 0],
    ] as const;
    central.push(fields([4, 0x02014b50], [2, 20], [2, 20], ...shared, ...none, [4, size]), name);
    add(fields([4, 0x04034b50], [2, 20], ...shared), name, bytes);
  }
  const starts = size;
  add(...central);
  const count = central.length / 2;
  add(fields([4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, size - starts], [4, starts], [2, 0]));
  const whole = new Uint8Array(size);
  let at = 0;
  for (const run of runs) {
    whole.set(run, at);
    at += run.length;
  }
  return whole;
}
