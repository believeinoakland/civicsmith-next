// The window of a decoder whose format lets a match reach far back: a ring that begins small and grows only as far as
// the content does, so a file that declares a gigabyte of dictionary and holds a page of text takes a page of memory.

import { Fault } from "./stream.ts";

const firstSize = 1 << 20;
// Chunks are handed out of the ring, so a declared dictionary of a few bytes still has a ring worth handing out.
const smallest = 1 << 16;
const chunkMax = 1 << 18;

export class Window {
  buf: Uint8Array;
  /** Where the next byte is written. A decoder writes to `buf` itself, never past `limit`, and moves `pos`. */
  pos = 0;
  /** How far `pos` may go before `flush` is called. */
  limit: number;
  /** Whether every byte of the ring has been written once. */
  wrapped = false;
  readonly #size: number;
  readonly #allowed: number;
  #given = 0;

  /** `reach` is the farthest a match may go back, `content` the content's size where it is known, and `allowed` the
   * most memory the ring may take. */
  constructor(reach: number, content: number | null, allowed: number) {
    this.#size = Math.max(smallest, Math.min(reach, content ?? reach));
    this.#allowed = Math.max(smallest, allowed);
    if (content !== null && this.#size > this.#allowed) throw new Fault("window", this.#size);
    this.buf = new Uint8Array(content === null ? Math.min(firstSize, this.#size, this.#allowed) : this.#size);
    this.limit = Math.min(chunkMax, this.buf.length);
  }

  /** The bytes written since the last flush, and room for more. */
  flush(): Uint8Array {
    const chunk = this.buf.slice(this.#given, this.pos);
    if (this.pos === this.buf.length) {
      if (this.buf.length < this.#size) this.#grow();
      else {
        this.pos = 0;
        this.wrapped = true;
      }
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
