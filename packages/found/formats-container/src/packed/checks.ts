// The checksums the packed formats state, each fed as bytes pass: CRC-32, bzip2's CRC-32 taken from the high bit, XZ's
// CRC-64 and the 64-bit xxHash. A 64-bit value is held as two halves, since a number cannot hold one exactly.

import { crcUpdate } from "../bytes.ts";
import { hex } from "../images.ts";

/** The running CRC-32 of what it is fed. */
export class Crc32 {
  #register = 0xffffffff;
  update(bytes: Uint8Array): void {
    this.#register = crcUpdate(this.#register, bytes);
  }
  get value(): number {
    return (this.#register ^ 0xffffffff) >>> 0;
  }
}

/** bzip2's CRC-32 table: the same polynomial, high bit first. */
export const bzipCrcTable: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n << 24;
    for (let k = 0; k < 8; k++) c = c & 0x80000000 ? (c << 1) ^ 0x04c11db7 : c << 1;
    t[n] = c >>> 0;
  }
  return t;
})();

const crc64Low = new Uint32Array(256);
const crc64High = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let low = n;
  let high = 0;
  for (let k = 0; k < 8; k++) {
    const odd = low & 1;
    low = ((low >>> 1) | (high << 31)) >>> 0;
    high >>>= 1;
    if (odd) {
      low = (low ^ 0xd7870f42) >>> 0;
      high = (high ^ 0xc96c5795) >>> 0;
    }
  }
  crc64Low[n] = low;
  crc64High[n] = high;
}

/** The running CRC-64 (ECMA-182, reflected), its value the eight bytes XZ stores, in hexadecimal. */
export class Crc64 {
  #low = 0xffffffff;
  #high = 0xffffffff;
  update(bytes: Uint8Array): void {
    let low = this.#low;
    let high = this.#high;
    for (let i = 0; i < bytes.length; i++) {
      const k = (low ^ bytes[i]!) & 0xff;
      low = ((low >>> 8) | (high << 24)) ^ crc64Low[k]!;
      high = (high >>> 8) ^ crc64High[k]!;
    }
    this.#low = low;
    this.#high = high;
  }
  get value(): string {
    const out = new Uint8Array(8);
    const v = new DataView(out.buffer);
    v.setUint32(0, ~this.#low >>> 0, true);
    v.setUint32(4, ~this.#high >>> 0, true);
    return hex(out);
  }
}

// ---- xxHash, 64 bits ----

// A 64-bit value as two halves, changed in place.
type Half = { low: number; high: number };
const half = (high: number, low: number): Half => ({ high, low });

const prime1 = half(0x9e3779b1, 0x85ebca87);
const prime2 = half(0xc2b2ae3d, 0x27d4eb4f);
const prime3 = half(0x165667b1, 0x9e3779f9);
const prime4 = half(0x85ebca77, 0xc2b2ae63);
const prime5 = half(0x27d4eb2f, 0x165667c5);

function add(a: Half, high: number, low: number): void {
  const l = (a.low >>> 0) + (low >>> 0);
  a.high = (a.high + high + (l > 0xffffffff ? 1 : 0)) | 0;
  a.low = l | 0;
}

function multiply(a: Half, b: Half): void {
  const aLow = a.low & 0xffff;
  const aMid = a.low >>> 16;
  const bLow = b.low & 0xffff;
  const bMid = b.low >>> 16;
  // The low halves' whole product: the two crossed products' upper parts carry into the high half.
  const lowest = Math.imul(aLow, bLow) >>> 0;
  const crossA = (Math.imul(aMid, bLow) >>> 0) + (lowest >>> 16);
  const crossB = (Math.imul(aLow, bMid) >>> 0) + (crossA & 0xffff);
  const carried = (Math.imul(aMid, bMid) >>> 0) + Math.floor(crossA / 0x10000) + Math.floor(crossB / 0x10000);
  const high = (carried + Math.imul(a.low, b.high) + Math.imul(a.high, b.low)) | 0;
  a.low = (crossB << 16) | (lowest & 0xffff);
  a.high = high;
}

function rotate(a: Half, n: number): void {
  const { low, high } = a;
  if (n < 32) {
    a.low = (low << n) | (high >>> (32 - n));
    a.high = (high << n) | (low >>> (32 - n));
  } else {
    a.low = (high << (n - 32)) | (low >>> (64 - n));
    a.high = (low << (n - 32)) | (high >>> (64 - n));
  }
}

function xorShift(a: Half, n: number): void {
  if (n < 32) {
    a.low ^= (a.low >>> n) | (a.high << (32 - n));
    a.high ^= a.high >>> n;
  } else a.low ^= a.high >>> (n - 32);
}

const word = (b: Uint8Array, p: number): number => b[p]! | (b[p + 1]! << 8) | (b[p + 2]! << 16) | (b[p + 3]! << 24);

function round(lane: Half, high: number, low: number): void {
  const input = half(high, low);
  multiply(input, prime2);
  add(lane, input.high, input.low);
  rotate(lane, 31);
  multiply(lane, prime1);
}

/** The running xxHash of 64 bits, seed 0; its value is the low 32 bits, which is what Zstandard stores. */
export class Xxh64 {
  readonly #lanes: readonly [Half, Half, Half, Half];
  readonly #held = new Uint8Array(32);
  #filled = 0;
  #length = 0;
  constructor() {
    const first = half(prime1.high, prime1.low);
    add(first, prime2.high, prime2.low);
    const last = half(0, 0);
    add(last, ~prime1.high, ~prime1.low);
    add(last, 0, 1);
    this.#lanes = [first, half(prime2.high, prime2.low), half(0, 0), last];
  }
  #stripe(b: Uint8Array, p: number): void {
    for (let i = 0; i < 4; i++) round(this.#lanes[i]!, word(b, p + 8 * i + 4), word(b, p + 8 * i));
  }
  update(bytes: Uint8Array): void {
    this.#length += bytes.length;
    let at = 0;
    if (this.#filled > 0) {
      at = Math.min(32 - this.#filled, bytes.length);
      this.#held.set(bytes.subarray(0, at), this.#filled);
      this.#filled += at;
      if (this.#filled < 32) return;
      this.#stripe(this.#held, 0);
      this.#filled = 0;
    }
    for (; at + 32 <= bytes.length; at += 32) this.#stripe(bytes, at);
    this.#held.set(bytes.subarray(at));
    this.#filled = bytes.length - at;
  }
  get value(): number {
    const h = half(0, 0);
    if (this.#length >= 32) {
      const turns = [1, 7, 12, 18];
      this.#lanes.forEach((lane, i) => {
        const turned = { ...lane };
        rotate(turned, turns[i]!);
        add(h, turned.high, turned.low);
      });
      for (const lane of this.#lanes) {
        const merged = half(0, 0);
        round(merged, lane.high, lane.low);
        h.high ^= merged.high;
        h.low ^= merged.low;
        multiply(h, prime1);
        add(h, prime4.high, prime4.low);
      }
    } else add(h, prime5.high, prime5.low);
    add(h, Math.floor(this.#length / 0x100000000), this.#length >>> 0);
    let p = 0;
    for (; p + 8 <= this.#filled; p += 8) {
      const k = half(0, 0);
      round(k, word(this.#held, p + 4), word(this.#held, p));
      h.high ^= k.high;
      h.low ^= k.low;
      rotate(h, 27);
      multiply(h, prime1);
      add(h, prime4.high, prime4.low);
    }
    if (p + 4 <= this.#filled) {
      const k = half(0, word(this.#held, p));
      multiply(k, prime1);
      h.high ^= k.high;
      h.low ^= k.low;
      rotate(h, 23);
      multiply(h, prime2);
      add(h, prime3.high, prime3.low);
      p += 4;
    }
    for (; p < this.#filled; p++) {
      const k = half(0, this.#held[p]!);
      multiply(k, prime5);
      h.high ^= k.high;
      h.low ^= k.low;
      rotate(h, 11);
      multiply(h, prime1);
    }
    xorShift(h, 33);
    multiply(h, prime2);
    xorShift(h, 29);
    multiply(h, prime3);
    xorShift(h, 32);
    return h.low >>> 0;
  }
}
