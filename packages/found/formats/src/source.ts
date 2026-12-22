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

// The end records of a ZIP, as its specification writes them: the end record, and the ZIP64 record and its locator that
// stand before it where a field of the end record is all ones.
const END = 0x06054b50;
const END_BYTES = 22;
const COMMENT_MAX = 0xffff;
const LOCATOR = 0x07064b50;
const LOCATOR_BYTES = 20;
const WIDE_BYTES = 56;

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);
const wide = (v: DataView, at: number): number => Number(v.getBigUint64(at, true));

// `readContainer` takes bytes, not a source, and judges a directory by its end records: so it is given the directory
// and those records alone, the records saying that the directory starts at 0. Each entry's own offset is the file's
// and is left as it is. A directory that is over its limit, or does not stand before its records, is not read; the
// records then say it starts at 1, past what is given, and are refused as the file's own are. Everything else the
// records state is left for `readContainer` to judge.
/** The central directory of a file, read by ranges and never the whole file, or null when the source did not give its
 * bytes. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function containerOf(file: FileSource): Promise<ReturnType<typeof readContainer> | null> {
  if (file.source instanceof Uint8Array || file.size < END_BYTES) {
    const bytes = await file.read(0, file.size);
    return bytes === null ? null : readContainer(bytes);
  }
  const from = Math.max(0, file.size - END_BYTES - COMMENT_MAX);
  const tail = await file.read(from, file.size - from);
  if (tail === null) return null;
  const ends = viewOf(tail);
  let at = tail.length - END_BYTES;
  while (at >= 0 && ends.getUint32(at, true) !== END) at--;
  if (at < 0) return readContainer(tail);
  const end = tail.slice(at, at + END_BYTES);
  const endView = viewOf(end);
  endView.setUint16(20, 0, true);

  const directoryIn = async (start: number, length: number, before: number): Promise<Uint8Array | null> =>
    length <= readBounds.archive.directory.standard && start + length <= before
      ? file.read(start, length)
      : new Uint8Array(0);
  const joined = (parts: readonly Uint8Array[]): Uint8Array => {
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let to = 0;
    for (const p of parts) {
      all.set(p, to);
      to += p.length;
    }
    return all;
  };

  const ones = [8, 10].some((f) => endView.getUint16(f, true) === 0xffff);
  if (!ones && ![12, 16].some((f) => endView.getUint32(f, true) === 0xffffffff)) {
    const length = endView.getUint32(12, true);
    const start = endView.getUint32(16, true);
    const directory = await directoryIn(start, length, from + at);
    if (directory === null) return null;
    endView.setUint32(16, start + length <= from + at ? 0 : 1, true);
    return readContainer(joined([directory, end]));
  }

  const locatorAt = from + at - LOCATOR_BYTES;
  // An end record alone, a field of it all ones, is refused for the ZIP64 record it lacks.
  if (locatorAt < 0) return readContainer(end);
  const locator = (await file.read(locatorAt, LOCATOR_BYTES))?.slice();
  if (locator === undefined) return null;
  const locatorView = viewOf(locator);
  const recordAt = locatorView.getUint32(0, true) === LOCATOR ? wide(locatorView, 8) : Number.NaN;
  if (!(recordAt + WIDE_BYTES <= locatorAt)) return readContainer(end);
  const record = (await file.read(recordAt, WIDE_BYTES))?.slice();
  if (record === undefined) return null;
  const recordView = viewOf(record);
  const length = wide(recordView, 40);
  const start = wide(recordView, 48);
  const directory = await directoryIn(start, length, recordAt);
  if (directory === null) return null;
  if (Number.isSafeInteger(start)) recordView.setBigUint64(48, start + length <= recordAt ? 0n : 1n, true);
  // The record states its own length past its first 12 bytes, and must end where its locator begins.
  const fills = recordAt + 12 + wide(recordView, 4) === locatorAt;
  recordView.setBigUint64(4, fills ? BigInt(WIDE_BYTES - 12) : 0n, true);
  locatorView.setBigUint64(8, BigInt(directory.length), true);
  return readContainer(joined([directory, record, locator, end]));
}
