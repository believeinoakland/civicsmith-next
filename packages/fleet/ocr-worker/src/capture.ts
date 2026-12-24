// A captured object read by ranges from the team's file store.

/** The file store's bucket, as far as this Worker uses it: it reads and has no way to write. */
// canon:qjapzr — A fleet member holds no record and writes nothing to it
export interface CaptureBucket {
  get(
    key: string,
    options?: { readonly range: { readonly offset: number; readonly length: number } },
  ): Promise<{
    readonly size: number;
    /** The digests the store keeps of the whole file: its SHA-256 where the file was put whole with one. */
    readonly checksums?: { readonly sha256?: ArrayBuffer };
    arrayBuffer(): Promise<ArrayBuffer>;
  } | null>;
}

/** The file under the key is not the one of the digest given. */
export class DigestMismatched extends Error {}

/** A capture: its size, its first bytes, and a read of any range of it, held to the capture's digest when it is of the
 *  whole. `digestChecked` is whether it has been, by the store's record or by the bytes. `failure` is the error a read ended in, null
 *  while none has since it was last set so: a reader that answers a failed read as an unreadable file would otherwise
 *  hide that the store, and not the file, was at fault. */
export interface Capture {
  readonly size: number;
  readonly head: Uint8Array;
  readonly digestChecked: boolean;
  failure: unknown;
  readRange(offset: number, length: number): Promise<Uint8Array>;
}

/** The first read: enough to tell what the capture is and to find a picture's header, and the whole of a small one. */
const HEAD_BYTES = 65_536;

/** A digest in lower-case hexadecimal. */
export const hex = (digest: ArrayBuffer): string =>
  Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Opens the capture at `key`, or null where there is none. Throws `DigestMismatched` where the file there is seen not
 *  to have `digest`: by the store's own record of it, or by its bytes when the first read holds them all. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export async function openCapture(bucket: CaptureBucket, key: string, digest: string): Promise<Capture | null> {
  let digestChecked = false;
  const hold = (held: ArrayBuffer): void => {
    if (hex(held) !== digest) throw new DigestMismatched("the file under the key has another digest");
    digestChecked = true;
  };
  let first: Awaited<ReturnType<CaptureBucket["get"]>>;
  try {
    first = await bucket.get(key, { range: { offset: 0, length: HEAD_BYTES } });
  } catch (e) {
    // The store refuses a range of an object that holds nothing; asked for whole, it tells empty from absent.
    first = await bucket.get(key);
    if (first !== null && first.size !== 0) throw e;
  }
  if (first === null) return null;
  const { size, checksums } = first;
  if (checksums?.sha256 !== undefined) hold(checksums.sha256);
  const head = new Uint8Array(await first.arrayBuffer());
  if (head.length >= size) hold(await crypto.subtle.digest("SHA-256", head));
  const capture: Capture = {
    size,
    head,
    get digestChecked() {
      return digestChecked;
    },
    failure: null,
    async readRange(offset, length) {
      const end = Math.min(size, offset + length);
      if (offset >= end) return new Uint8Array(0);
      if (end <= head.length) return head.slice(offset, end);
      try {
        const part = await bucket.get(key, { range: { offset, length: end - offset } });
        if (part === null) throw new Error("the capture is no longer held");
        const bytes = await part.arrayBuffer();
        // Readers take a short answer for a file that is damaged.
        if (bytes.byteLength !== end - offset) throw new Error("the file store gave a range short");
        if (offset === 0 && end === size) hold(await crypto.subtle.digest("SHA-256", bytes));
        return new Uint8Array(bytes);
      } catch (e) {
        capture.failure = e;
        throw e;
      }
    },
  };
  return capture;
}
