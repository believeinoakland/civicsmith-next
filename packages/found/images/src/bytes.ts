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

/** A promise's outcome as a value: it never rejects, so one side of a stream can run beside the other and still be
 *  awaited once the other has ended, whichever ended first. */
export type Settled<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: unknown };

/** `p` settled: its value or its error, never a rejection. */
export const settled = <T>(p: Promise<T>): Promise<Settled<T>> =>
  p.then(
    (value): Settled<T> => ({ ok: true, value }),
    (error: unknown): Settled<T> => ({ ok: false, error }),
  );

/** Drains a transform fed by `feed`; the reading runs beside the writing, so neither waits on the other's buffer. */
async function through(t: ByteTransform, feed: (write: (chunk: Uint8Array) => Promise<void>) => Promise<void>) {
  const reader = t.readable.getReader();
  const writer = t.writable.getWriter();
  // A failed feed aborts the stream, which ends the reading too, so the feeding is awaited whatever happens.
  const fed = settled(
    (async () => {
      try {
        await feed((chunk) => writer.write(chunk));
        await writer.close();
      } catch (e) {
        await settled(writer.abort(e));
        throw e;
      }
    })(),
  );
  const parts: Uint8Array[] = [];
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      parts.push(r.value);
    }
  } finally {
    const f = await fed;
    if (!f.ok) throw f.error;
  }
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
  const fed = settled(writer.write(bytes).then(() => writer.close()));
  const parts: Uint8Array[] = [];
  let n = 0;
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      n += r.value.length;
      // Over the cap the reading is cancelled, which ends the writing too; the cancel's own outcome is the same null.
      if (n > max) {
        await settled(reader.cancel());
        await settled(writer.abort());
        return null;
      }
      parts.push(r.value);
    }
  } catch {
    // Data that does not decompress makes the reading throw; the writing is still awaited below.
    await settled(writer.abort());
    return null;
  } finally {
    await fed;
  }
  return (await fed).ok ? concat(parts) : null;
}
