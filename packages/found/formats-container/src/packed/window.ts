// The window of a decoder whose format lets a match reach far back: a ring that begins small and grows only as far as
// the content does, so a file that declares a gigabyte of dictionary and holds a page of text takes a page of memory.

import { Fault } from "./stream.ts";

const firstSize = 1 << 20;
// Chunks are handed out of the ring, so a declared dictionary of a few bytes still has a ring worth handing out.
const smallest = 1 << 16;
const chunkMax = 1 << 18;

/** How large a ring grows at the most, its content's size being `content` where that is known. */
export const windowSize = (reach: number, content: number | null): number =>
  Math.max(smallest, Math.min(reach, content ?? reach));

export class Window {
  buf: Uint8Array = new Uint8Array(0);
  /** Where the next byte is written. A decoder writes to `buf` itself, never past `limit`, and moves `pos`. */
  pos = 0;
  /** How far `pos` may go before `flush` is called. */
  limit = 0;
  #size = 0;
  readonly #allowed: number;
  #given = 0;

  /** `allowed` is the most memory the ring may take. */
  constructor(allowed: number) {
    this.#allowed = Math.max(smallest, allowed);
  }

  /** Makes ready for a content of its own, once before the first and again for each that follows. `reach` is the farthest
   * a match may go back, `content` the content's size where it is known. A file may hold a great many contents of a few
   * bytes, so the ring of the last is kept where it is large enough. What it still holds is never read: a decoder
   * refuses a match from before its content began. */
  begin(reach: number, content: number | null): void {
    this.#size = windowSize(reach, content);
    if (content !== null && this.#size > this.#allowed) throw new Fault("window", this.#size);
    const first = content === null ? Math.min(firstSize, this.#size, this.#allowed) : this.#size;
    if (this.buf.length < first) this.buf = new Uint8Array(first);
    this.pos = 0;
    this.#given = 0;
    this.limit = Math.min(chunkMax, this.buf.length);
  }

  /** The bytes written since the last flush, and room for more. */
  flush(): Uint8Array {
    const chunk = this.buf.slice(this.#given, this.pos);
    if (this.pos === this.buf.length) {
      if (this.buf.length < this.#size) this.#grow();
      else this.pos = 0;
    }
    this.#given = this.pos;
    this.limit = Math.min(this.pos + chunkMax, this.buf.length);
    return chunk;
  }

  // The ring grows only before it first wraps, so what is in it stays where it is.
  #grow(): void {
    const next = Math.min(this.buf.length * 4, this.#size, this.#allowed);
    if (next === this.buf.length) throw new Fault("window", this.#size);
    const grown = new Uint8Array(next);
    grown.set(this.buf);
    this.buf = grown;
  }
}
