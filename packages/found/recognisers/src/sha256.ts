// SHA-256, pure and synchronous: the identity of served bytes, the digests of their normalised text, and the digest of
// a section's text read a piece at a time, all without the platform's asynchronous digest.

import { utf8 } from "./platform.ts";

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
  0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
  0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
  0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
]);

const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));

/** An incremental SHA-256. */
export class Sha256 {
  private readonly h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  private readonly w = new Uint32Array(64);
  private readonly tail = new Uint8Array(64);
  private held = 0;
  private length = 0;

  private block(b: Uint8Array, o: number): void {
    const { h, w } = this;
    for (let i = 0; i < 16; i++)
      w[i] =
        ((b[o + i * 4] ?? 0) << 24) |
        ((b[o + i * 4 + 1] ?? 0) << 16) |
        ((b[o + i * 4 + 2] ?? 0) << 8) |
        (b[o + i * 4 + 3] ?? 0);
    for (let i = 16; i < 64; i++) {
      const w15 = w[i - 15] ?? 0;
      const w2 = w[i - 2] ?? 0;
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }
    let a = h[0] ?? 0;
    let b2 = h[1] ?? 0;
    let c = h[2] ?? 0;
    let d = h[3] ?? 0;
    let e = h[4] ?? 0;
    let f = h[5] ?? 0;
    let g = h[6] ?? 0;
    let hh = h[7] ?? 0;
    for (let i = 0; i < 64; i++) {
      const t1 =
        (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + (K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b2) ^ (a & c) ^ (b2 & c))) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b2;
      b2 = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] ?? 0) + a;
    h[1] = (h[1] ?? 0) + b2;
    h[2] = (h[2] ?? 0) + c;
    h[3] = (h[3] ?? 0) + d;
    h[4] = (h[4] ?? 0) + e;
    h[5] = (h[5] ?? 0) + f;
    h[6] = (h[6] ?? 0) + g;
    h[7] = (h[7] ?? 0) + hh;
  }

  /** Adds `bytes` to the digest. */
  update(bytes: Uint8Array): this {
    this.length += bytes.length;
    let o = 0;
    if (this.held) {
      const take = Math.min(64 - this.held, bytes.length);
      this.tail.set(bytes.subarray(0, take), this.held);
      this.held += take;
      o = take;
      if (this.held < 64) return this;
      this.block(this.tail, 0);
      this.held = 0;
    }
    for (; o + 64 <= bytes.length; o += 64) this.block(bytes, o);
    this.tail.set(bytes.subarray(o), 0);
    this.held = bytes.length - o;
    return this;
  }

  /** The digest, as lower-case hex. */
  hex(): string {
    const rest = this.held;
    const pad = new Uint8Array(((rest + 9 + 63) >> 6) << 6);
    pad.set(this.tail.subarray(0, rest));
    pad[rest] = 0x80;
    const dv = new DataView(pad.buffer);
    dv.setUint32(pad.length - 8, Math.floor(this.length / 0x20000000));
    dv.setUint32(pad.length - 4, (this.length << 3) >>> 0);
    for (let o = 0; o < pad.length; o += 64) this.block(pad, o);
    return [...this.h].map((x) => x.toString(16).padStart(8, "0")).join("");
  }
}

/** The SHA-256 of `bytes`, as hex. */
export function sha256Bytes(bytes: Uint8Array): string {
  return new Sha256().update(bytes).hex();
}

/** The SHA-256 of a string's UTF-8 bytes, as hex. */
export function sha256Text(text: string): string {
  return sha256Bytes(utf8(text));
}

const DIGEST_PIECE = 1 << 16;

/**
 * The SHA-256 of `raw.slice(start, end)` with every white-space run one space and the ends trimmed, read a piece at a
 * time so a section running over a large text is never copied whole. A piece is never cut between the halves of a
 * surrogate pair, and a white-space run across two pieces is one space.
 */
export function textDigest(raw: string, start: number, end: number, piece = DIGEST_PIECE): string {
  const sha = new Sha256();
  let started = false;
  let space = false;
  for (let at = start; at < end; ) {
    let cut = Math.min(end, at + piece);
    while (cut < end && raw.charCodeAt(cut - 1) >= 0xd800 && raw.charCodeAt(cut - 1) <= 0xdbff) cut++;
    let q = raw.slice(at, cut).replace(/\s+/g, " ");
    at = cut;
    if (q.startsWith(" ")) {
      if (started) space = true;
      q = q.slice(1);
    }
    if (!q) continue;
    const trailing = q.endsWith(" ");
    if (trailing) q = q.slice(0, -1);
    sha.update(utf8(space ? ` ${q}` : q));
    space = trailing;
    started = true;
  }
  return sha.hex();
}
