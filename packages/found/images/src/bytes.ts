// Byte helpers the decoders, the encoders and the cleaners share.

import type { Sha256Hex } from "../contract.ts";
import { type ByteTransform, compressor, decompressor, sha256 } from "./platform.ts";

/** The bytes of `input` as a `Uint8Array` view, or null when it is not bytes. */
export function asBytes(input: unknown): Uint8Array | null {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  return null;
}

/** The bytes `d[o, o + n)` as a string of one character per byte. */
export function latin1(d: Uint8Array, o = 0, n = d.length - o): string {
  let s = "";
  const end = Math.min(d.length, o + n);
  for (let i = o; i < end; i += 0x8000) s += String.fromCharCode(...d.subarray(i, Math.min(end, i + 0x8000)));
  return s;
}

/** The pieces joined into one new array. */
export function concat(pieces: readonly Uint8Array[]): Uint8Array {
  let n = 0;
  for (const p of pieces) n += p.length;
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of pieces) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

const hexDigits = "0123456789abcdef";

/** The SHA-256 of `bytes` as 64 lowercase hexadecimal characters. */
export async function sha256Hex(bytes: Uint8Array): Promise<Sha256Hex> {
  const d = new Uint8Array(await sha256(bytes));
  let out = "";
  for (const b of d) out += hexDigits[b >> 4]! + hexDigits[b & 15]!;
  return out as Sha256Hex;
}

/** Drains a transform fed by `feed`; the reading runs beside the writing, so neither waits on the other's buffer. */
async function through(t: ByteTransform, feed: (write: (chunk: Uint8Array) => Promise<void>) => Promise<void>) {
  const reader = t.readable.getReader();
  const writer = t.writable.getWriter();
  const fed = (async () => {
    await feed((chunk) => writer.write(chunk));
    await writer.close();
  })();
  const parts: Uint8Array[] = [];
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      parts.push(r.value);
    }
  } finally {
    await fed.catch(() => undefined);
  }
  await fed;
  return concat(parts);
}

/** `bytes` compressed whole in `format`, fed in 1 MiB slices. */
export function compress(bytes: Uint8Array, format: "deflate" | "deflate-raw" | "gzip"): Promise<Uint8Array> {
  return through(compressor(format), async (write) => {
    for (let o = 0; o < bytes.length; o += 1 << 20) await write(bytes.subarray(o, o + (1 << 20)));
  });
}

/** `bytes` decompressed in `format`, stopped and answered null once more than `max` bytes come out; null too when the
 *  data does not decompress. */
export async function decompressCapped(
  bytes: Uint8Array,
  format: "deflate" | "deflate-raw" | "gzip",
  max: number,
): Promise<Uint8Array | null> {
  const t = decompressor(format);
  const reader = t.readable.getReader();
  const writer = t.writable.getWriter();
  const fed = writer.write(bytes).then(() => writer.close());
  fed.catch(() => undefined);
  const parts: Uint8Array[] = [];
  let n = 0;
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      n += r.value.length;
      if (n > max) {
        await reader.cancel().catch(() => undefined);
        await writer.abort().catch(() => undefined);
        return null;
      }
      parts.push(r.value);
    }
    await fed;
  } catch {
    return null;
  }
  return concat(parts);
}
