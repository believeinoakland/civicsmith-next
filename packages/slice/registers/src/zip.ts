// The files of an archive told from its directory alone, read by ranges, however large the archive: what each is named,
// how it is packed, and where its bytes stand. Pure.

/** Reads so many bytes from an offset, fewer at the end, or `null` where they cannot be had. */
export type Ranges = (offset: number, length: number) => Promise<Uint8Array | null>;

/** One file of an archive: its name; whether it is stored as it is or deflated, `null` for any other way; its size
 *  packed and opened; and where its local header stands. */
export type Packed = {
  readonly name: string;
  readonly packed: "stored" | "deflated" | null;
  readonly bytes: number;
  readonly opens: number;
  readonly at: number;
};

const TAIL = 65_557;
const DIRECTORY_MAX = 16_777_216;

const view = (bytes: Uint8Array): DataView => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const wide = (of: DataView, at: number): number => of.getUint32(at, true) + of.getUint32(at + 4, true) * 2 ** 32;
const NAMES = new (
  globalThis as unknown as { readonly TextDecoder: new () => { decode(bytes: Uint8Array): string } }
).TextDecoder();

export const isArchive = (head: Uint8Array): boolean =>
  head[0] === 0x50 && head[1] === 0x4b && (head[2] === 3 || head[2] === 5) && (head[3] === 4 || head[3] === 6);

/** Where the directory stands and how long it is, or `null` for a file that has none that reads. */
async function directoryOf(read: Ranges, size: number): Promise<readonly [at: number, length: number] | null> {
  const from = Math.max(0, size - TAIL);
  const tail = await read(from, size - from);
  if (tail === null || tail.length < 22) return null;
  const of = view(tail);
  let end = -1;
  for (let at = tail.length - 22; at >= 0; at--)
    if (of.getUint32(at, true) === 0x06054b50) {
      end = at;
      break;
    }
  if (end === -1) return null;
  const length = of.getUint32(end + 12, true);
  const at = of.getUint32(end + 16, true);
  const isLarge = length === 0xffffffff || at === 0xffffffff || of.getUint16(end + 10, true) === 0xffff;
  if (!isLarge) return [at, length];
  if (end < 20 || of.getUint32(end - 20, true) !== 0x07064b50) return null;
  const large = await read(wide(of, end - 20 + 8), 56);
  if (large === null || large.length < 56 || view(large).getUint32(0, true) !== 0x06064b50) return null;
  return [wide(view(large), 48), wide(view(large), 40)];
}

/** The files of an archive in the order of its directory, or `null` where it does not read as one. */
export async function filesIn(read: Ranges, size: number): Promise<readonly Packed[] | null> {
  const directory = await directoryOf(read, size);
  if (directory === null || directory[1] > DIRECTORY_MAX || directory[0] + directory[1] > size) return null;
  const bytes = directory[1] === 0 ? new Uint8Array(0) : await read(directory[0], directory[1]);
  if (bytes === null || bytes.length < directory[1]) return null;
  const of = view(bytes);
  const files: Packed[] = [];
  for (let at = 0; at + 46 <= bytes.length; ) {
    if (of.getUint32(at, true) !== 0x02014b50) return null;
    const names = of.getUint16(at + 28, true);
    const more = of.getUint16(at + 30, true);
    const notes = of.getUint16(at + 32, true);
    const flags = of.getUint16(at + 8, true);
    const way = of.getUint16(at + 10, true);
    let packed = of.getUint32(at + 20, true);
    let opens = of.getUint32(at + 24, true);
    let stands = of.getUint32(at + 42, true);
    const extra = at + 46 + names;
    if (extra + more + notes > bytes.length) return null;
    for (let next = extra; next + 4 <= extra + more; ) {
      const length = of.getUint16(next + 2, true);
      if (of.getUint16(next, true) === 1) {
        let field = next + 4;
        const has = () => field + 8 <= Math.min(next + 4 + length, extra + more);
        if (opens === 0xffffffff && has()) {
          opens = wide(of, field);
          field += 8;
        }
        if (packed === 0xffffffff && has()) {
          packed = wide(of, field);
          field += 8;
        }
        if (stands === 0xffffffff && has()) stands = wide(of, field);
      }
      next += 4 + length;
    }
    const name = NAMES.decode(bytes.subarray(at + 46, extra));
    const isLocked = (flags & 1) === 1;
    if (!name.endsWith("/"))
      files.push({
        name,
        packed: isLocked ? null : way === 0 ? "stored" : way === 8 ? "deflated" : null,
        bytes: packed,
        opens,
        at: stands,
      });
    at = extra + more + notes;
  }
  return files;
}

/** Where the bytes of a file begin, past its local header, or `null` where none stands there. */
export async function bytesOf(read: Ranges, { at }: Packed): Promise<number | null> {
  const head = await read(at, 30);
  if (head === null || head.length < 30 || view(head).getUint32(0, true) !== 0x04034b50) return null;
  return at + 30 + view(head).getUint16(26, true) + view(head).getUint16(28, true);
}
