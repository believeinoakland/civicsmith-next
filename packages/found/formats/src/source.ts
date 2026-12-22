// A file read by ranges, whether its bytes are held or served. A source that fails, answers short or answers with
// what is not bytes gives null, never an exception, so every reader states `source-unreadable` in one way.

import { type ByteInput, type RangeSource, readContainer, type Source } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefused } from "../contract.ts";

/** A file's size and its bytes at an offset, `null` when the source did not give them. A range past the end is cut at
 * the end. `source` is the same file for the container reader. */
export interface FileSource {
  readonly size: number;
  readonly source: Source;
  read(offset: number, length: number): Promise<Uint8Array | null>;
}

/** The refusal of a source that did not give its bytes. */
export const sourceUnreadable: DocumentRefused = Object.freeze({ ok: false, code: "source-unreadable", detail: null });

const isRange = (x: unknown): x is RangeSource =>
  typeof x === "object" &&
  x !== null &&
  !ArrayBuffer.isView(x) &&
  !(x instanceof ArrayBuffer) &&
  "read" in x &&
  typeof x.read === "function";

function bytesOf(x: unknown): Uint8Array | null {
  if (x instanceof Uint8Array) return x;
  if (ArrayBuffer.isView(x)) return new Uint8Array(x.buffer, x.byteOffset, x.byteLength);
  if (x instanceof ArrayBuffer) return new Uint8Array(x);
  return Array.isArray(x) ? Uint8Array.from(x as readonly number[]) : null;
}

/** The file a source is, or null for a range source that states no size. What is neither is no bytes at all, as the
 * container reader takes it. */
export function fileOf(source: Source): FileSource | null {
  if (!isRange(source)) {
    const bytes = bytesOf(source as ByteInput) ?? new Uint8Array(0);
    return { size: bytes.length, source: bytes, read: async (at, length) => bytes.subarray(at, at + length) };
  }
  const size = source.size;
  if (!Number.isSafeInteger(size) || size < 0) return null;
  return {
    size,
    source: { size, read: (at, length) => source.read(at, length) },
    async read(at, length) {
      const want = Math.min(length, size - at);
      if (want <= 0) return new Uint8Array(0);
      try {
        const got = bytesOf(await source.read(at, want));
        return got === null || got.length < want ? null : got.subarray(0, want);
      } catch {
        return null;
      }
    },
  };
}

const EOCD_BYTES = 22;
const COMMENT_MAX = 0xffff;

// `readContainer` takes bytes, not a source, and judges a directory by its end record: so it is given the directory
// and that record alone, the record saying the directory starts at 0. Each entry's own offset is the file's and is
// left as it is. Any file this does not fit (a ZIP64 end record, a directory out of place) is read whole, within its
// published limit, and judged as it stands; a directory over its limit is refused from the end record, unread.
/** The central directory of a file, read by ranges, or null when the source did not give its bytes. */
export async function containerOf(file: FileSource): Promise<ReturnType<typeof readContainer> | null> {
  const whole = async () => {
    const bytes = await file.read(0, file.size);
    return bytes === null ? null : readContainer(bytes);
  };
  if (file.source instanceof Uint8Array || file.size < EOCD_BYTES) return whole();
  const from = Math.max(0, file.size - EOCD_BYTES - COMMENT_MAX);
  const tail = await file.read(from, file.size - from);
  if (tail === null) return null;
  const view = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  let end = tail.length - EOCD_BYTES;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return whole();
  const count = view.getUint16(end + 10, true);
  const length = view.getUint32(end + 12, true);
  const at = view.getUint32(end + 16, true);
  if (count === 0xffff || length === 0xffffffff || at === 0xffffffff || at + length > from + end) return whole();
  let directory: Uint8Array | null = new Uint8Array(0);
  if (length <= readBounds.archive.directory.standard) directory = await file.read(at, length);
  if (directory === null) return null;
  const alone = new Uint8Array(directory.length + EOCD_BYTES);
  alone.set(directory);
  alone.set(tail.subarray(end, end + EOCD_BYTES), directory.length);
  const record = new DataView(alone.buffer, directory.length);
  record.setUint32(16, 0, true);
  record.setUint16(20, 0, true);
  return readContainer(alone);
}
