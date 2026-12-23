// A file read by ranges, whether its bytes are held or served. A source that fails, answers short or answers with
// what is not bytes gives null, never an exception, so every reader states `source-unreadable` in one way.

import {
  type ByteInput,
  type RangeSource,
  readContainer,
  readContainerByRanges,
  type Source,
} from "@civicsmith/found-formats-container";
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

/** The central directory of a file, read by ranges and never the whole file where it is not held, or null when the
 * source did not give its bytes. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function containerOf(file: FileSource): Promise<ReturnType<typeof readContainer> | null> {
  if (!(file.source instanceof Uint8Array)) return readContainerByRanges(file);
  const bytes = await file.read(0, file.size);
  return bytes === null ? null : readContainer(bytes);
}
