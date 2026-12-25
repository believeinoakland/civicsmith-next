// A file's bytes as they pass: once, in order, and never held longer than they are looked at.

import type { FileUnread, RegisterBytes } from "../contract.ts";

/** Why a file can't be read. It is thrown and caught within this package alone, where the bytes are read deep in what
 *  unpacks them; `readStretch` answers it as its code. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export class Unread extends Error {
  readonly code: FileUnread;
  readonly figures: { readonly size?: number; readonly bound?: number };

  constructor(code: FileUnread, figures: { readonly size?: number; readonly bound?: number } = {}) {
    super(code);
    this.code = code;
    this.figures = figures;
  }
}

const NONE = new Uint8Array(0);

export class Pieces {
  /** The place of the next byte. */
  at: number;
  readonly #pieces: AsyncIterator<Uint8Array>;
  #rest: Uint8Array = NONE;
  #isOver = false;

  constructor(bytes: RegisterBytes, at: number) {
    this.at = at;
    this.#pieces = bytes.from(at)[Symbol.asyncIterator]();
  }

  /** The next bytes, at most so many and at least one, or `null` at the end. */
  async next(most: number): Promise<Uint8Array | null> {
    while (this.#rest.length === 0) {
      if (this.#isOver) return null;
      const { done, value } = await this.#pieces.next();
      if (done === true) this.#isOver = true;
      else this.#rest = value;
    }
    const bytes = this.#rest.subarray(0, most);
    this.#rest = this.#rest.subarray(bytes.length);
    this.at += bytes.length;
    return bytes;
  }

  /** So many bytes, or fewer where there are no more. */
  async take(count: number): Promise<Uint8Array> {
    const first = await this.next(count);
    if (first === null || first.length === count) return first ?? NONE;
    const all = new Uint8Array(count);
    let held = 0;
    for (let bytes: Uint8Array | null = first; bytes !== null; bytes = await this.next(count - held)) {
      all.set(bytes, held);
      held += bytes.length;
      if (held === count) break;
    }
    return all.subarray(0, held);
  }

  /** So many bytes of what must have them. */
  async whole(count: number): Promise<Uint8Array> {
    const bytes = await this.take(count);
    if (bytes.length < count) throw new Unread("file_damaged");
    return bytes;
  }

  /** Puts bytes back that were read last. */
  back(bytes: Uint8Array): void {
    if (bytes.length === 0) return;
    this.at -= bytes.length;
    this.#rest = this.#rest.length === 0 ? bytes : joined(bytes, this.#rest);
  }

  /** Lets go of the source, which may be a body still open. */
  async close(): Promise<void> {
    if (!this.#isOver) await this.#pieces.return?.();
    this.#isOver = true;
    this.#rest = NONE;
  }
}

export function joined(a: Uint8Array, b: Uint8Array): Uint8Array {
  const all = new Uint8Array(a.length + b.length);
  all.set(a);
  all.set(b, a.length);
  return all;
}

export const viewOf = (bytes: Uint8Array): DataView => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
