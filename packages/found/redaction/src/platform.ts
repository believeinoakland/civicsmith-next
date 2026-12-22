// The platform's compressor and text codecs, typed for the few calls this package makes. Workers and Node both provide
// them as globals; the foundations compile without either's types, so the subset is declared here and read from
// `globalThis`.

type ReadResult =
  { readonly done: true; readonly value?: undefined } | { readonly done: false; readonly value: Uint8Array };

type Globals = {
  readonly CompressionStream: new (
    format: "deflate" | "deflate-raw",
  ) => {
    readonly readable: { getReader(): { read(): Promise<ReadResult> } };
    readonly writable: { getWriter(): { write(chunk: Uint8Array): Promise<void>; close(): Promise<void> } };
  };
  readonly TextDecoder: new (label: string) => { decode(bytes: Uint8Array): string };
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** `bytes` compressed: a zlib stream (`deflate`) or a bare one (`deflate-raw`). */
export async function deflate(bytes: Uint8Array, format: "deflate" | "deflate-raw"): Promise<Uint8Array> {
  const Compressor = globals().CompressionStream;
  const stream = new Compressor(format);
  const writer = stream.writable.getWriter();
  const reader = stream.readable.getReader();
  const read = async (): Promise<Uint8Array[]> => {
    const parts: Uint8Array[] = [];
    for (;;) {
      const r = await reader.read();
      if (r.done) return parts;
      parts.push(r.value);
    }
  };
  // Awaited together, so that a stream that fails leaves no promise of its own unheard.
  const [parts] = await Promise.all([read(), writer.write(bytes), writer.close()]);
  return concat(parts);
}

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const Encoder = globals().TextEncoder;
  return new Encoder().encode(text);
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
