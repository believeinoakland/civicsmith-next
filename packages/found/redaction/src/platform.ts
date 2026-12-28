// The platform's compressor and text codecs, typed for the few calls this package makes. Workers and Node both provide
// them as globals; the foundations compile without either's types, so the subset is declared here and read from
// `globalThis`.

type ReadResult =
  { readonly done: true; readonly value?: undefined } | { readonly done: false; readonly value: Uint8Array };

type Globals = {
  readonly CompressionStream: new (
    format: "deflate" | "gzip",
  ) => {
    readonly readable: { getReader(): { read(): Promise<ReadResult> } };
    readonly writable: { getWriter(): { write(chunk: Uint8Array): Promise<void>; close(): Promise<void> } };
  };
  readonly DecompressionStream: new (format: "deflate" | "deflate-raw" | "gzip") => Recoder;
  readonly crypto: { readonly subtle: { digest(name: "SHA-256", data: Uint8Array): Promise<ArrayBuffer> } };
  readonly TextDecoder: new (label: string) => { decode(bytes: Uint8Array): string };
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
};

const globals = (): Globals => globalThis as unknown as Globals;

type Recoder = InstanceType<Globals["CompressionStream"]>;

async function through(stream: Recoder, bytes: Iterable<Uint8Array>, take: (made: Uint8Array) => void): Promise<void> {
  const writer = stream.writable.getWriter();
  const reader = stream.readable.getReader();
  const read = async (): Promise<void> => {
    for (let r = await reader.read(); !r.done; r = await reader.read()) take(r.value);
  };
  const write = async (): Promise<void> => {
    for (const one of bytes) await writer.write(one);
    await writer.close();
  };
  // Awaited together, so that a stream that fails leaves no promise of its own unheard.
  await Promise.all([read(), write()]);
}

async function whole(stream: Recoder, bytes: Iterable<Uint8Array>): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  await through(stream, bytes, (made) => parts.push(made));
  return concat(parts);
}

/** `bytes` compressed as a zlib stream. */
export async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  const Compressor = globals().CompressionStream;
  return whole(new Compressor("deflate"), [bytes]);
}

/** Bytes compressed for a ZIP: the bare stream, and the CRC-32 and the length of what it was made of. */
export interface Packed {
  readonly data: Uint8Array;
  readonly crc: number;
  readonly size: number;
}

/** What the platform writes before a gzip's stream, which names nothing, and after it. */
const [GZIP_HEAD, GZIP_TAIL] = [10, 8];

/** `pieces` compressed one after another, none of them held but the one in hand. The platform tells their CRC-32 at the
 *  end of a gzip, whose stream is the bare one. */
export async function pack(pieces: Iterable<Uint8Array>): Promise<Packed> {
  const Compressor = globals().CompressionStream;
  const all = await whole(new Compressor("gzip"), pieces);
  const at = all.length - GZIP_TAIL;
  const told = (from: number): number =>
    (all[from]! | (all[from + 1]! << 8) | (all[from + 2]! << 16) | (all[from + 3]! << 24)) >>> 0;
  return { data: all.subarray(GZIP_HEAD, at), crc: told(at), size: told(at + 4) };
}

/** What `pack` made `packed` of. */
export async function unpack(packed: Packed): Promise<Uint8Array> {
  const Inflater = globals().DecompressionStream;
  // Written where it stays, so that a large part isn't held twice.
  const out = new Uint8Array(packed.size);
  let at = 0;
  await through(new Inflater("deflate-raw"), [packed.data], (made) => {
    out.set(made, at);
    at += made.length;
  });
  return out;
}

/** The bytes that `deflate` made a zlib stream of here; of no other's, since nothing bounds them. */
export async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  const Inflater = globals().DecompressionStream;
  return whole(new Inflater("deflate"), [bytes]);
}

/** Whether `bytes` are one zlib stream and nothing after it but the end of a line, of what comes to `most` bytes at most.
 *  None of that is held; `spend` is told of it as it is made, and may end it by a throw. */
export async function isWholeZlib(bytes: Uint8Array, most: number, spend: (bytes: number) => void): Promise<boolean> {
  const Inflater = globals().DecompressionStream;
  let end = bytes.length;
  let spent: unknown = null;
  let [a, b, size] = [1, 0, 0];
  const take = (made: Uint8Array): void => {
    size += made.length;
    try {
      spend(made.length);
    } catch (e) {
      spent = e;
      throw e;
    }
    if (size > most) throw new RangeError("more than there is to be");
    for (let i = 0; i < made.length; ) {
      // As many as can be summed before the sums are too large.
      for (const to = Math.min(made.length, i + 5552); i < to; i++) b += a += made[i]!;
      a %= 65521;
      b %= 65521;
    }
  };
  for (let i = 0; i < 3; i++) {
    [a, b, size] = [1, 0, 0];
    try {
      await through(new Inflater("deflate"), [bytes.subarray(0, end)], take);
    } catch {
      if (spent !== null) throw spent;
      if (size > most) return false;
      // The platform takes no byte after the end.
      if (bytes[end - 1] !== 10 && bytes[end - 1] !== 13) return false;
      end--;
      continue;
    }
    // Where the platform passes over what follows, the sum of all isn't what stands last.
    const at = end - 4;
    return (
      at >= 2 &&
      ((bytes[at]! << 24) | (bytes[at + 1]! << 16) | (bytes[at + 2]! << 8) | bytes[at + 3]!) === ((b << 16) | a)
    );
  }
  return false;
}

/** What a zlib or a gzip stream comes to, up to where it passes `most` or can't be read on. */
export async function inflatedTo(
  bytes: Uint8Array,
  most: number,
  format: "deflate" | "gzip" = "deflate",
): Promise<Uint8Array> {
  const Inflater = globals().DecompressionStream;
  const parts: Uint8Array[] = [];
  let left = most;
  const take = (made: Uint8Array): void => {
    parts.push(made);
    left -= made.length;
    if (left < 0) throw new RangeError("more than is asked for");
  };
  await through(new Inflater(format), [bytes], take).catch(() => undefined);
  return concat(parts);
}

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const Encoder = globals().TextEncoder;
  return new Encoder().encode(text);
}

/** The most characters turned to bytes at once. */
const ENCODED_AT_ONCE = 1 << 18;

/** The UTF-8 bytes of the text that `pieces` make together, a stretch at a time. */
export function* utf8Pieces(pieces: Iterable<string>): Generator<Uint8Array> {
  let held = "";
  for (const piece of pieces) {
    for (let at = 0; at < piece.length; at += ENCODED_AT_ONCE) {
      held += piece.slice(at, at + ENCODED_AT_ONCE);
      if (held.length < ENCODED_AT_ONCE) continue;
      // The two halves of one character are never parted.
      const last = held.charCodeAt(held.length - 1);
      const end = last >= 0xd800 && last < 0xdc00 ? held.length - 1 : held.length;
      yield utf8(held.slice(0, end));
      held = held.slice(end);
    }
  }
  if (held !== "") yield utf8(held);
}

/** What tells `text` from any other, in place of the text. */
export async function digestOf(text: string): Promise<string> {
  const digest = new Uint8Array(await globals().crypto.subtle.digest("SHA-256", utf8(text)));
  return `${text.length} ${latin1(digest)}`;
}

/** `bytes` as text in the encoding `label` names, a malformed sequence replaced. */
export function decodeAs(bytes: Uint8Array, label: string): string {
  const Decoder = globals().TextDecoder;
  return new Decoder(label).decode(bytes);
}

/** The pieces joined into one new array. */
export function concat(pieces: readonly Uint8Array[]): Uint8Array {
  let n = 0;
  for (const p of pieces) n += p.length;
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of pieces) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** The bytes `d[from, to)` as a string of one character a byte. */
export function latin1(d: Uint8Array, from = 0, to = d.length): string {
  let s = "";
  for (let i = from; i < to; i += 0x8000) s += String.fromCharCode(...d.subarray(i, Math.min(to, i + 0x8000)));
  return s;
}

/** The bytes of a string of one character a byte. */
export function bytesOf(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
