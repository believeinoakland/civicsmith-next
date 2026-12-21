import type { ByteInput } from "../contract.ts";

/** Bytes as a view, or no bytes at all for anything that is not bytes. */
export function toBytes(x: unknown): Uint8Array {
  if (x instanceof Uint8Array) return x;
  if (ArrayBuffer.isView(x)) return new Uint8Array(x.buffer, x.byteOffset, x.byteLength);
  try {
    return new Uint8Array((x ?? 0) as ArrayBuffer);
  } catch {
    return new Uint8Array(0);
  }
}

export const u16 = (b: Uint8Array, p: number): number => b[p]! | (b[p + 1]! << 8);
export const u32 = (b: Uint8Array, p: number): number =>
  (b[p]! | (b[p + 1]! << 8) | (b[p + 2]! << 16) | (b[p + 3]! << 24)) >>> 0;

// A 64-bit field as a number, or NaN above 2^53 - 1: a value that cannot be held exactly is never rounded.
export function u64(b: Uint8Array, p: number): number {
  const hi = u32(b, p + 4);
  return hi >= 0x200000 ? Number.NaN : hi * 0x100000000 + u32(b, p);
}

export const sigLocal = 0x04034b50;
export const sigCentral = 0x02014b50;
export const sigEocd = 0x06054b50;
export const sigZip64Eocd = 0x06064b50;
export const sigZip64Locator = 0x07064b50;
export const sigDescriptor = 0x08074b50;

const crcTable: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/** The running CRC register: start at 0xffffffff, feed each chunk, finish with `^ 0xffffffff`. */
export function crcUpdate(c: number, u8: Uint8Array): number {
  for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]!) & 0xff]! ^ (c >>> 8);
  return c;
}

export function crc32(bytes: ByteInput): number {
  return (crcUpdate(0xffffffff, toBytes(bytes)) ^ 0xffffffff) >>> 0;
}
