// A captured object read by ranges from the team's file store.

/** The file store's bucket, as far as this Worker uses it: it reads and has no way to write. */
// canon:qjapzr — A fleet member holds no record and writes nothing to it
export interface CaptureBucket {
  get(
    key: string,
    options?: { readonly range: { readonly offset: number; readonly length: number } },
  ): Promise<{ readonly size: number; arrayBuffer(): Promise<ArrayBuffer> } | null>;
}

/** A capture: its size, its first bytes, and a read of any range of it. `failure` is the error a read ended in, null
 *  while none has: a reader that answers a failed read as an unreadable file would otherwise hide that the store, and
 *  not the file, was at fault. */
export interface Capture {
  readonly size: number;
  readonly head: Uint8Array;
  readonly failure: unknown;
  readRange(offset: number, length: number): Promise<Uint8Array>;
}

/** The first read: enough to tell what the capture is and to find a picture's header, and the whole of a small one. */
const HEAD_BYTES = 65_536;

/** Opens the capture at `key`, or null where there is none. */
export async function openCapture(bucket: CaptureBucket, key: string): Promise<Capture | null> {
  let first: Awaited<ReturnType<CaptureBucket["get"]>>;
  try {
    first = await bucket.get(key, { range: { offset: 0, length: HEAD_BYTES } });
  } catch (e) {
    // The store refuses a range of an object that holds nothing; asked for whole, it tells empty from absent.
    first = await bucket.get(key);
    if (first !== null && first.size !== 0) throw e;
  }
  if (first === null) return null;
  const size = first.size;
  const head = new Uint8Array(await first.arrayBuffer());
  let failure: unknown = null;
  return {
    size,
    head,
    get failure() {
      return failure;
    },
    async readRange(offset, length) {
      const end = Math.min(size, offset + length);
      if (offset >= end) return new Uint8Array(0);
      if (end <= head.length) return head.slice(offset, end);
      try {
        const part = await bucket.get(key, { range: { offset, length: end - offset } });
        if (part === null) throw new Error("the capture is no longer held");
        return new Uint8Array(await part.arrayBuffer());
      } catch (e) {
        failure = e;
        throw e;
      }
    },
  };
}
