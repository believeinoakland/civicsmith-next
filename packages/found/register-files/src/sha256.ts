// A SHA-256 whose state can be written down and gone on from, which neither the runtime's own nor the one of
// `found/formats-container` allows: a file is read in stretches, and no byte of it twice.

import type { Sha256Hex } from "@civicsmith/found-formats-container";

const ROUNDS = 64;
/** The first 32 bits of the fractional parts of the cube roots, and of the square roots, of the first primes. */
const K = new Int32Array(ROUNDS);
const START: number[] = [];
for (let prime = 2, met = 0; met < ROUNDS; prime++) {
  let isPrime = true;
  for (let by = 2; by * by <= prime; by++) if (prime % by === 0) isPrime = false;
  if (!isPrime) continue;
  if (met < 8) START.push(fraction(Math.sqrt(prime)));
  K[met++] = fraction(Math.cbrt(prime));
}
function fraction(root: number): number {
  return ((root - Math.floor(root)) * 2 ** 32) | 0;
}

/** All that is carried: the eight words, the bytes of a block not yet whole, and how many bytes there were. */
export type Sha256State = {
  readonly words: readonly number[];
  readonly rest: readonly number[];
  readonly length: number;
};

export class Sha256 {
  readonly #words: Int32Array;
  readonly #rest = new Uint8Array(64);
  readonly #w = new Int32Array(ROUNDS);
  #length: number;

  constructor(from: Sha256State | null = null) {
    this.#words = Int32Array.from(from?.words ?? START);
    this.#rest.set(from?.rest ?? []);
    this.#length = from?.length ?? 0;
  }

  get state(): Sha256State {
    return { words: [...this.#words], rest: [...this.#rest.subarray(0, this.#length % 64)], length: this.#length };
  }

  update(bytes: Uint8Array): void {
    const held = this.#length % 64;
    this.#length += bytes.length;
    let at = 0;
    if (held > 0) {
      at = Math.min(64 - held, bytes.length);
      this.#rest.set(bytes.subarray(0, at), held);
      if (held + at < 64) return;
      this.#block(this.#rest, 0);
    }
    for (; at + 64 <= bytes.length; at += 64) this.#block(bytes, at);
    this.#rest.set(bytes.subarray(at));
  }

  /** The digest of all the bytes. Nothing is added after it. */
  digest(): Sha256Hex {
    const length = this.#length;
    const end = new Uint8Array(((length % 64) + 9 > 64 ? 128 : 64) - (length % 64));
    const view = new DataView(end.buffer);
    end[0] = 0x80;
    view.setUint32(end.length - 8, Math.floor(length / 2 ** 29));
    view.setUint32(end.length - 4, (length * 8) % 2 ** 32);
    this.update(end);
    const hex = [...this.#words].map((word) => (word >>> 0).toString(16).padStart(8, "0")).join("");
    return hex as Sha256Hex;
  }

  #block(bytes: Uint8Array, from: number): void {
    const w = this.#w;
    const words = this.#words;
    for (let i = 0; i < 16; i++) {
      const at = from + i * 4;
      w[i] =
        (byteAt(bytes, at) << 24) |
        (byteAt(bytes, at + 1) << 16) |
        (byteAt(bytes, at + 2) << 8) |
        byteAt(bytes, at + 3);
    }
    for (let i = 16; i < ROUNDS; i++) {
      const x = w[i - 15] as number;
      const y = w[i - 2] as number;
      const s0 = turned(x, 7) ^ turned(x, 18) ^ (x >>> 3);
      const s1 = turned(y, 17) ^ turned(y, 19) ^ (y >>> 10);
      w[i] = ((w[i - 16] as number) + s0 + (w[i - 7] as number) + s1) | 0;
    }
    let a = words[0] as number;
    let b = words[1] as number;
    let c = words[2] as number;
    let d = words[3] as number;
    let e = words[4] as number;
    let f = words[5] as number;
    let g = words[6] as number;
    let h = words[7] as number;
    for (let i = 0; i < ROUNDS; i++) {
      const s1 = turned(e, 6) ^ turned(e, 11) ^ turned(e, 25);
      const one = (h + s1 + ((e & f) ^ (~e & g)) + (K[i] as number) + (w[i] as number)) | 0;
      const s0 = turned(a, 2) ^ turned(a, 13) ^ turned(a, 22);
      const two = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + one) | 0;
      d = c;
      c = b;
      b = a;
      a = (one + two) | 0;
    }
    words[0] = (words[0] as number) + a;
    words[1] = (words[1] as number) + b;
    words[2] = (words[2] as number) + c;
    words[3] = (words[3] as number) + d;
    words[4] = (words[4] as number) + e;
    words[5] = (words[5] as number) + f;
    words[6] = (words[6] as number) + g;
    words[7] = (words[7] as number) + h;
  }
}

const byteAt = (bytes: Uint8Array, at: number): number => bytes[at] as number;
const turned = (word: number, by: number): number => (word >>> by) | (word << (32 - by));
