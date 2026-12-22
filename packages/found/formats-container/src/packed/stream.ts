// How a packed archive's bytes flow: a stream hands out chunks when asked, an `Input` keeps the few a decoder looks
// ahead at, and a `Fault` says why the bytes cannot be read. Each decoder is itself a stream over an `Input`, so a TAR
// inside an XZ is read by stacking them, and none holds its content whole.

import type { PackedAmbiguity } from "../../contract.ts";
import { type Ranged, Unreadable } from "../zip.ts";

/** Why bytes could not be read, inside this folder; the listing and the cut turn each into a code of the contract. */
export type FaultCode =
  /** The bytes end before the format says they do. */
  | "truncated"
  /** A structure states what the format does not allow, or data does not decode or match its checksum. */
  | "corrupt"
  /** A method, filter or check this package does not decode. */
  | "unsupported"
  /** Data under a password. */
  | "encrypted"
  /** One volume of several. */
  | "volumes"
  /** More memory is called for than the caller allows; `size` is how much. */
  | "window";

export class Fault extends Error {
  readonly code: FaultCode;
  readonly size: number;
  constructor(code: FaultCode, size = 0) {
    super(code);
    this.code = code;
    this.size = size;
  }
}

/** Over a limit an archive as a whole is held to. */
export class Over extends Error {
  readonly key:
    | "limit.archive.members"
    | "limit.archive.directory"
    | "limit.archive.name"
    | "limit.archive.unpacked_bytes";
  readonly limit: number;
  constructor(key: Over["key"], limit: number) {
    super(key);
    this.key = key;
    this.limit = limit;
  }
}

/** Two tools could read the archive two ways. */
export class Ambiguous extends Error {
  readonly detail: PackedAmbiguity;
  constructor(detail: PackedAmbiguity) {
    super(detail);
    this.detail = detail;
  }
}

/** Chunks in order, then null for good. A chunk handed out is never written to again. */
export interface ByteStream {
  next(): Promise<Uint8Array | null>;
  /** Passes over `length` bytes not yet handed out without reading them; absent where they must be decoded. */
  skip?(length: number): void;
}

const windowMin = 1 << 12;
const windowMax = 1 << 20;

/** A part of the file. Its reads begin small and double while it is read straight on, so an archive of many small
 * headers between large files is walked without reading the files. */
export class FileRange implements ByteStream {
  readonly #src: Ranged;
  #at: number;
  readonly #end: number;
  #window = windowMin;
  constructor(src: Ranged, start: number, length: number) {
    if (!Number.isSafeInteger(start + length) || start + length > src.size) throw new Fault("truncated");
    this.#src = src;
    this.#at = start;
    this.#end = start + length;
  }
  async next(): Promise<Uint8Array | null> {
    const length = Math.min(this.#window, this.#end - this.#at);
    if (length === 0) return null;
    const got = await this.#src.read(this.#at, length);
    // A source of bytes held whole answers what it has.
    if (got.length !== length) throw new Unreadable();
    this.#at += length;
    this.#window = Math.min(windowMax, this.#window * 2);
    return got;
  }
  skip(length: number): void {
    if (this.#at + length > this.#end) throw new Fault("truncated");
    this.#at += length;
    this.#window = windowMin;
  }
}

function joined(parts: readonly Uint8Array[], length: number): Uint8Array {
  const out = new Uint8Array(length);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** A stream with the bytes a decoder looks ahead at. A decoder reads `buf` from `pos` itself and moves `pos`. */
export class Input {
  buf: Uint8Array = new Uint8Array(0);
  pos = 0;
  /** Where the real bytes in `buf` end; `ahead` may leave zeros after them. */
  end = 0;
  #ended = false;
  #passed = 0;
  // A stream that failed once is over; asked again, it says why rather than that nothing is left.
  #failure: { readonly why: unknown } | null = null;
  readonly #from: ByteStream;
  constructor(from: ByteStream) {
    this.#from = from;
  }

  /** How many bytes of the stream lie before `pos`. */
  get at(): number {
    return this.#passed + this.pos;
  }

  /** Brings `min` bytes to hand, or as many as are left; whether there were that many. */
  async fill(min: number): Promise<boolean> {
    if (this.end - this.pos >= min) return true;
    if (this.#failure) throw this.#failure.why;
    if (this.#ended) return false;
    const held: Uint8Array[] = [];
    let have = Math.max(0, this.end - this.pos);
    if (have > 0) held.push(this.buf.subarray(this.pos, this.end));
    while (have < min) {
      const chunk = await this.#next();
      if (chunk === null) {
        this.#ended = true;
        break;
      }
      if (chunk.length === 0) continue;
      held.push(chunk);
      have += chunk.length;
    }
    this.#passed += this.pos;
    this.buf = held.length === 1 ? held[0]! : joined(held, have);
    this.pos = 0;
    this.end = have;
    return have >= min;
  }

  async #next(): Promise<Uint8Array | null> {
    try {
      return await this.#from.next();
    } catch (why) {
      this.#failure = { why };
      throw why;
    }
  }

  /** As `fill`, and where the stream ends sooner, zeros stand after its end: a decoder may then read `min` bytes
   * without asking at each, and must find afterwards that `pos` has not passed `end`. */
  async ahead(min: number): Promise<void> {
    if (await this.fill(min)) return;
    if (this.buf.length - this.pos >= min) return;
    const left = Math.max(0, this.end - this.pos);
    const padded = new Uint8Array(left + 2 * min);
    padded.set(this.buf.subarray(this.pos, this.pos + left));
    this.#passed += this.pos;
    this.buf = padded;
    this.pos = 0;
    this.end = left;
  }

  /** The next `length` bytes, which a caller only reads. */
  async take(length: number): Promise<Uint8Array> {
    if (!(await this.fill(length))) throw new Fault("truncated");
    this.pos += length;
    return this.buf.subarray(this.pos - length, this.pos);
  }

  async skip(length: number): Promise<void> {
    let left = length;
    const held = Math.min(left, this.end - this.pos);
    this.pos += held;
    left -= held;
    if (left > 0 && this.#from.skip) {
      this.#from.skip(left);
      this.#passed += left;
    } else
      while (left > 0) {
        if (!(await this.fill(1))) throw new Fault("truncated");
        const n = Math.min(left, this.end - this.pos);
        this.pos += n;
        left -= n;
      }
  }

  /** The next bytes to hand, at most `max`; null at the stream's end. */
  async some(max: number): Promise<Uint8Array | null> {
    if (!(await this.fill(1))) return null;
    const n = Math.min(max, this.end - this.pos);
    this.pos += n;
    return this.buf.subarray(this.pos - n, this.pos);
  }

  /** Whether nothing but zeros is left; reads to the end or to the first other byte. */
  async onlyZerosLeft(): Promise<boolean> {
    for (;;) {
      const chunk = await this.some(windowMax);
      if (chunk === null) return true;
      if (chunk.some((x) => x !== 0)) return false;
    }
  }
}

/** The stream a generator of chunks is. */
export function streamOf(chunks: AsyncGenerator<Uint8Array, void, void>): ByteStream {
  return {
    async next() {
      const step = await chunks.next();
      return step.done ? null : step.value;
    },
  };
}

/** A decoder's stream over `input`. Past the input's end a decoder reads zeros, which soon make no sense to it; what
 * was wrong is then that the input ended. */
export function decoding(input: Input, from: ByteStream): ByteStream {
  return {
    async next() {
      try {
        return await from.next();
      } catch (e) {
        if (e instanceof Fault && e.code === "corrupt" && input.pos > input.end) throw new Fault("truncated");
        throw e;
      }
    },
  };
}

/** The stream, held to being exactly `length` bytes long. */
export function exactly(from: ByteStream, length: number): ByteStream {
  let left = length;
  return {
    async next() {
      const chunk = await from.next();
      left -= chunk?.length ?? 0;
      if (left < 0 || (chunk === null && left > 0)) throw new Fault("corrupt");
      return chunk;
    },
  };
}
