// How the client, the Worker and the container's program speak, which are three builds. Who answered goes in headers, and
// what is small on a line of its own or in the address, so that the Worker, with less memory than a listing may take,
// passes every body on unread. A cut's answer is a row of frames: the bytes of a file in pieces, then how its cut ended,
// for each row in turn.

import type { PackedFormat } from "@civicsmith/found-formats-container";

export const PATHS = { version: "/version", list: "/list", cut: "/cut" } as const;

/** The headers of an answer. `by` tells an answer of ours from the platform's own; the builds are written as part of an
 *  address is, and left out where none is stated. */
export const HEADERS = { by: "x-answered-by", build: "x-build", image: "x-image" } as const;
export const WORKER = "archive-worker";
export const READER = "archive-reader";

/** The type of an answer in frames; every other answer is JSON. */
export const FRAMES = "application/x-archive-cut";

/** A frame: its kind in one byte, its length in four, and as many bytes. */
export const PIECE = 0;
export const ENDED = 1;
export const FRAME_HEAD = 5;
/** Longer than how any cut ended can take. */
export const ENDED_MAX = 1 << 12;

/** What the client asks of the Worker is one line of JSON, which names the archive and how it is packed, and after it, for
 *  a cut, the rows as JSON. The line is no longer than this, room for thousands of parts. */
export const ASKED_MAX = 1 << 20;

/** The Worker sends the container the rows in pieces, each after its length, a length of zero to end them, and then the
 *  archive to the end. */
export const ROWS_PIECE_MAX = 1 << 20;

const FORMATS: Readonly<Record<PackedFormat, true>> = {
  tar: true,
  "seven-zip": true,
  gzip: true,
  bzip2: true,
  xz: true,
  zstd: true,
};
export const isFormat = (v: unknown): v is PackedFormat => typeof v === "string" && Object.hasOwn(FORMATS, v);

/** Four bytes that state a length, the largest first. */
export const lengthBytes = (n: number): Uint8Array => Uint8Array.of(n >>> 24, n >>> 16, n >>> 8, n);
export const lengthIn = (b: Uint8Array): number => ((b[0]! << 24) | (b[1]! << 16) | (b[2]! << 8) | b[3]!) >>> 0;

/** Bytes that arrive in pieces of any length, taken in the lengths asked for. */
export class Arriving {
  readonly #next: () => Promise<Uint8Array | null>;
  #held: Uint8Array = new Uint8Array(0);

  constructor(next: () => Promise<Uint8Array | null>) {
    this.#next = next;
  }

  /** Whether there is a byte to hand, once one has arrived or the end has. */
  async #any(): Promise<boolean> {
    while (this.#held.length === 0) {
      const more = await this.#next();
      if (more === null) return false;
      this.#held = more;
    }
    return true;
  }

  /** The next bytes, at most `max` of them, or null at the end. */
  async some(max: number): Promise<Uint8Array | null> {
    if (!(await this.#any())) return null;
    const taken = this.#held.subarray(0, max);
    this.#held = this.#held.subarray(taken.length);
    return taken;
  }

  /** The text up to the next line's end, which is passed over; null where none comes within `max` bytes. */
  async line(max: number): Promise<string | null> {
    const decoder = new TextDecoder();
    let text = "";
    for (let left = max; left > 0 && (await this.#any()); ) {
      const end = this.#held.indexOf(0x0a);
      const piece = this.#held.subarray(0, Math.min(end < 0 ? this.#held.length : end, left));
      text += decoder.decode(piece, { stream: true });
      left -= piece.length;
      this.#held = this.#held.subarray(piece.length);
      if (this.#held[0] !== 0x0a) continue;
      this.#held = this.#held.subarray(1);
      return text + decoder.decode();
    }
    return null;
  }

  /** Exactly `length` bytes; throws where fewer are left. */
  async take(length: number): Promise<Uint8Array> {
    const all = new Uint8Array(length);
    for (let had = 0; had < length; ) {
      const piece = await this.some(length - had);
      if (piece === null) throw new Error("cut short");
      all.set(piece, had);
      had += piece.length;
    }
    return all;
  }
}

/** Whether a value read from outside is an object whose fields may be looked at. */
export const isFields = (v: unknown): v is Readonly<Record<string, unknown>> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const DIGEST = /^[0-9a-f]{64}$/;
export const isDigest = (v: unknown): v is string => typeof v === "string" && DIGEST.test(v);
export const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
