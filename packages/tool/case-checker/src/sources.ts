// Bytes read from what a caller hands over, whole or by ranges, a window at a time.

import type { RangeSource, Source, SourceUnreadableCode } from "@civicsmith/found-formats-container";
import { type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";

const WINDOW = 1 << 20;

/** A source that could not be read, thrown only inside this package and caught by whoever reads here. */
export class SourceUnread extends Error {}

const isRanges = (source: Source): source is RangeSource =>
  typeof source === "object" && source !== null && typeof (source as Partial<RangeSource>).read === "function";

/** The bytes given, or `null` for what are none. */
function bytesOf(given: unknown): Uint8Array | null {
  if (given instanceof ArrayBuffer) return new Uint8Array(given);
  if (ArrayBuffer.isView(given)) return new Uint8Array(given.buffer, given.byteOffset, given.byteLength);
  return Array.isArray(given) ? Uint8Array.from(given as readonly number[]) : null;
}

/** A source's bytes in order, or `SourceUnread`. */
export async function* chunksOf(source: Source): AsyncGenerator<Uint8Array, void, void> {
  if (!isRanges(source)) {
    const whole = bytesOf(source);
    if (whole === null) throw new SourceUnread();
    for (let at = 0; at < whole.length; at += WINDOW) yield whole.subarray(at, at + WINDOW);
    return;
  }
  const { size } = source;
  if (!Number.isSafeInteger(size) || size < 0) throw new SourceUnread();
  for (let at = 0; at < size; at += WINDOW) {
    const length = Math.min(WINDOW, size - at);
    let read: Uint8Array | null;
    try {
      read = bytesOf(await source.read(at, length));
    } catch {
      read = null;
    }
    if (read === null || read.length < length) throw new SourceUnread();
    yield read.subarray(0, length);
  }
}

/** What a run of bytes proved to be at its end, or why it could not be read there. */
export type Ended<Why extends string = string> =
  { readonly ok: true; readonly sha256: Sha256Hex; readonly bytes: number } | { readonly ok: false; readonly why: Why };

/** Bytes that come once, and what they were, which settles when they have been read to their end. */
export type Stream<Why extends string = string> = {
  readonly chunks: AsyncIterable<Uint8Array>;
  readonly done: Promise<Ended<Why>>;
};

/** Bytes read on to their end wherever they are left, even before the first is asked for: a generator closed before it
 *  is begun does nothing at all, and what waits on its end would wait for good. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function begunAnyway(
  inner: AsyncGenerator<Uint8Array, void, void>,
): AsyncIterableIterator<Uint8Array, void, void> {
  let isBegun = false;
  const begin = async (): Promise<void> => {
    if (!isBegun) await chunks.next();
  };
  const chunks: AsyncIterableIterator<Uint8Array, void, void> = {
    [Symbol.asyncIterator]: () => chunks,
    next: () => {
      isBegun = true;
      return inner.next();
    },
    return: async () => {
      await begin();
      return inner.return();
    },
    throw: async (error: unknown) => {
      await begin();
      return inner.throw(error);
    },
  };
  return chunks;
}

/** A source as a stream. One left early is read on to its end unyielded, so what it was is still told. */
export function streamOf(source: Source): Stream<SourceUnreadableCode> {
  let settle: (ended: Ended<SourceUnreadableCode>) => void = () => {};
  const done = new Promise<Ended<SourceUnreadableCode>>((resolve) => {
    settle = resolve;
  });
  async function* read(): AsyncGenerator<Uint8Array, void, void> {
    const inner = chunksOf(source);
    const hash = startSha256();
    let bytes = 0;
    let failed = false;
    const next = async (): Promise<Uint8Array | null> => {
      try {
        const step = await inner.next();
        if (step.done === true) return null;
        hash.update(step.value);
        bytes += step.value.length;
        return step.value;
      } catch (error) {
        if (!(error instanceof SourceUnread)) throw error;
        failed = true;
        return null;
      }
    };
    try {
      for (let chunk = await next(); chunk !== null; chunk = await next()) yield chunk;
    } finally {
      while ((await next()) !== null);
      settle(failed ? { ok: false, why: "source-unreadable" } : { ok: true, sha256: hash.digest(), bytes });
    }
  }
  return { chunks: begunAnyway(read()), done };
}

/** Reads a stream to its end, keeping its bytes for as long as they are no more than `most`; `bytes` is `null` where
 *  there were more. */
export async function collect<Done>(
  stream: { readonly chunks: AsyncIterable<Uint8Array>; readonly done: Promise<Done> },
  most: number,
): Promise<{ readonly bytes: Uint8Array | null; readonly done: Done }> {
  let kept: Uint8Array[] = [];
  let length = 0;
  for await (const chunk of stream.chunks) {
    length += chunk.length;
    // A chunk may be a window on a buffer its reader fills again.
    if (length <= most) kept.push(chunk.slice());
    else kept = [];
  }
  const done = await stream.done;
  if (length > most) return { bytes: null, done };
  const bytes = new Uint8Array(length);
  let at = 0;
  for (const chunk of kept) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  return { bytes, done };
}
