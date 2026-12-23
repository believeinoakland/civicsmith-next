// The one hash: SHA-256 (FIPS 180-4) in plain TypeScript. It is written here rather than taken from the platform
// because a digest is needed synchronously inside a transaction, and because a stream must be paused as text and
// taken up again elsewhere, which `crypto.subtle` can do neither of.
import type {
  DigestMalformed,
  Outcome,
  Sha256Hex,
  Sha256Snapshot,
  Sha256Stream,
  SnapshotMalformed,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// The round constants (FIPS 180-4 §4.2.2).
const K = Int32Array.of(
  0x428a2f98,
  0x71374491,
  0xb5c0fbcf,
  0xe9b5dba5,
  0x3956c25b,
  0x59f111f1,
  0x923f82a4,
  0xab1c5ed5,
  0xd807aa98,
  0x12835b01,
  0x243185be,
  0x550c7dc3,
  0x72be5d74,
  0x80deb1fe,
  0x9bdc06a7,
  0xc19bf174,
  0xe49b69c1,
  0xefbe4786,
  0x0fc19dc6,
  0x240ca1cc,
  0x2de92c6f,
  0x4a7484aa,
  0x5cb0a9dc,
  0x76f988da,
  0x983e5152,
  0xa831c66d,
  0xb00327c8,
  0xbf597fc7,
  0xc6e00bf3,
  0xd5a79147,
  0x06ca6351,
  0x14292967,
  0x27b70a85,
  0x2e1b2138,
  0x4d2c6dfc,
  0x53380d13,
  0x650a7354,
  0x766a0abb,
  0x81c2c92e,
  0x92722c85,
  0xa2bfe8a1,
  0xa81a664b,
  0xc24b8b70,
  0xc76c51a3,
  0xd192e819,
  0xd6990624,
  0xf40e3585,
  0x106aa070,
  0x19a4c116,
  0x1e376c08,
  0x2748774c,
  0x34b0bcb5,
  0x391c0cb3,
  0x4ed8aa4a,
  0x5b9cca4f,
  0x682e6ff3,
  0x748f82ee,
  0x78a5636f,
  0x84c87814,
  0x8cc70208,
  0x90befffa,
  0xa4506ceb,
  0xbef9a3f7,
  0xc67178f2,
);

const INITIAL = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

// What a snapshot holds: the eight state words, the bytes fed so far, and the bytes held back for the next block as
// hexadecimal. It is written as this JSON text, keys in this order, and read back only from exactly that text.
type State = { readonly h: readonly number[]; readonly t: number; readonly b: string };

const DIGEST = /^[0-9a-f]{64}$/;
const HELD = /^(?:[0-9a-f]{2}){0,63}$/;

function readState(value: string): State | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const { h, t, b } = parsed as { h?: unknown; t?: unknown; b?: unknown };
  if (!Array.isArray(h) || h.length !== 8) return null;
  if (!h.every((word) => Number.isInteger(word) && word >= 0 && word <= 0xffffffff)) return null;
  if (!Number.isSafeInteger(t) || (t as number) < 0) return null;
  if (typeof b !== "string" || !HELD.test(b) || b.length / 2 !== (t as number) % 64) return null;
  const state: State = { h: h as number[], t: t as number, b };
  // Only the exact text a snapshot writes is taken, so one state has one spelling.
  return JSON.stringify(state) === value ? state : null;
}

class Stream implements Sha256Stream {
  readonly #h = new Int32Array(INITIAL);
  readonly #block = new Uint8Array(64);
  readonly #w = new Int32Array(64);
  #held = 0;
  #total = 0;
  #done = false;

  constructor(from?: State) {
    if (from === undefined) return;
    from.h.forEach((word, i) => {
      this.#h[i] = word | 0;
    });
    this.#held = from.b.length / 2;
    for (let i = 0; i < this.#held; i++) this.#block[i] = Number.parseInt(from.b.slice(2 * i, 2 * i + 2), 16);
    this.#total = from.t;
  }

  // Written for speed, since it reads every byte of every file held: the turns are written out and the state is read
  // and written word by word, since a call for each turn and an array for each block cost as much again as the sums do.
  #compress(bytes: Uint8Array, offset: number): void {
    const w = this.#w;
    const h = this.#h;
    for (let i = 0, o = offset; i < 16; i++, o += 4) {
      w[i] =
        ((bytes[o] as number) << 24) |
        ((bytes[o + 1] as number) << 16) |
        ((bytes[o + 2] as number) << 8) |
        (bytes[o + 3] as number);
    }
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15] as number;
      const y = w[i - 2] as number;
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[i] = ((w[i - 16] as number) + s0 + (w[i - 7] as number) + s1) | 0;
    }
    let a = h[0] as number;
    let b = h[1] as number;
    let c = h[2] as number;
    let d = h[3] as number;
    let e = h[4] as number;
    let f = h[5] as number;
    let g = h[6] as number;
    let hh = h[7] as number;
    for (let i = 0; i < 64; i++) {
      const s1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const s0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const t1 = (hh + s1 + ((e & f) ^ (~e & g)) + (K[i] as number) + (w[i] as number)) | 0;
      const t2 = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    h[0] = (h[0] as number) + a;
    h[1] = (h[1] as number) + b;
    h[2] = (h[2] as number) + c;
    h[3] = (h[3] as number) + d;
    h[4] = (h[4] as number) + e;
    h[5] = (h[5] as number) + f;
    h[6] = (h[6] as number) + g;
    h[7] = (h[7] as number) + hh;
  }

  #live(): void {
    if (this.#done) throw new Error("sha256 stream already finished");
  }

  update(chunk: Uint8Array): Sha256Stream {
    this.#live();
    if (!(chunk instanceof Uint8Array)) throw new TypeError("sha256 update takes a Uint8Array");
    const n = chunk.length;
    let i = 0;
    this.#total += n;
    if (this.#held > 0) {
      while (this.#held < 64 && i < n) this.#block[this.#held++] = chunk[i++] as number;
      if (this.#held === 64) {
        this.#compress(this.#block, 0);
        this.#held = 0;
      }
    }
    // Whole blocks are compressed in place, without a copy.
    for (; n - i >= 64; i += 64) this.#compress(chunk, i);
    while (i < n) this.#block[this.#held++] = chunk[i++] as number;
    return this;
  }

  snapshot(): Sha256Snapshot {
    this.#live();
    let b = "";
    for (let i = 0; i < this.#held; i++) b += (this.#block[i] as number).toString(16).padStart(2, "0");
    const state: State = { h: Array.from(this.#h, (word) => word >>> 0), t: this.#total, b };
    return JSON.stringify(state) as Sha256Snapshot;
  }

  digest(): Sha256Hex {
    this.#live();
    this.#done = true;
    const block = this.#block;
    // The message length in bits, as two 32-bit halves: `total * 8` can pass 2^53.
    const high = Math.floor(this.#total / 0x20000000);
    const low = (this.#total % 0x20000000) * 8;
    block[this.#held++] = 0x80;
    if (this.#held > 56) {
      block.fill(0, this.#held);
      this.#compress(block, 0);
      this.#held = 0;
    }
    block.fill(0, this.#held, 56);
    const view = new DataView(block.buffer);
    view.setUint32(56, high);
    view.setUint32(60, low >>> 0);
    this.#compress(block, 0);
    let out = "";
    for (const word of this.#h) out += (word >>> 0).toString(16).padStart(8, "0");
    return out as Sha256Hex;
  }
}

// UTF-8, as `TextEncoder` writes it, a lone surrogate as U+FFFD. Written here because the package compiles without
// the platform's types.
function utf8(text: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let c = text.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (c >= 0xd800 && c <= 0xdfff) c = 0xfffd;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return Uint8Array.from(out);
}

export function sha256(input: Uint8Array | string): Sha256Hex {
  return new Stream().update(typeof input === "string" ? utf8(input) : input).digest();
}

export function startSha256(from?: Sha256Snapshot): Sha256Stream {
  if (from === undefined) return new Stream();
  const state = readState(from);
  if (state === null) throw new TypeError("sha256 snapshot is not one a stream wrote");
  return new Stream(state);
}

export function parseSha256(value: unknown): Outcome<Sha256Hex, DigestMalformed> {
  return typeof value === "string" && DIGEST.test(value) ? accept(value as Sha256Hex) : refuse("digest_malformed");
}

export function parseSha256Snapshot(value: unknown): Outcome<Sha256Snapshot, SnapshotMalformed> {
  return typeof value === "string" && readState(value) !== null
    ? accept(value as Sha256Snapshot)
    : refuse("snapshot_malformed");
}
