// How the client, the Worker and the container's program speak, which are three builds. What is small goes in the address,
// and who answered in headers, so that the Worker, with less memory than a listing may take, passes every body on
// unread. A cut's answer is a row of frames: the bytes of a file in pieces, then how its cut ended, for each row in turn.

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

  /** The next bytes, at most `max` of them, or null at the end. */
  async some(max: number): Promise<Uint8Array | null> {
    while (this.#held.length === 0) {
      const more = await this.#next();
      if (more === null) return null;
      this.#held = more;
    }
    const taken = this.#held.subarray(0, max);
    this.#held = this.#held.subarray(taken.length);
    return taken;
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
