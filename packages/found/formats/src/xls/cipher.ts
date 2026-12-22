// A workbook that opens with no question asked and is encrypted all the same: a program that protects a workbook's
// structure encrypts its records under a password every program knows, and tries that password first (MS-XLS 2.2.10).
// Such a file hides nothing from anyone who opens it, so it is read; one under a password of its own is not.
//
// The three methods are MS-OFFCRYPTO's: XOR obfuscation (2.3.7.2), RC4 (2.3.6) and RC4 CryptoAPI (2.3.5). A cipher's
// stream runs over the whole workbook stream, headers included, though the headers and a few fields are plain.

import { FIRST_RECORDS } from "./older.ts";
import { ID, u16, u32 } from "./records.ts";

/** Gives a record's bytes as they were before they were encrypted; `at` is where they stand in the stream. */
export interface Cipher {
  plain(id: number, data: Uint8Array, at: number): Uint8Array;
}

const PASSWORD = "VelvetSweatshop";
// RC4 begins anew, under a key of its own, with each block of this many bytes.
const BLOCK = 1024;
const INTERFACE_HEADER = 0x00e1;
// The records that are never encrypted, and the position in a sheet's own that is not.
const PLAIN: ReadonlySet<number> = new Set([...FIRST_RECORDS, ID.filePass, INTERFACE_HEADER]);
const plainPrefix = (id: number): number => (id === ID.boundSheet ? 4 : 0);

// ---- digests ----

const rotated = (x: number, n: number): number => (x << n) | (x >>> (32 - n));

/** A message padded as MD5 and SHA-1 pad one, its length written in this order of bytes. */
function padded(message: Uint8Array, little: boolean): DataView {
  const out = new DataView(new ArrayBuffer((((message.length + 8) >> 6) + 1) << 6));
  message.forEach((x, i) => {
    out.setUint8(i, x);
  });
  out.setUint8(message.length, 0x80);
  out.setUint32(out.byteLength - (little ? 8 : 4), message.length * 8, little);
  return out;
}

function digestOf(state: readonly number[], little: boolean): Uint8Array {
  const out = new DataView(new ArrayBuffer(4 * state.length));
  state.forEach((x, i) => {
    out.setInt32(4 * i, x, little);
  });
  return new Uint8Array(out.buffer);
}

const MD5_SHIFTS = [
  [7, 12, 17, 22],
  [5, 9, 14, 20],
  [4, 11, 16, 23],
  [6, 10, 15, 21],
] as const;
const MD5_ADDED = Int32Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32));

/** The platform digests no MD5 everywhere, and what is asked of these two is a key and no proof of anything. */
function md5(message: Uint8Array): Uint8Array {
  const view = padded(message, true);
  let state = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let block = 0; block < view.byteLength; block += 64) {
    let [a = 0, b = 0, c = 0, d = 0] = state;
    for (let i = 0; i < 64; i++) {
      const round = i >> 4;
      const [f, g] =
        round === 0
          ? [(b & c) | (~b & d), i]
          : round === 1
            ? [(d & b) | (~d & c), 5 * i + 1]
            : round === 2
              ? [b ^ c ^ d, 3 * i + 5]
              : [c ^ (b | ~d), 7 * i];
      const sum = (a + f + (MD5_ADDED[i] ?? 0) + view.getInt32(block + 4 * (g & 15), true)) | 0;
      [a, d, c, b] = [d, c, b, (b + rotated(sum, MD5_SHIFTS[round as 0 | 1 | 2 | 3][(i & 3) as 0 | 1 | 2 | 3])) | 0];
    }
    state = [a, b, c, d].map((x, i) => (x + (state[i] ?? 0)) | 0);
  }
  return digestOf(state, true);
}

function sha1(message: Uint8Array): Uint8Array {
  const view = padded(message, false);
  let state = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476, 0xc3d2e1f0 | 0];
  const w = new Int32Array(80);
  for (let block = 0; block < view.byteLength; block += 64) {
    for (let i = 0; i < 80; i++)
      w[i] =
        i < 16
          ? view.getInt32(block + 4 * i)
          : rotated((w[i - 3] ?? 0) ^ (w[i - 8] ?? 0) ^ (w[i - 14] ?? 0) ^ (w[i - 16] ?? 0), 1);
    let [a = 0, b = 0, c = 0, d = 0, e = 0] = state;
    for (let i = 0; i < 80; i++) {
      const [f, k] =
        i < 20
          ? [(b & c) | (~b & d), 0x5a827999]
          : i < 40
            ? [b ^ c ^ d, 0x6ed9eba1]
            : i < 60
              ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc]
              : [b ^ c ^ d, 0xca62c1d6];
      [a, b, c, d, e] = [(rotated(a, 5) + f + e + k + (w[i] ?? 0)) | 0, a, rotated(b, 30), c, d];
    }
    state = [a, b, c, d, e].map((x, i) => (x + (state[i] ?? 0)) | 0);
  }
  return digestOf(state, false);
}

const cat = (...parts: readonly Uint8Array[]): Uint8Array => Uint8Array.from(parts.flatMap((p) => [...p]));
const number = (n: number): Uint8Array => Uint8Array.of(n, n >> 8, n >> 16, n >> 24);
const same = (a: Uint8Array, b: Uint8Array): boolean => a.length === b.length && a.every((x, i) => x === b[i]);
const WIDE_PASSWORD = cat(...Array.from(PASSWORD, (c) => Uint8Array.of(c.charCodeAt(0), 0)));

// ---- RC4 ----

class Rc4 {
  private readonly s = Uint8Array.from({ length: 256 }, (_, i) => i);
  private i = 0;
  private j = 0;
  constructor(key: Uint8Array) {
    const { s } = this;
    for (let i = 0, j = 0; i < 256; i++) {
      const x = s[i] ?? 0;
      j = (j + x + (key[i % key.length] ?? 0)) & 255;
      s[i] = s[j] ?? 0;
      s[j] = x;
    }
  }
  next(): number {
    const { s } = this;
    this.i = (this.i + 1) & 255;
    const x = s[this.i] ?? 0;
    this.j = (this.j + x) & 255;
    const y = s[this.j] ?? 0;
    s[this.i] = y;
    s[this.j] = x;
    return s[(x + y) & 255] ?? 0;
  }
  over(data: Uint8Array): Uint8Array {
    return data.map((x) => x ^ this.next());
  }
}

/** RC4 over a stream in blocks, `keyOf` a block's key. */
class Blocks implements Cipher {
  private readonly keyOf: (block: number) => Uint8Array;
  private block = -1;
  private within = 0;
  private rc4: Rc4 | null = null;
  constructor(keyOf: (block: number) => Uint8Array) {
    this.keyOf = keyOf;
  }
  plain(id: number, data: Uint8Array, at: number): Uint8Array {
    if (PLAIN.has(id)) return data;
    const out = data.slice();
    for (let i = plainPrefix(id); i < out.length; i++) out[i] = (out[i] ?? 0) ^ this.at(at + i);
    return out;
  }
  private at(offset: number): number {
    const block = Math.floor(offset / BLOCK);
    const within = offset % BLOCK;
    if (this.rc4 === null || block !== this.block || within < this.within) {
      this.rc4 = new Rc4(this.keyOf(block));
      this.block = block;
      this.within = 0;
    }
    for (; this.within < within; this.within++) this.rc4.next();
    this.within++;
    return this.rc4.next();
  }
}

function rc4Of(info: Uint8Array): Cipher | null {
  if (info.length < 48) return null;
  const [salt, verifier, hash] = [info.subarray(0, 16), info.subarray(16, 32), info.subarray(32, 48)];
  const salted = cat(md5(WIDE_PASSWORD).subarray(0, 5), salt);
  const base = md5(cat(...Array.from({ length: 16 }, () => salted))).subarray(0, 5);
  const keyOf = (block: number): Uint8Array => md5(cat(base, number(block)));
  const rc4 = new Rc4(keyOf(0));
  const plain = rc4.over(verifier);
  return same(md5(plain), rc4.over(hash)) ? new Blocks(keyOf) : null;
}

const RC4_ALGORITHM = 0x6801;

function cryptoApiOf(info: Uint8Array): Cipher | null {
  // Its flags, then the header's length and the header, whose third and fifth numbers are the method and the key's bits.
  const headerSize = u32(info, 4);
  const at = 8 + headerSize;
  if (headerSize < 32 || at + 60 > info.length || u32(info, 8 + 8) !== RC4_ALGORITHM || u32(info, at) !== 16)
    return null;
  const bits = u32(info, 8 + 16) || 40;
  const salt = info.subarray(at + 4, at + 20);
  const base = sha1(cat(salt, WIDE_PASSWORD));
  const keyOf = (block: number): Uint8Array => {
    const key = sha1(cat(base, number(block))).subarray(0, bits / 8);
    // A key of 40 bits is one of 128 whose other bytes are none.
    return bits === 40 ? cat(key, new Uint8Array(11)) : key;
  };
  const rc4 = new Rc4(keyOf(0));
  const verifier = rc4.over(info.subarray(at + 20, at + 36));
  return same(sha1(verifier), rc4.over(info.subarray(at + 40, at + 60))) ? new Blocks(keyOf) : null;
}

// ---- XOR obfuscation ----

// What the known password alone gives (MS-OFFCRYPTO 2.3.7.2): its key, its check and the bytes that hide a record's.
const XOR_KEY = 0xb359;
const XOR_CHECK = 0x9a0a;
const XOR_BYTES = [0x87, 0x6b, 0x9a, 0xe2, 0x1e, 0xe3, 0x05, 0x62, 0x1e, 0x69, 0x96, 0x60, 0x98, 0x6e, 0x94, 0x04];

const XOR: Cipher = {
  plain(id, data, at) {
    if (PLAIN.has(id)) return data;
    const from = plainPrefix(id);
    return data.map((x, i) => {
      if (i < from) return x;
      const y = x ^ (XOR_BYTES[(at + data.length + i) % 16] ?? 0);
      return (y >> 5) | (y << 3);
    });
  },
};

/** The cipher a FILEPASS record asks for (MS-XLS 2.4.117) under the password every program knows, or null where the
 * workbook is under another, or by a method not read. */
export function cipherOf(filePass: Uint8Array, biff8: boolean): Cipher | null {
  const at = biff8 ? 2 : 0;
  if (!biff8 || u16(filePass, 0) === 0)
    return u16(filePass, at) === XOR_KEY && u16(filePass, at + 2) === XOR_CHECK ? XOR : null;
  // The method's version: 1.1 is RC4's own, and 2, 3 or 4 with a minor of 2 the CryptoAPI's.
  const [major, minor] = [u16(filePass, 2), u16(filePass, 4)];
  if (major === 1 && minor === 1) return rc4Of(filePass.subarray(6));
  return minor === 2 ? cryptoApiOf(filePass.subarray(6)) : null;
}
