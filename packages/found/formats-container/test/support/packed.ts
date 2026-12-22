// The contents the archive fixtures hold, made here again so a test compares bytes and not digests, and a TAR writer
// whose every field a test may state for itself. Deterministic: no clock, no randomness.
import { concat, enc, prng } from "./zip.ts";

const words =
  "the council shall record each payment by its date payee amount and purpose and publish it within thirty days of the vote".split(
    " ",
  );

/** Prose of `length` characters that compresses as prose does. */
export function prose(length: number, seed = 7): Uint8Array {
  const next = prng(seed);
  let s = "";
  while (s.length < length) s += `${words[Math.floor(next() * words.length)]}${next() < 0.1 ? ".\n" : " "}`;
  return enc(s.slice(0, length));
}

/** Bytes shaped like an x86 program: calls and jumps, near and far, runs of them, and what only looks like one. */
export function x86Program(length = 2400): Uint8Array {
  const next = prng(11);
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    const r = next();
    if (r < 0.12 && i + 5 <= length) {
      out[i] = r < 0.06 ? 0xe8 : 0xe9;
      const target = Math.floor(next() * 4000) - 2000;
      for (let k = 1; k <= 4; k++) out[i + k] = target >> (8 * (k - 1));
      i += 4;
    } else if (r < 0.16 && i + 6 <= length) {
      out[i++] = 0x0f;
      out[i] = 0x84;
      for (let k = 1; k <= 4; k++) out[i + k] = 0;
      i += 4;
    } else if (r < 0.2) out[i] = 0xe8;
    else if (r < 0.3) out[i] = r < 0.25 ? 0 : 0xff;
    else out[i] = Math.floor(next() * 24);
  }
  return out;
}

/** Words shaped like an ARM64 program: branches with link, page addresses near and far, and others. */
export function arm64Program(count = 500): Uint8Array {
  const next = prng(13);
  const out = new DataView(new ArrayBuffer(count * 4));
  for (let i = 0; i < count; i++) {
    const r = next();
    const low = Math.floor(next() * 0x4000000);
    let word = low & 0xff;
    if (r < 0.3) word = 0x94000000 | low;
    else if (r < 0.6) word = 0x90000000 | (Math.floor(next() * 0x20000000) & 0x60ffffff);
    out.setUint32(i * 4, word, true);
  }
  return new Uint8Array(out.buffer);
}

export const letter = prose(6000);
/** Longer than a decoder's first window and than bzip2's largest block, with a run of one byte in it. */
export const long: Uint8Array = (() => {
  const out = new Uint8Array(5_000_000);
  const [first, last] = [prose(211, 3), prose(307, 5)];
  for (let i = 0; i < 2_000_000; i++) out[i] = first[i % first.length]!;
  for (let i = 3_500_000; i < out.length; i++) out[i] = last[i % last.length]!;
  return out;
})();
export const longName = `folder/${"a-very-long-name-".repeat(9)}é.txt`;

// ---- a TAR writer ----

export type TarEntry = {
  name?: string | Uint8Array;
  data?: string | Uint8Array;
  type?: string;
  /** Fields as text (a number is written in octal); `raw` puts bytes anywhere before the checksum is taken. */
  size?: number | string;
  mtime?: number | string;
  magic?: string;
  prefix?: string;
  raw?: readonly (readonly [number, Uint8Array])[];
  checksum?: string;
};

export function tarHeader(e: TarEntry): Uint8Array {
  const b = new Uint8Array(512);
  const data = enc(e.data ?? "");
  const put = (at: number, v: string | Uint8Array): void => b.set(enc(v), at);
  const octal = (v: number | string, width: number): string =>
    typeof v === "string" ? v : `${v.toString(8).padStart(width - 1, "0")}\0`;
  put(0, enc(e.name ?? "file.txt").subarray(0, 100));
  put(100, "0000644\0");
  put(108, "0000000\0");
  put(116, "0000000\0");
  put(124, octal(e.size ?? data.length, 12));
  put(136, octal(e.mtime ?? 1_700_000_000, 12));
  put(156, e.type ?? "0");
  put(257, e.magic ?? "ustar\x0000");
  put(345, e.prefix ?? "");
  for (const [at, v] of e.raw ?? []) b.set(v, at);
  b.fill(0x20, 148, 156);
  let sum = 0;
  for (const x of b) sum += x;
  put(148, e.checksum ?? `${sum.toString(8).padStart(6, "0")}\0 `);
  return b;
}

export const tarEntry = (e: TarEntry): Uint8Array => {
  const data = enc(e.data ?? "");
  return concat([tarHeader(e), data, new Uint8Array((512 - (data.length % 512)) % 512)]);
};

export const tarEnd: Uint8Array = new Uint8Array(1024);

export const makeTar = (entries: readonly TarEntry[], end: Uint8Array = tarEnd): Uint8Array =>
  concat([...entries.map(tarEntry), end]);

/** An extended header's entry holding the records given, each its own length first. */
export function pax(records: Readonly<Record<string, string>>, type = "x"): TarEntry {
  const data = Object.entries(records).map(([k, v]) => {
    const rest = enc(` ${k}=${v}\n`);
    let length = rest.length + 1;
    while (String(length).length + rest.length !== length) length++;
    return concat([enc(String(length)), rest]);
  });
  return { name: "PaxHeaders/x", type, data: concat(data) };
}
